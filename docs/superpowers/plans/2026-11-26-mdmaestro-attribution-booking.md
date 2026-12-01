# MDMaestro Client Attribution and Booking Implementation Plan

> **Status: Superseded as of 2026-12-01.** This older plan assumes a LINE-first handoff, manual booking confirmation, and a required client-specific Pipedrive workspace. Use the current client-product direction in `docs/superpowers/specs/2026-11-26-mdmaestro-pipedrive-pilot-design.md` and rewrite this plan before implementation.

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one reusable, spa-configured consumer funnel that records attributable booking requests, hands customers to the spa's LINE channel, syncs operational leads to that spa's Pipedrive, and produces an evidence-labeled commission reconciliation trail.

**Architecture:** Keep the current MDMaestro owner-acquisition site and its `/api/lead-assessment` → MDMaestro Pipedrive path isolated. Add a separate consumer route and API surface backed by a client-deployment PostgreSQL database. Write immutable journey events and an outbox first, then sync the client-specific Pipedrive workspace. Use Pipedrive v2 webhooks with endpoint Basic Auth for spa-reported status changes; verify LINE signatures against raw request bytes for inbound chat attribution. Treat customer confirmation and in-person payment according to their explicit evidence class. Configure one spa per deployment; no shared multi-tenant admin panel.

**Tech Stack:** Existing Vinext App Router/React/TypeScript, Drizzle ORM, PostgreSQL via a Vercel Marketplace provider such as Neon, Pipedrive API v2 and v2 webhooks, LINE Messaging API webhooks, existing Vercel deployment adapter.

---

## File map

- Create `app/client-funnel/config.ts`: validate one deployment's public offer/channel settings and server-only client integration configuration; never expose credentials to the browser.
- Create `app/client-funnel/page.tsx` and `app/client-funnel/booking-form.tsx`: isolated consumer funnel route, qualification and booking request UI, consent, referral code and handoff states.
- Create `app/client-funnel/confirmation/page.tsx`: request acknowledgement and LINE/email handoff status without implying slot confirmation.
- Create `app/api/client-leads/route.ts`: bounded request parsing, same-origin/rate checks, journey creation and safe response states.
- Create `app/api/line/webhook/route.ts`: raw-body LINE signature validation, destination/client match, idempotent inbound referral-code correlation.
- Create `app/api/pipedrive/webhook/route.ts`: Basic Auth protected Pipedrive webhook receiver, v2 event parsing and booking status event append.
- Create `scripts/setup-client-pipedrive-webhook.ts`: repeatable setup command to inspect/register the narrow Pipedrive webhook, defaulting to dry-run and never invoked against a real account during implementation.
- Create `app/api/email-link/route.ts`: purpose-aware, one-time customer link redemption for booking-status acknowledgement and attendance confirmation, only enabled when email sending is configured and permission permits.
- Create `app/client-pipedrive.ts`: dedicated client-workspace Pipedrive API adapter; do not import or modify `app/pipedrive.ts`.
- Create `app/client-ledger.ts`: event append, idempotency, outbox claims/retries, evidence projection and reconciliation queries.
- Create `scripts/import-client-baseline.ts`: authenticated/local operator import for dated, client-authorized existing-customer matching fingerprints; do not retain an unnecessary raw source list.
- Create `app/client-email.ts`: optional transactional email adapter behind explicit configuration; when absent, do not send email or claim a notification was sent.
- Create `db/client-schema.ts`, `db/client-index.ts`, and `drizzle.client.config.ts`: PostgreSQL schema and runtime adapter for the consumer event ledger, entirely separate from the existing D1-oriented `db/schema.ts`, `db/index.ts`, and `drizzle.config.ts`.
- Create `drizzle-client/` migration(s): initial schema and indexes/constraints for idempotency and append-only event access.
- Create `app/api/reconciliation/route.ts` and `app/reconciliation/page.tsx`: protected single-client reconciliation view/report showing evidence class and commission calculation inputs.
- Modify `README.md`: per-client deployment setup, required credentials, LINE webhook onboarding and fallback, Pipedrive webhook setup, retention, privacy and local preview instructions.
- Leave `app/page.tsx`, `app/api/lead-assessment/route.ts`, `app/pipedrive.ts`, existing owner form and owner CRM configuration unchanged.
- Leave `tests/rendered-html.test.mjs` unchanged and do not run tests unless Nate asks.

