# MDMaestro Spa Lead Funnel and Pipedrive Pilot

**Date:** 2026-11-26  
**Status:** Proposed for review

## Goal

Reposition the current KeolGen site as **MDMaestro**, aimed first at independent massage and health spas in Bangkok. The public funnel should help the team find spa owners with a lead-to-booking problem, qualify them through a short assessment, and place opted-in submissions into Pipedrive. The team will use the same pipeline to manage its own sales conversations.

The first release validates a productized service: a $500 setup pilot for one location. It does not build a new CRM, scrape consumer contact lists, or deploy changes to the live domain.

## Audience and positioning

- Primary buyer: owner or manager of an independent massage or health spa.
- Core result: turn more local inquiries into booked and attended appointments.
- Brand: MDMaestro.ai. The site leads with the spa result; the Markdown, agent-workflow, and build-in-public story belongs in supporting brand content and social posts.
- Defer high-end beauty and men's-health clinic targeting until the spa workflow is validated.

## Public site and assessment

Keep the current single-page site structure and adapt its hero, offer, process, proof framing, and calls to action. Use the existing warm cream, charcoal, and orange palette. Avoid motion-heavy effects.

Proposed hero:

> **Turn local interest into booked spa appointments.**  
> MDMaestro sets up the lead capture, follow-up, and booking workflow behind your next customer.

Primary call to action: **Check your lead flow**. Secondary call to action: **See the $500 pilot**.

The assessment asks only for spa-business and process information:

- business name and Bangkok area;
- current inquiry sources, such as Instagram, phone, referrals, or walk-ins;
- the main operational gap, such as slow response, inconsistent follow-up, or missed appointments;
- current booking/CRM tool and an optional monthly inquiry range;
- contact name, preferred contact method, and requested callback details;
- explicit permission for MDMaestro to follow up.

It does not ask about a customer's symptoms, diagnosis, sexual behavior, or medical history. After submission, show a short summary of the selected operational bottleneck and a call-booking action. A successful Pipedrive lead creation is recorded separately from a booked call or a paid pilot.

## Pipedrive data flow

1. The visitor submits the assessment with campaign parameters preserved from the landing URL.
2. The server validates fields, contact permission, and a basic anti-spam honeypot.
3. The server finds or creates a Pipedrive Person by volunteered email (and links the volunteered business name as an Organization where possible), then creates one **Lead** in the Leads Inbox using a server-only API credential. The API credential is never sent to the browser. Do not auto-create a Deal at form submission.
4. Store the assessment answers, UTM source/medium/campaign, consent text/version and timestamp, submission ID, and next action in Pipedrive lead custom fields or a lead note. Pipedrive Leads use the same custom-field structure as Deals, so configure and verify the fields before enabling submissions.
5. Keep the record in Leads Inbox while the team contacts and qualifies the spa. On qualification or a booked call, convert it to a Deal in the first stage of the specified pipeline; only Deals use the stated sales pipeline stages. Update outcome to Won/Lost only after the corresponding human-confirmed decision.
6. Show a clear success page with the next booking step. If Pipedrive is unavailable, retain answers only in the current page's in-memory form state (no local/session storage). Retry uses the same submission ID; the server checks for an existing submission ID before creating a second lead. State is lost if the page is reloaded or closed, and the error explains this.

### Pipedrive field and duplicate handling

- Person: volunteered contact name, email, and phone; use Pipedrive's person search/deduplication before creating a new person. Do not merge records on name alone.
- Organization: spa name and area; reuse an exact matched organization when available, otherwise create one only when a business name was provided.
- Lead: descriptive title, linked person/organization, business answers, campaign parameters, consent metadata, and unique submission ID. Do not store sensitive customer/patient data.
- Track first-party opt-in assessment origin separately from manually added public-business prospects, including the source URL and date for manual records.
- Server request timeout is 8 seconds. On timeout, 429, or 5xx, return a retryable error and preserve the submission ID; on validation/permission errors, return a non-retryable correction message. Do not log request bodies or contact values. Keep API calls limited to the single submission workflow and respect Pipedrive's returned rate-limit errors.

