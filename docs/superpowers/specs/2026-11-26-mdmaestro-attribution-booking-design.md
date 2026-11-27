# MDMaestro Client Lead Attribution and Booking

**Date:** 2026-11-26  
**Status:** Design approved; spec review pending

## Goal

Create a reusable, client-configured funnel that captures consumer inquiries for one spa, creates an attributable booking request, hands the customer to that spa's chosen messaging channel, and records outcomes for commission reconciliation. The MVP uses Pipedrive for client-side lead operations, LINE as the first messaging integration, and in-person payment at the spa. It must distinguish independently observed events from spa-reported attendance and payment.

## Product boundaries

There are two separate CRM workflows:

1. The existing MDMaestro.ai public site captures spa-owner prospects into MDMaestro's Pipedrive workspace. Its current `/api/lead-assessment` flow remains a B2B acquisition form.
2. A reusable consumer funnel for a spa captures that spa's prospective or reactivation customers into a client-specific Pipedrive workspace. The client owns its Pipedrive workspace and LINE Official Account; MDMaestro configures and operates the agreed workflow with client-authorized access.

The consumer funnel must not send customer records into MDMaestro's B2B Pipedrive workspace or another spa's workspace. Initially, one spa deployment can use isolated configuration and credentials. Shared multi-tenant administration is not required for the pilot.

The spa's existing POS or intake system remains its operational source of truth for in-store service and payment. Pipedrive is the lead and attribution workspace. The MDMaestro event ledger is the append-only record of referral and workflow events; it does not claim to prove an in-person payment without an independent POS or payment signal.

The booking form accepts a preferred slot as a request only. Automated availability lookup, conflict checking, and instant calendar booking are not part of the MVP; the spa manually confirms availability before the page or CRM labels the booking confirmed.

## Lead and campaign attribution

Each consumer journey receives:

- immutable `client_id`, `lead_id`, `booking_id`, and `campaign_id` values;
- traffic source and UTM values captured at first eligible touch;
- `lead_type` set to `new` or `reactivation`;
- a client-specific attribution window and campaign/offer identifier;
- contact and channel permission records: exact notice/consent version, purpose, channel, timestamp, and capture source;
- requested service category and preferred time, limited to non-sensitive operational information;
- lifecycle events and the evidence source for each event.

The client funnel creates a random `submission_id` in the browser before first submission. A retry reuses that ID; starting a new form creates a new ID. The server validates it and idempotently creates one lead journey. Exact volunteered email/phone matches may link the journey to the client's existing Pipedrive Person, but a repeat inquiry receives a new `booking_id` and is not automatically a new customer or a second commission conversion. Do not merge people by name alone. Existing-customer baseline matches classify reactivation; an unmatched contact is classified as new only under the client's agreed matching rule.

The customer-facing referral code is opaque, random, and contains no contact details or assessment answers. It references the `lead_id` and booking/campaign context server-side. The same reference follows the visitor from the form to the booking request and LINE handoff. Duplicate submissions and webhook retries are idempotent and must not create extra commission events.

Campaign attribution distinguishes at least:

- newly acquired prospective customers;
- existing customers included in a client-authorized reactivation campaign;
- organic or paid campaign and source metadata;
- unattributed or unmatched outcomes.

Before reactivation starts, establish a dated baseline of the client's existing customer set and resolve duplicate identities using the client workspace. Import only fields needed for the agreed campaign and suppression/deduplication. Do not import health, treatment, or free-text intake notes. A client must confirm the list's source and authorized use before transfer. Contacts without channel-appropriate permission are not messaged through that channel.

Commission terms are configured per campaign/client before launch: new-lead rate, lower reactivation rate, attribution window, first-time-customer matching rule, exclusions for cancellation/no-show/refund, and dispute/reporting period. Exact rates and contract language are commercial configuration, not hard-coded application behavior.

## Consumer journey and channel handoff