## Chunk 1: Isolated database and event ledger

### Task 1: Add per-deployment PostgreSQL persistence

**Files:**
- Modify `package.json` and `package-lock.json`
- Create `db/client-schema.ts`, `db/client-index.ts`, and `drizzle.client.config.ts`
- Create migration under `drizzle-client/`

- [ ] Add `@neondatabase/serverless` and use Drizzle's `neon-serverless` Pool driver (not the HTTP driver) so the runtime supports multi-statement transactions; update the lockfile. Keep existing D1 files and `drizzle.config.ts` unchanged; only consumer code imports `db/client-index.ts`.
- [ ] Define a `client_leads` table with `submission_id`, `lead_id`, opaque referral code, `lead_type`, campaign/offer IDs, first-touch source and allowlisted UTMs, consent notice version/purpose/channel/timestamp/source, minimal contact fields, Pipedrive person/lead IDs, and current workflow status.
- [ ] Define a `client_bookings` table linked to the lead with booking ID, requested slot, request status, service category, and Pipedrive references; define consent, dated baseline fingerprint, append-only events, Pipedrive outbox and one-time token tables with foreign keys to the lead/booking where applicable.
- [ ] Add unique constraints for `submission_id`, opaque referral code, event idempotency key, LINE webhook event ID, Pipedrive webhook delivery/event identity, and one-time token hash.
- [ ] Store UTC timestamps, client/deployment identifier, opaque lead/booking/campaign IDs, actor class, evidence class, event type, external record reference, and minimal JSON metadata. Never store LINE message transcripts or clinical notes.
- [ ] Implement `getClientDb()` as a server-only Neon serverless Pool accessor that fails closed when `CLIENT_DATABASE_URL` is absent; never silently use the existing D1 binding or MDMaestro B2B Pipedrive integration as a fallback.
- [ ] Configure `drizzle.client.config.ts` to read `CLIENT_DATABASE_URL`, use `db/client-schema.ts`, and emit into `drizzle-client/`; leave the current Drizzle config and generated D1 behavior untouched.
- [ ] Generate and inspect the migration SQL for expected tables, foreign keys, unique constraints and indexes. Run `npx tsc --noEmit` and `npm run build`; expected: both exit 0 and the existing D1-based app still builds. Do not run tests.
- [ ] Document the external PostgreSQL connection variable and migration command. Do not provision a paid database or alter Vercel settings in this implementation.

### Task 2: Implement append-only events and retryable CRM outbox

**Files:**
- Create `app/client-ledger.ts`
- Modify `db/client-schema.ts` only as needed

- [ ] Implement transactional journey/booking creation plus event and outbox insertion so accepted submissions cannot exist without a durable ledger entry.
- [ ] Make repeated requests with the same `submission_id` return the same journey and booking reference; repeated webhook deliveries must not add duplicate lifecycle events.
- [ ] Expose event writes only through insert-only ledger functions; do not implement update/delete methods for lifecycle events. Represent corrections as new compensating events that reference the original event and include actor, timestamp and reason.
- [ ] Add bounded outbox claim/retry helpers with retry count and last error category only; do not log submitted contact data or secrets.
- [ ] Define projections that preserve evidence classes: Platform Recorded, Platform Verified, Customer Confirmed, Spa Reported and Reconciled. Never infer attendance or payment from a form submit or LINE click.
- [ ] Confirm the owner-acquisition route still imports only `app/pipedrive.ts`; do not change its current behavior.

## Chunk 2: Consumer funnel, attribution, and client Pipedrive sync

### Task 3: Build the isolated consumer booking-request funnel