After lead qualification, the MDMaestro Deal pipeline stages are:

`Qualified → Contacted → Call booked → Pilot proposed`

Won and Lost are Pipedrive Deal statuses, not pipeline stages. After a human confirms the agreed payment or engagement, mark the Deal Won; if the opportunity ends without an agreement, mark it Lost and record a loss reason where known.

Track two record origins distinctly: opt-in assessment submissions and business prospects added by the team from permitted public business sources. Do not import or scrape spa customers from GoWabi, LinkedIn, or other third-party consumer databases. Do not combine a spa client's consumer/patient records with MDMaestro's own spa-owner prospect list. Each client workspace must keep its records isolated from MDMaestro and other clients.

## Pilot scope and commercial boundary

The public offer presents a **$500 one-location setup pilot**. The pilot includes one Pipedrive pipeline, one assessment/lead-capture path, and one follow-up workflow for the agreed booking process. For the first dogfood release, follow-up is represented as human tasks and booking activities; AI voice calling is deferred until a provider, consent flow, and support process are selected.

Pipedrive is a separate recurring software cost. MDMaestro may fund the initial client subscription to remove signup friction, but the $500 one-time setup fee must not imply perpetual free CRM access. Any ongoing license subsidy must be covered by an agreed recurring MDMaestro service fee. The current Pipedrive Growth price is $39 per seat/month when billed annually; confirm actual account pricing before making a client commitment.

The assessment submission, Pipedrive workspace, and Cal.com booking are separate funnel events. Do not mark an assessment submit as a paid conversion. A pilot is won only when the team confirms the agreed payment/engagement in Pipedrive.

## Founder strategy update — 2026-11-27

This update supersedes the $500 setup price as a proposed market offer. Nate considers that price a placeholder and does not want to sell a one-time CRM setup as the core service. The strategic offer is a managed local acquisition and reactivation system: use relevant content and offers to attract new inquiries, make it easy to book or message, respond and remind promptly, then run permissioned reactivation and report what happened through booking, attendance, and payment. Lead with more new and returning bookings; explain AI, CRM, and automation as the method.

- **Initial market:** independent massage and health spas in Bangkok. Men's health and women's beauty clinics are later verticals, after demand, service-line offers, and regulatory constraints are researched.
- **Creative engine:** DistroEngine can help create and distribute AI-assisted TikTok and Instagram short-form creative. The service is unproven. Treat it as a way to test varied hooks and offers using real, client-approved business assets, not as a proven lead source or a moat by itself. Fictional animated characters or stylized objects are candidate formats to test, but must not imply a real customer's experience or a real treatment result. Test concept, offer/discount, and CTA as distinguishable variables; use truthful availability and urgency only. Organic posting frequency does not guarantee local delivery. Paid location targeting can focus delivery geographically, but platform targeting is signal-based and not perfectly accurate; very small areas may limit delivery and raise costs. Avoid synthetic testimonials or implying an AI presenter is a real customer.
- **Free-value entry:** the intended primary wedge is a free 24/7 AI chat receptionist for eligible businesses. Paid competitors already selling the category validates demand; MDMaestro's strategy is to subsidize it to open relationships, then sell the broader growth/operations system. Define channel, usage, support, escalation, data, and owner-approval boundaries so the free offer has a known delivery cost. The first 2–3 businesses can serve as time-limited design partners; no positive testimonial is required in exchange for free work.
- **Receptionist boundaries:** any phone/chat assistant should answer only from clinic-approved factual content, collect only necessary booking details, and hand medical questions or uncertain requests to staff. Do not diagnose, recommend treatment, or create treatment reminders from guessed clinical schedules. Keep clinic consumer records in that clinic's workspace, separate from MDMaestro's B2B prospect CRM.
- **Prospect signals:** build an internal, source-documented list of businesses and observable business-level gaps (for example, missing website or booking path, no visible LINE/WhatsApp route, limited language support, or a stale social presence). Use each verified signal as the reason for a relevant, human-reviewed outreach message. Record source and date. Do not scrape consumer/patient lists or rely on hidden personal databases. Google Maps content must not be scraped/exported into an outside CRM; use permitted sources and check the governing terms before automating collection.
- **Reactivation:** avoid undifferentiated LINE blasts. Use the client's own permissioned records, relevant segments (such as last visit or service, when the client has a valid basis), channel-specific permissions, suppression/opt-out handling, and distinct measurement for new versus returning customers. WhatsApp opt-in can be tested as a booking-path option; don't assume it is universally better than LINE.
- **Pilot evidence:** report qualified inquiries, bookings, attendance, and payment separately, with new and reactivated customers separated. Treat view counts and form fills as leading indicators, not proof of revenue lift. Small pilot samples are directional, not proof of a stable result.
- **Clinic advertising gate:** before entering medical/beauty clinics or publishing promotional clinic creative, confirm which approval and claim rules apply to each asset and service. Thai Department of Health Service Support guidance says healthcare-facility advertisements require prior approval and disallows false or exaggerated claims; this needs a clinic-specific compliance review before launch.

