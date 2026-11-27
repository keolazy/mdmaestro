# MDMaestro Pipedrive Pilot Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the existing site as MDMaestro and give Bangkok spa owners a short qualification quiz that creates qualified, consented leads in Pipedrive.

**Architecture:** Preserve the single-page Vinext app and existing visual assets, replacing the outbound/enterprise story with the $500 spa lead-flow pilot. A client-side multi-step assessment collects business-process answers and volunteered contact permission; a server route validates and writes a Person, optional Organization, Lead, and Lead Note to Pipedrive using server-only configuration. No PostHog PII, client CRM database, consumer scraping, or live deployment is included.

**Tech Stack:** Next-compatible Vinext App Router, React client component, TypeScript route handler, Cloudflare Worker/Vite, Pipedrive API.

---

## File map

- Modify `app/page.tsx`: MDMaestro metadata, navigation, hero, pilot details, proof framing, and CTA; retain user edits already applied in this worktree.
- Modify `app/layout.tsx`: MDMaestro default title and description.
- Modify `app/globals.css`: responsive styling for the new spa-owner funnel and assessment states while reusing the existing cream/charcoal/orange palette.
- Create `app/privacy/page.tsx`: concise privacy notice describing assessment data, Pipedrive processing, limited use, 12-month review/deletion, and how to request access/correction/deletion by replying to an MDMaestro follow-up.
- Create `app/assessment-form.tsx`: client-side, multi-step business assessment with accessible controls, validation, campaign attribution, explicit follow-up consent, submission/retry/error/success states, and booking CTA.
- Create `app/api/lead-assessment/route.ts`: server validation and safe HTTP response mapping.
- Create `app/pipedrive.ts`: server-only Pipedrive calls, person/org matching, lead creation, note creation, idempotency lookup, timeout and API error handling.
- Modify `vite.config.ts` and `worker/index.ts`: expose a Cloudflare Rate Limiting binding for the public assessment write route.
- Modify `README.md`: document `PIPEDRIVE_COMPANY_DOMAIN` and `PIPEDRIVE_API_TOKEN` local/Cloudflare setup, API behavior, and safe preview limitations.
- Keep `tests/rendered-html.test.mjs` user edits intact; do not change or run tests unless Nate asks.

## Chunk 1: Rebrand and build the public quiz funnel

### Task 1: Replace homepage positioning and structure

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

- [ ] Build the homepage around MDMaestro.ai, Bangkok massage/health spas, “turn local interest into booked appointments,” the $500 one-location pilot, and an assessment CTA.
- [ ] Keep the warm cream/charcoal/orange design language and use the current proof assets only where they substantiate operator experience; remove irrelevant enterprise cold-email claims and unsupported spa outcome claims.
- [ ] Add a clear pilot scope, Pipedrive recurring-software disclosure, human follow-up description, and privacy link.
- [ ] Add the linked `/privacy` notice with language matching actual form/backend behavior; do not claim legal review or include unverified contact details.
- [ ] Confirm navigation, headings, links, mobile layout, and page metadata in the local browser preview.

### Task 2: Implement the assessment flow

**Files:**
- Create: `app/assessment-form.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx`

- [ ] Build a keyboard-accessible step flow for spa name/area, inquiry channels, main follow-up gap, current booking/CRM tool, optional monthly inquiry range, and volunteered contact details.
- [ ] Keep questions limited to business operations; do not ask for consumer/patient symptoms, diagnoses, medical history, or sexual behavior.
- [ ] Preserve non-identifying UTM values from the initial landing URL in component memory only.
- [ ] Require an unchecked, explicit callback-consent checkbox linked to the privacy notice; do not imply consent to unrelated marketing.
- [ ] Add progress, back/next, required-field validation, safe retry state, success state, and a call-booking action. Keep answer values in React memory only; on failure, explain reload loses the form answers.
- [ ] Confirm the full flow visually on desktop and a narrow viewport without sending a real submission.

## Chunk 2: Connect form submission to Pipedrive

### Task 3: Add the server-side Pipedrive integration

**Files:**
- Create: `app/api/lead-assessment/route.ts`
- Create: `app/pipedrive.ts`
- Modify: `app/assessment-form.tsx` to include a visually hidden honeypot field that normal visitors leave empty.

- [ ] Validate request shape, field lengths, email/phone, consent, UTM allowlist, and honeypot on the server; reject malformed input without logging submitted values.
- [ ] Enforce the 16 KB body limit while streaming, so requests without `Content-Length` cannot be fully buffered before rejection.
- [ ] Apply Cloudflare's approximate per-IP rate limit before Pipedrive calls; return 429 with a retry message when exceeded. Fail closed if the rate-limit binding is missing.
- [ ] Include a non-focusable, off-screen honeypot in the form; reject populated values without making it visible or required to assistive technology.
- [ ] Read the API token and company domain only from server runtime configuration. Never include either in client output or responses.
- [ ] Use an eight-second timeout and map Pipedrive validation/auth failures to safe non-retryable messages; map timeout, 429, and 5xx to a retryable message.
- [ ] Search Pipedrive Persons by exact volunteered email before creating a Person; only match an Organization on exact business name when supplied. Never merge people by name alone.
- [ ] Search Leads by a stable submission reference embedded in the lead title before creating a duplicate, then create one Lead linked to the Person and optional Organization. Attach the business answers, campaign values, consent copy/version, and timestamp as a Lead Note.
- [ ] Use the reserved title format `Spa assessment [ref:<submission-uuid>] — <spa name or area>` and confirm a returned lead has the exact reference before treating it as a duplicate.
- [ ] Create an undated Pipedrive task activity linked to the Lead with subject `Respond to spa lead assessment`; include the requested contact method and next action in the activity note, and omit unnecessary personal data.
- [ ] If required server configuration is missing, return an explicit configuration error. Do not show a success state or silently discard the submission.
- [ ] Verify the preview renders the safe configuration error when credentials are absent; do not create a real Pipedrive record in preview.

### Task 4: Document setup and hand off the preview

**Files:**
- Modify: `README.md`

- [ ] Document local ignored `.env` setup and Cloudflare secret configuration for Pipedrive credentials, without writing credentials into tracked files.
- [ ] Explain the Pipedrive Leads Inbox → qualified Deal workflow, consent/retention expectations, and that this pilot does not include AI calls or PostHog instrumentation.
- [ ] Ensure the privacy notice describes the campaign attribution and consent/submission metadata actually stored in Pipedrive.
- [ ] Run a production build (not the test suite), start the isolated local preview, and visually inspect the mobile and desktop funnel plus the missing-credentials state.
- [ ] Keep the deployment local; do not publish or make DNS changes.

## Completion notes

- Do not overwrite the original checkout's uncommitted edits. Their current copy adjustments are carried into this isolated worktree.
- No formal test additions or test runs are authorized by the current request.
- Real submissions stay unavailable until the Pipedrive workspace and secrets are configured. Do not make a live submission to test credentials unless Nate explicitly asks.