1. A customer arrives at a spa-specific campaign funnel. The microsite is configured for that business's messaging preference: LINE first; the channel interface must permit WhatsApp and email later. If the client uses only one channel, show that option. If the client supports multiple channels, the client may elect to expose a choice.
2. The customer answers a short qualification and booking form, selects a requested slot, and submits only the minimum contact and service information needed. A request is not represented as confirmed until the spa accepts it.
3. The server creates a lead and booking request with an opaque referral ID. It records the source, consent and booking-request events in the event ledger and writes the operational lead/booking reference into the client's Pipedrive workspace.
4. The customer receives only a `request_received` acknowledgement and the opaque request reference; this does not imply the requested slot is available or confirmed. For LINE, a user-initiated handoff opens the spa's LINE Official Account with a request to send the code. The spa communicates from its own account; MDMaestro does not initiate LINE messages in the MVP. An optional email may confirm receipt of the request only when the customer provided the address and the notice covers that use.
5. If LINE webhooks are configured, a verified inbound message containing the opaque code links the LINE user ID and `messaging_started` event to the booking. The system stores only the metadata required for attribution and routing, not message transcripts or unrelated message content.
6. The spa confirms, declines, or proposes a new slot by replying in LINE. The spa/authorized operator records that outcome in the client Pipedrive record. The event ledger records the actor, timestamp, source, booking ID, and Pipedrive reference. This is `spa_reported_booking_status`, not an automatically verified LINE event. Only after this update may the system send an optional email status notice, using a random single-use link, when the customer supplied an address and the notice covers that use. No email is sent when that purpose was not covered by the notice/permission.
7. The spa reports attendance in Pipedrive after the visit. Separately, when the customer's supplied email and permission cover the follow-up, the system can send a post-visit one-time confirmation link asking whether the appointment occurred. The token is random, bound server-side to one booking, expires 7 days after the appointment, and can be redeemed once. A customer response is `customer_confirmed_attendance`, not payment proof. There is no QR check-in or staff-authenticated check-in portal in this MVP.
8. Payment remains in person and is recorded as `spa_reported_paid` unless an independent POS export or webhook validates it. The MVP must not label a manual payment entry as payment-verified. A future POS/payment integration can provide stronger evidence and a future checkout can add online deposits or payment.

## Event ledger and reconciliation

The event ledger is a durable server-side relational store, append-only at the application layer, and separate from Pipedrive's editable lead fields. Access is server-side; client-facing reads/writes are scoped to one client deployment. Corrections append a compensating event with actor, timestamp, reason, and reference to the corrected event; they do not erase or rewrite history. Commission projections are derived from the event stream: a correction that voids a conversion removes eligibility from the current projection and appears in the next reconciliation as an adjustment; refunds and disputes freeze or reverse the corresponding commission according to the client terms. Events have an idempotency key and an evidence source.

Minimum event types:

- `lead_created`, `consent_recorded`, `consent_withdrawn`, `channel_handoff_clicked`;
- `messaging_started` (LINE webhook or other explicitly labeled source);
- `booking_requested`, `booking_confirmed`, `booking_declined`, `booking_rescheduled`;
- `spa_reported_booking_status`, `spa_reported_attendance`, `customer_confirmed_attendance`;
- `spa_reported_paid`, `payment_verified`;
- `cancelled`, `no_show`, `refund_reported`, `disputed`.

Every event stores `client_id`, relevant opaque IDs, UTC timestamp, event type, actor class, evidence class, external reference when available, and minimal metadata. Pipedrive stores contact details, operational answers, source/campaign, consent summary, referral and booking IDs, and current workflow status. The event ledger stores event history, consent version/timestamp, LINE user ID only when needed to attribute an inbound chat, external evidence references, and commission calculation inputs; it does not store full transcripts or clinical notes. The reconciliation view uses opaque IDs and summarized outcomes wherever possible.

Client configuration must include a retention period and deletion/suppression process before live contacts are imported. Deletion removes or anonymizes linked contact/channel identifiers and stops further processing; financial reconciliation records may be retained only as non-identifying records where client terms and applicable law permit. Suppression events survive contact deletion in a minimal form sufficient to prevent re-imported records from being messaged again.

The server writes the event/outbox record before syncing operational fields to Pipedrive. CRM updates are retried with the same idempotency key. If Pipedrive is unavailable, keep the event and sync state pending, show that the request was received but not yet synced to the spa CRM, and avoid claiming successful handoff/qualification until sync completes.

Evidence classes are explicit and visible in reports:

- **Platform verified:** signature-verified LINE webhook or signed/authorized POS/payment-provider event.
- **Platform recorded:** application-generated lead and booking-request events. These prove the system accepted a request, not that the spa accepted a slot, the customer attended, or payment occurred.
- **Customer confirmed:** one-time email response confirming attendance. This corroborates attendance but does not establish payment.
- **Spa reported:** a manual Pipedrive or owner-workflow update.
- **Reconciled:** matched to an independent POS/export/payment reference.

Monthly reconciliation reports list referral ID, client, campaign, lead type, booking outcome, payment/attendance status, evidence class, and commission calculation. Mismatches, missing updates, duplicates, refunds, and disputes remain visible. The system must not silently convert a spa-reported event into verified evidence.

Commission eligibility requires the configured conversion outcome (normally completed and paid), matching referral/campaign attribution, and the configured new/reactivation rate. The system reports verified, customer-confirmed, and spa-reported amounts separately. Contract terms determine which evidence classes are invoiceable for a given pilot. If the only evidence is a spa's manual assertion, the report must say so. A dispute freezes the disputed amount until resolved; a refund/cancellation after commission calculation creates a visible reversal/adjustment rather than deleting the original event.

An append-only log is tamper-evident for recorded events but cannot detect a booking or cash payment omitted before it enters the system. Stronger proof requires a read-only POS/booking integration, independent payment signal, or client contract and reconciliation rights.

## LINE integration

- The spa owns and controls its LINE Official Account and Messaging API channel.
- The MVP handles inbound webhook events for attribution and does not send push messages or operate the spa's chats.
- Verify `x-line-signature` against the exact raw request body before processing. Make webhook handling idempotent, acknowledge quickly, and process events asynchronously where needed.
- Map the account using LINE's webhook `destination`; map the user using the webhook `userId`; map the lead using the opaque code supplied by the customer.
- LINE supports human chat and webhooks together, so the spa can continue replying manually. LINE allows one webhook URL per Messaging API channel; onboarding must check for an existing integration. Do not overwrite an existing endpoint silently. Use a deliberate router/integration or the manual reference-code fallback.
- LINE message quota is account/region dependent. The workflow should expose delivery/connect status, not assume that a click or follow means the spa received a message.
- If the spa has no webhook configured, the funnel still creates the booking request and displays a copyable referral code for the customer to send manually. Report `channel_handoff_clicked` only; do not claim `messaging_started` until a valid LINE webhook or explicitly labeled spa report supplies it.
- If signature verification fails, reject the event, do not change attribution, and record a security diagnostic without retaining the raw message body. Invalid/unmatched events stay out of conversion calculations.
- If the spa's current LINE provider owns the one webhook endpoint, do not replace it. Use that provider's authorized event forwarding/router if available; otherwise use the manual reference-code fallback and label message evidence unavailable.
- Keep WhatsApp behind a channel adapter boundary for a later phase. WhatsApp API setup, channel consent, templates, and pricing are out of scope for this MVP.