**Files:**
- Create `app/client-funnel/config.ts`
- Create `app/client-funnel/page.tsx`
- Create `app/client-funnel/booking-form.tsx`
- Create `app/client-funnel/confirmation/page.tsx`
- Create `app/api/client-leads/route.ts`
- Modify `app/globals.css` only for scoped consumer funnel styles

- [ ] Add a new consumer route such as `/guest`; keep the current MDMaestro homepage and B2B assessment route unchanged.
- [ ] Configure one spa deployment using non-secret display name, location, offer, service categories, requested-slot options and channel preference. Allow LINE and email handoff; keep the channel interface extensible for WhatsApp without implementing WhatsApp.
- [ ] Collect only name, phone/email, chosen service category, requested slot, campaign/source metadata and distinct channel-specific consent needed for the chosen follow-up. Do not collect health information, treatment notes or free-text medical detail.
- [ ] Create a browser `submission_id` once per new form attempt and reuse it on retry. Capture first eligible UTM/source touch and campaign/offer ID in a bounded allowlist.
- [ ] Validate the request server-side, enforce body size, same-origin, honeypot and configured rate limit, and return safe errors without logging personal data.
- [ ] In one transaction, create the journey, booking request, consent evidence, opaque referral code, `lead_created`/`booking_requested`/`consent_recorded` events and Pipedrive outbox item. Return the same opaque reference on retry.
- [ ] Show a request acknowledgement as pending spa confirmation. Never label a requested slot confirmed until the spa updates the Pipedrive workflow.
- [ ] Provide a user-initiated LINE deep link with a prefilled opaque referral code and a copyable fallback code. Record `channel_handoff_clicked` only when clicked; do not claim a chat started without verified webhook or clearly labeled spa report.
- [ ] Preserve the currently chosen design language while styling this consumer funnel as a distinct client microsite; make consent and request-vs-confirmed status clear on desktop and mobile.

### Task 4: Sync leads to the spa-owned Pipedrive workspace

**Files:**
- Create `app/client-pipedrive.ts`
- Modify `app/client-ledger.ts`
- Modify `app/api/client-leads/route.ts` only for outbox dispatch behavior
- Create `scripts/import-client-baseline.ts`

- [ ] Before any baseline import, require an operator to record client authorization, source, allowed purpose/channels, received date, retention date and list-field scope. Reject imports that lack these attestations; this implementation uses synthetic local fixtures only.
- [ ] Import only normalized email/phone matching fingerprints and source-record references needed for matching; do not import treatment notes, health data, free-text intake, or fields unrelated to deduplication/reactivation. Store baseline date and matching-rule version with each snapshot.
- [ ] Read client Pipedrive domain/token only from server-side per-deployment secrets. Keep these separate from `PIPEDRIVE_COMPANY_DOMAIN` and `PIPEDRIVE_API_TOKEN` used by the existing owner funnel.
- [ ] Implement bounded, timed Pipedrive calls and search by exact volunteered email/phone only; never match by name alone. Link exact matches to the existing client Person. Classify as `reactivation` only when the match is in the dated, authorized baseline under the configured matching rule; otherwise use the agreed new/unmatched rule and record its version.
- [ ] For a repeat inquiry from a matched Person, create a distinct `booking_id` and request event, link to that same Person, and do not automatically count another new-customer conversion or commission event.
- [ ] Create or find the client Person and create one Pipedrive Lead with opaque submission/referral/booking/campaign references, source, lead type, consent summary and current workflow status. Do not store sensitive health details.
- [ ] Use stable references and an idempotent retry-safe sync operation. If Pipedrive is unavailable, retain the ledger event and pending outbox state; show “request received, spa CRM sync pending” rather than reporting successful delivery.
- [ ] Provide a safe operator-facing retry path or deployment command for pending outbox rows; avoid a public unauthenticated retry endpoint.
- [ ] Add documented Pipedrive custom field/pipeline requirements for request, confirmed, declined, rescheduled, attended, no-show and paid-reported statuses. Manual booking/attendance/payment outcomes remain spa-reported.
- [ ] Verify locally with mocked Pipedrive responses and synthetic records: resubmitting one `submission_id` returns the same journey; a new submission for an exact matched Person gets a separate booking ID without a duplicate Person; an unavailable Pipedrive leaves an outbox item pending and the response/page says CRM sync is pending. Do not run tests or send real records.