The current site still presents the $500 setup offer. Treat that as a website/spec mismatch to resolve before public promotion; do not silently imply that the new managed service scope is already validated or included in that placeholder price.

### Free-value catalogue and recurring service hypothesis

Build a small reusable catalogue of free, genuinely useful openers, then choose one based on an observed business signal instead of giving every prospect the same generic pitch:

- **AI receptionist:** the primary free-value offer for eligible businesses; start with one location and an owner-approved knowledge base covering service descriptions, price ranges, hours, policies, and booking instructions. Do not claim live availability without a calendar/booking integration. Provide staff handoff for uncertainty, complaints, and all medical or patient-specific questions; never use it to diagnose or recommend treatment. Do not ingest patient/customer histories as assistant knowledge.
- **Local SEO/booking snapshot:** an actionable audit of the owner's public booking path and search presence, with a short prioritized fix list. Open-source SEO agent skills may help lower internal delivery cost, but check the specific repository license and verify recommendations against current Google guidance; the skill itself is not a ranking result or a substitute for implementing fixes.
- **Service-specific reactivation kit:** one owner-approved LINE, WhatsApp, or email sequence for one service, with suggested segments and timing. The client sends it only to its own appropriately sourced audience with channel-specific permission and working opt-out handling.
- **Creative starter:** a few campaign angles/scripts or one sample video using real, client-approved assets. Fictional animated concepts may be tested as clearly fictional creative; never present them as actual patient experiences or treatment results.
- **Lead-flow snapshot:** a short, signal-specific review of the business's visible site, booking, language, and messaging path, using permitted public information.

The standalone multilingual receptionist idea is not unique in Thailand: Aira and other local clinic products already market 24/7 multilingual chat/reception. Validate the competitive set before treating the bot as differentiated. The stronger product hypothesis is coordinated acquisition + response + booking + follow-up + reactivation, with the AI assistant as one component.

Use free work to learn systematically: record observed signal, selected free offer, time/cost to deliver, owner response, follow-up consent, and whether the prospect advances to a paid engagement. Set a time and usage cap for all free implementations. Let clients keep ownership and export access to their records; recurring revenue should come from ongoing campaign operations and measurable improvement, not making data difficult to leave.

Longer-term product hypothesis: synchronize MDMaestro's prospecting and client-specific CRM workflows with the client's existing POS/booking system where a supported, authorized integration exists. Do not replace a working POS in the initial offer. First map which records can be connected, who owns them, and which booking/attendance/payment events the integration can reliably report.

### Client booking layer: Cal.com