References: [LINE receive-message webhook](https://developers.line.biz/en/docs/messaging-api/receiving-messages/), [LINE signature verification](https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/), [LINE notice on using webhooks and chats together](https://developers.line.biz/en/news/2022/?article=richmenu-keyboard&day=13&month=05), [LINE webhook endpoint limitation](https://developers.line.biz/en/tips/2026/07/23/using-multiple-api-tools/).

## Privacy and security

- Keep each client's consumer records and credentials separate from MDMaestro's B2B sales CRM and from other clients.
- Process client data only under the documented client instructions and a data-processing agreement. The client authorizes a reactivation list's source, purpose, fields, recipients, and channel permissions before import.
- Do not collect symptoms, diagnoses, sexual-health details, treatment notes, or other sensitive health data in the marketing funnel, LINE attribution event, or central ledger.
- Record distinct, channel-specific permissions for service follow-up and marketing/reactivation. Preserve the exact language, version, timestamp, and source. A withdrawal creates an append-only suppression event, blocks future marketing/reactivation to that contact and channel, and records who processed it. A necessary booking-status response may continue only if the client notice and applicable basis permit it.
- Store client Pipedrive credentials and LINE channel secrets server-side; restrict access per client. Never include tokens, contact information, or raw message contents in URLs, analytics, logs, or public page source.
- Verify inbound LINE signatures, enforce payload limits, use idempotency keys, and keep an audit trail for changes to outcomes.
- Define retention and deletion rules for raw contacts, referral links, LINE user IDs, and event metadata with the client. The event ledger should retain only the minimum data needed to substantiate attribution and commission.

The Thai PDPA official translation limits data to what is necessary, requires information about purpose and retention, identifies health information as sensitive, and requires processors to follow controller instructions under an agreement. See [Sections 21–26 and 40](https://mdes.go.th/law/detail/1909-Personal-Data-Protection-Act--B-E--2562--2019-). The implementation must be reviewed against the client's facts and notice/consent copy before live data import.

## MVP scope

Included:

- one client-configured consumer lead/booking funnel template, separate from the existing MDMaestro.ai owner-acquisition page;
- one spa and its client-owned Pipedrive workspace;
- referral IDs, source/campaign attribution, new/reactivation cohort, channel permission record, and deduplication;
- booking request and manual spa confirmation;
- LINE user-initiated handoff with referral code and signed webhook attribution if the client has an available endpoint;
- spa-reported attendance update and optional customer attendance confirmation through a single-use email link when permitted; no staff check-in portal or QR workflow;
- in-person payment reporting, clearly labeled as owner-reported until matched to POS evidence;
- commission report separating verified, customer-confirmed, and spa-reported events;
- email notification/confirmation only for contacts and purposes covered by the collected permission.

Not included:

- collecting or processing health/patient notes;
- sending LINE pushes or running the client's LINE account;
- replacing the client's POS, patient intake, CRM, or appointment system;
- integrating a POS/payment provider or accepting online payments;
- automated calendar availability or instant appointment confirmation;
- QR check-in or spa-staff authentication portal;
- WhatsApp API implementation;
- automated reactivation of contacts without verified channel permission;
- arbitrary scraped, purchased, or third-party consumer lists;
- a shared multi-tenant admin panel or cross-client consumer database;
- representing manual owner assertions as independently verified conversions.

## Acceptance criteria

- A consumer lead from a client-configured campaign creates one client-scoped Pipedrive lead and one append-only event sequence under a stable referral ID.
- Retrying with the same `submission_id` creates no duplicate journey. A new inquiry matching an existing Person links to that Person, gets a distinct booking request, and retains the configured new/reactivation classification.
- Source, campaign, channel permission, and new/reactivation type remain associated through booking and reconciliation.
- A booking request is distinguishable from a spa-confirmed booking, attendance, and payment.
- LINE handoff and webhook events can be associated to the correct booking without including personal data in the referral code.
- Invalid LINE signatures, duplicate webhook deliveries, unknown client destinations, and unmatched codes do not create attributed conversions.
- When LINE webhook setup is unavailable or conflicts with an existing endpoint, the customer can copy/send the booking reference manually; the system reports a handoff click but does not present it as a verified conversation.
- The spa can manually handle conversations in its LINE Official Account; integration does not send messages from MDMaestro.
- An existing client webhook integration is detected during setup and is not overwritten without an explicit migration decision.
- Spa-reported, customer-confirmed, and POS/payment-verified outcomes are visibly distinct in reconciliation output.
- Customer attendance confirmation uses an expiring single-use token and cannot independently mark payment verified.
- Withdrawing channel marketing permission creates a durable suppression state; reimporting the same contact does not allow a campaign send through that channel.
- Email status links use one-time opaque tokens and contain no personal details or form answers.
- Outcome corrections append an auditable reversal; refunds and disputes adjust/freeze commission projection without erasing prior events.
- If Pipedrive is unavailable, the event/outbox remains pending and the page does not claim CRM sync succeeded. Retry is idempotent and creates no duplicate lead or booking.
- Reactivated customers are matched against a dated pre-campaign baseline and use a separate lower commission rule.
- The pipeline can record in-person paid reports without claiming independent verification; future POS/payment events can be attached without redesigning referral IDs.
- The existing MDMaestro B2B funnel and its Pipedrive workspace remain separate and unchanged by the client consumer flow.