## Chunk 3: LINE attribution and outcome reconciliation

### Task 5: Receive inbound LINE referral messages safely

**Files:**
- Create `app/api/line/webhook/route.ts`
- Modify `app/client-ledger.ts`
- Modify `app/client-funnel/config.ts`

- [ ] Read exact raw request bytes, enforce a strict payload limit, and verify `x-line-signature` with the configured channel secret before parsing or changing attribution.
- [ ] Match LINE `destination` to the configured channel and extract only the webhook event ID, user ID, timestamp and opaque referral code needed for attribution. Discard message text after extracting the code; never persist the transcript or unrelated content.
- [ ] Require the user-initiated message to contain a valid opaque code; append `messaging_started` as Platform Verified and associate the LINE user ID only when needed for permitted routing/reconciliation.
- [ ] Make duplicate/retried LINE events idempotent. Reject invalid signatures and unmatched/expired codes without changing a booking or commission projection.
- [ ] Return a quick acknowledgement and process safely within the deployment runtime. Document the one-webhook-URL constraint, require the spa to check existing integrations, and preserve the manual code fallback if an endpoint cannot be added without displacing another provider.
- [ ] Do not add LINE push/send APIs or operate the spa's account.

### Task 6: Capture spa-reported booking and attendance outcomes

**Files:**
- Create `app/api/pipedrive/webhook/route.ts`
- Create `scripts/setup-client-pipedrive-webhook.ts`
- Modify `app/client-ledger.ts`
- Modify `app/client-pipedrive.ts`

- [ ] Add an onboarding/setup operation that registers only the necessary Pipedrive v2 `change.lead` webhook and configures an unpredictable endpoint path plus HTTP Basic Auth; do not subscribe to wildcard events.
- [ ] Authenticate webhook calls with constant-time comparison of the configured Basic Auth credentials, validate event shape and only act on known client Lead IDs and supported status fields.
- [ ] Translate manual Pipedrive workflow status changes into append-only `spa_reported_booking_status`, `spa_reported_attendance`, `spa_reported_paid`, cancellation, no-show or refund events, with external Pipedrive reference and delivery identity.
- [ ] For confirmed, declined and rescheduled statuses, append the corresponding `booking_confirmed`, `booking_declined` or `booking_rescheduled` lifecycle event with `evidence_class: spa_reported` and status source metadata; also retain a `spa_reported_booking_status` audit event only if needed to record the Pipedrive field transition, without double-counting a conversion.
- [ ] Label these events Spa Reported regardless of Pipedrive webhook transport; a signed Pipedrive delivery proves the update came from the configured account, not that the physical visit/payment occurred.
- [ ] Handle booking reschedules as linked new requested-slot/status events; do not overwrite the previous event. Ignore unrelated Lead changes and prevent webhook loops.
- [ ] Document webhook setup, renewal/recovery, status-field mapping and manual reconciliation fallback. The setup script must print the proposed subscription and require an explicit apply flag for live changes; do not run it with real credentials. If endpoint authentication cannot be configured, do not expose an unauthenticated status callback; use a restricted operator path and label its evidence Spa Reported.

### Task 7: Add optional customer attendance corroboration and commission report

**Files:**
- Create `app/client-email.ts`
- Create `app/api/email-link/route.ts`
- Create `app/api/reconciliation/route.ts`
- Create `app/reconciliation/page.tsx`
- Modify `app/client-ledger.ts`