Use the MDMaestro funnel as the dogfood example for a reusable client setup: qualified lead capture → client CRM → Cal.com booking → client follow-up. Candidate Cal.com capabilities to include in the client offer, based on the free-plan onboarding shown to Nate, are:

- calendar connections and multiple booking links;
- booking workflows and app integrations;
- Stripe payments where the client wants to collect deposits or prepayments;
- HTML/React embeds so booking can sit inside the client's landing page;
- Cal Video for remote consultations;
- Cal.ai phone agent as an optional later add-on, after we validate consent, cost, and call handling.

Treat these as available building blocks, not guaranteed deliverables in every $500 pilot. Confirm the client's Cal.com plan, calendar setup, payment account, and preferred booking flow before promising an integration. Keep client accounts and calendars client-owned. For the MDMaestro funnel, connect Nate's own Cal.com account and calendar; add the booking link or embed after the account and event are ready.

## Privacy, security, and analytics

- Keep patient/consumer health details out of the assessment and MDMaestro's own CRM.
- Store the Pipedrive API credential in a server environment variable; never commit it or expose it in browser code.
- Add a required, unchecked consent checkbox: “I agree that MDMaestro may use these details to respond to this assessment and contact me about the pilot.” Link the current privacy notice beside it. Store the exact consent copy/version and timestamp with the lead. Do not claim consent to unrelated marketing.
- Retain unconverted assessment leads for up to 12 months, then review and delete unless there is an active business relationship or another documented need. Provide a process to find and delete an individual's record on request. Review this retention rule against the published privacy notice before live launch.
- Do not send names, email addresses, phone numbers, or assessment text to PostHog.
- PostHog event instrumentation is a separate configuration step after the user selects the project for MDMaestro.ai. If enabled, fire `assessment_started` when the first question is shown; fire `assessment_submitted` only after Pipedrive lead creation succeeds; count `call_booked` only from the booking provider's confirmed return/webhook, not a CTA click; treat `pilot_won` as an internal CRM outcome and do not infer it from a website action. Only non-identifying campaign/source values may accompany analytics events.
- Do not publish a private Pipedrive dashboard in the public app. Pipedrive remains the authenticated internal CRM surface.

## Integrations and configuration

Required configuration before live submissions work:

- a Pipedrive workspace for MDMaestro and a server-only API token;
- custom fields and the pipeline stages above, with Won/Lost handled as Deal statuses;
- a server environment variable for the token;
- the chosen PostHog project and its site configuration if analytics is enabled;
- a confirmed call-booking URL.

The local site preview can show the public funnel before these external settings are connected. The implementation must make missing Pipedrive configuration fail visibly and safely rather than silently discarding form submissions.

## Out of scope for this release

- weekly automated scraping or consumer lead-list building;
- AI outbound calls or automated patient/customer follow-up;
- a custom CRM or private CRM dashboard;
- medical/beauty clinic expansion;
- accepting payment or purchasing Pipedrive subscriptions;
- DNS changes, production deployment, or publishing.

## Acceptance criteria

- The homepage clearly identifies MDMaestro's spa audience, result, and $500 pilot.
- The assessment works on mobile and desktop, asks only business/process questions, and collects explicit callback permission.
- With valid Pipedrive configuration, a submission creates an internal lead with its answers, source, consent, and next action.
- Without Pipedrive configuration or when the API errors, the site shows a clear error and does not claim that the lead was saved.
- The success state directs the visitor to book a call, while distinguishing a submitted lead from a booked call or won pilot.
- Existing uncommitted edits in `app/page.tsx` and `tests/rendered-html.test.mjs` are preserved.
- Review through a local browser preview; do not publish the site in this release.

## Top priority: treatment-specific creative library — 2026-11-27

This is the next major workstream before scaling outreach. The goal is a reusable library of thousands of treatment-specific ad concepts and assets for men's health and women's beauty clinics, grounded in what real clinics actually offer. Begin with research, not mass generation:

1. Review the top 50 men's health clinics in the target market (Thailand/Bangkok first unless the market is deliberately broadened) and catalog their public service offerings, offer framing, and visible booking/contact paths. Record source URLs and the date checked; treat the sample as directional, not a complete market census.
2. Build a service taxonomy and prioritize the most common/high-intent services. Later extend the same research process to women's beauty clinics.
3. For each priority service, create an angle/offer matrix and a growing creative library with distinct brand styles: premium/editorial and direct-response/fictional animation. Match creative style to the clinic's brand and actual approved offer; test whether the more provocative/AI-styled work performs instead of assuming it will.
4. Use real clinic-approved pricing, availability, and service facts. Fictional characters/illustrations can dramatize a concern, but must not shame people, impersonate patients, fabricate testimonials or results, imply guaranteed outcomes, or create false urgency. Keep medical/beauty advertising approval and claim checks in the asset workflow before publication.
5. Make DistroEngine the intended production and publishing path so the library connects to the existing project. If DistroEngine's build timeline blocks useful assets or outreach, evaluate Fastlane.ai (https://www.fastlane.ai/) as a substitute for the relevant workflow; compare actual capabilities, rights, costs, and platform support before choosing.

The creative library is a top priority for beginning systematic outreach, but do not let “thousands” become a reason to wait for a perfect catalog. Produce a small, well-researched first batch for the most common services, get clinic feedback, and expand the library from evidence.

## Current client-product direction — 2026-12-01

This section records the current MVP direction and supersedes earlier assumptions that every client must use Pipedrive, that LINE handoff is the primary booking step, or that staff confirmation is the default booking flow.

- **Core paid outcome:** connect the clinic's inquiry flow, scheduling, customer-record system, and chosen messaging channel so prospects can book with fewer handoffs.
- **Booking:** use Cal.com as the scheduling interface when onboarding confirms its availability is reliable against the clinic's authoritative calendar/POS. Prefer an immediately confirmed appointment and automated reminders when that sync is dependable. If it is not, use the clinic's existing booking flow or require staff confirmation; never show an unverified slot as confirmed. The clinic calendar/POS remains authoritative for appointments and payments.
- **Customer path:** campaign or social content → landing page and optional free FAQ assistant → lead, consent, and opaque referral ID → Cal.com booking → sync booking and source to the clinic's existing CRM or spreadsheet → optional handoff to the clinic-owned LINE Official Account or WhatsApp. Do not make a messaging handoff a required step before a customer can book.
- **Messaging ownership:** the clinic owns its LINE or WhatsApp account. Use a referral code to preserve campaign attribution when the customer opens a messaging app. Record a handoff click as a click; record a conversation start only when a reliable inbound event or authorized status confirms it. Do not create an MDMaestro-owned proxy LINE account for the initial MVP.
- **CRM:** first use the clinic's existing paid CRM or spreadsheet. Do not require a CRM migration for the pilot. A future lead-generation content system may justify creating a separate CRM instance per client to make campaign and lead tracking simpler. Pipedrive is the preferred fallback when a clinic has no CRM or spreadsheet process; Nate's current budget assumption is to cover the initial subscription, estimated at $39/month, and confirm current price, seat requirements, and subsidy duration before making an offer.
- **Free entry point:** offer a limited FAQ assistant as the relationship opener. Use owner-approved service descriptions, price ranges, hours, policies, and booking instructions; hand uncertain or medical questions to staff. The assistant can live in the clinic's own channel when that integration is configured and approved.
- **Pilot measures:** track lead-to-booking conversion and booking-to-attendance rate separately, plus messaging handoff and CRM sync state. Keep appointment/payment outcomes sourced from the clinic calendar/POS and label any manual report clearly. If later pricing uses a per-conversion commission, define evidence and reconciliation rules before that offer launches.

The currently approved `2026-11-26-mdmaestro-attribution-booking.md` implementation plan predates this decision and must be re-scoped before implementation. It is not the current build instruction.