- [ ] Add an email provider interface that is disabled unless server credentials and sender configuration are explicitly set; do not add an unapproved paid provider account or send real messages during local implementation.
- [ ] Only queue booking-status or attendance-confirmation email when the customer provided email and the recorded notice/permission covers that purpose. Do not treat service communication permission as marketing permission.
- [ ] Queue a booking-status email only after a spa decision has been recorded from the Pipedrive workflow or restricted operator path; never queue it from the initial booking-request event.
- [ ] Generate random one-time token material for email links, persist only its hash, bind each to one booking and purpose, expire attendance tokens seven days after the scheduled appointment, and redeem each once. Booking-status links may only acknowledge/view the existing status; redemption must not alter the spa's booking decision.
- [ ] Record a redeemed attendance response as Customer Confirmed; it corroborates attendance but never changes payment evidence to verified.
- [ ] Build a protected single-client report with opaque referral ID, campaign, new/reactivation rate input, booking/attendance/payment outcomes, evidence class, reversals/disputes and amount calculation. Keep contact details out of the reconciliation view by default.
- [ ] Calculate only from configured campaign/client terms; show spa-reported, customer-confirmed, platform-verified and independently reconciled amounts separately. A manual Pipedrive “paid” status must remain visibly Spa Reported.
- [ ] Add authentication appropriate to the one-spa deployment before exposing the reconciliation route; fail closed when no operator access secret is configured.
- [ ] Verify locally with mocked LINE events and email token records: an invalid signature and a duplicate valid LINE event add no extra conversion; a status token redeems once without changing status; an attendance token fails after its seven-day expiry. Do not send email or real LINE events.

## Chunk 4: Deployment setup and handoff

### Task 8: Document the one-spa deployment and safe operational setup

**Files:**
- Modify `README.md`
- Modify hosting/runtime configuration only if needed to support the new route and server-only variables

- [ ] Document a separate client deployment and client-owned PostgreSQL/Pipedrive/LINE configuration. Do not place consumer contacts or credentials in the MDMaestro owner-acquisition workspace.
- [ ] Document required server variables for PostgreSQL, client Pipedrive, LINE channel secret/channel identifier, Pipedrive webhook credentials, operator access, rate limiting, optional email provider, campaign terms and retention configuration. Provide placeholder names only, never real secrets.
- [ ] Document migration execution and a deployment checklist that checks client authorization, existing LINE webhook, Pipedrive custom fields/webhook, privacy notice, consent language, suppression process and reporting terms before accepting live leads.
- [ ] Document that LINE handoff click, booking request, spa confirmation, customer attendance response, spa-reported payment and POS-reconciled payment are distinct states.
- [ ] Run `npm run build` after implementation and inspect the consumer flow locally with mocked/synthetic fixtures; expected: production build exits 0 and UI states render without a live database, Pipedrive, LINE, or email send. Do not run tests or submit real lead/webhook data.
- [ ] Document the deletion process: remove or anonymize linked contact and LINE identifiers from active journeys, preserve only permitted non-identifying reconciliation records, and retain minimal channel suppression fingerprints so deleted contacts are not re-imported for messaging. Record who processes the request and audit the action.
- [ ] Keep deployment, DNS, Pipedrive account changes, LINE webhook registration, database provisioning and real email sends as explicit operator setup steps; the implementation plan does not authorize external account mutations.

## Completion notes

- The current MDMaestro `/` route and B2B Pipedrive flow remain the owner lead-generation funnel. The consumer flow is isolated under a separate route and should be deployed to a client-specific project/domain for live use.
- The existing repository currently has an intentionally empty Drizzle schema, a D1-oriented database accessor, and no configured D1 binding in `.openai/hosting.json`; the client ledger therefore requires per-deployment PostgreSQL configuration before it can accept production consumer records.
- Pipedrive's official webhook reference documents the subscription URL and optional HTTP Basic Auth fields and sets v2 as the default. Use the narrow `change.lead` subscription and treat resulting outcome records as spa-reported. See [Pipedrive Webhooks API](https://developers.pipedrive.com/docs/api/v1/Webhooks).
- Vercel's Postgres product has moved to Marketplace providers. A Vercel Marketplace PostgreSQL integration such as Neon is an implementation option, not a provisioned dependency: [Vercel Marketplace storage](https://vercel.com/docs/marketplace-storage), [Neon integration](https://vercel.com/integrations/neon).
- Thai PDPA notice, consent, retention, client instruction agreement and commission language need client-specific review before live-data import, as already noted in the approved spec.
