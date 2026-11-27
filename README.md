# MDMaestro

Clinic and spa lead capture, qualification, booking, and follow-up funnel. Built
on [vinext](https://github.com/cloudflare/vinext), with optional Cloudflare D1
and Drizzle support.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

The Vercel deployment uses the Vercel preset. The Cloudflare build path remains
available for the original site.

## MDMaestro Pipedrive Assessment

The temporary HTTP Basic Auth gate uses server-only Vercel variables
`SITE_GATE_USERNAME` and `SITE_GATE_PASSWORD` in Production and Preview. It
protects application pages and API routes, and fails closed if either value is
missing. Vercel serves files under `public/` directly, so do not store private
content there or treat the gate as protection for direct asset URLs. Remove the
gate only when MDMaestro is ready to be public.

The assessment preview runs without Pipedrive credentials. Submitting without
valid configuration returns a safe configuration error and does not save the
assessment. To enable a local integration, create an ignored `.env` file in the
repository root:

```dotenv
PIPEDRIVE_COMPANY_DOMAIN=your-company-slug
PIPEDRIVE_API_TOKEN=your-server-api-token
```

Use only the Pipedrive company slug (the part before `.pipedrive.com`) for
`PIPEDRIVE_COMPANY_DOMAIN`. Keep `PIPEDRIVE_API_TOKEN` server-only: do not use a
`NEXT_PUBLIC_` name, put either value in tracked files, or share the values in
logs or screenshots. `.env*` files are ignored by Git.

The Cloudflare Worker deployment must provide both Pipedrive bindings and a
`LEAD_ASSESSMENT_LIMITER` rate-limit binding before submissions can work. Store
the token as a Worker secret and set the company domain as a server-side Worker
variable. The limiter should allow 5 requests per 60 seconds per key. If the
limiter binding is absent or unavailable, the route returns 503 without calling
Pipedrive.

The existing Vercel project is `mdmaestro` and is linked locally in the
MDMaestro worktree. It uses Nitro's Vercel preset; the Cloudflare build path
remains available for the original site. Before enabling Vercel submissions,
add `PIPEDRIVE_COMPANY_DOMAIN` and `PIPEDRIVE_API_TOKEN` as server-side
Environment Variables for Production and Preview in the Vercel project, and
configure/publish a Vercel Firewall rate-limit rule with SDK ID
`lead-assessment` (5 requests per 60 seconds). The token must stay server-only.
The current Vercel project has no Pipedrive environment variables and no
Firewall configuration, so its form will fail closed until those are set.
`.openai/hosting.json` describes optional D1 and R2 bindings only.

On submission, the server matches a Person by exact email or phone, reuses an
Organization only on an exact business-name match (creating one only when a
business name was provided), then creates a Lead in Pipedrive's Leads Inbox. A
note records the business assessment, UTM values,
consent copy/version, and submission timestamp; an undated task asks a human to
respond. The team manually converts a qualified Lead to a Deal. Won and Lost
are Deal statuses, not pipeline stages. Sequential retries reuse the
submission reference, but simultaneous requests with the same ID can race:
Pipedrive does not provide an atomic unique Lead create for this flow.

The form requests callback consent only, collects no health information, and
offers callback time as an optional structured preference. Assessment data is
not sent to PostHog; PostHog tracking is not configured yet. Review unconverted
leads for deletion after 12 months unless an active relationship or documented
need applies. AI voice calling is outside this pilot.

## Positioning and lead magnet backlog

- Lead with the outcome: help spas get more customer inquiries. Then explain the technical lead-capture and follow-up system as the way MDMaestro does it for them.
- Keep the “Relevant operator experience” module and its corporate SaaS experience; do not delete it. Consider hiding it for the first version and using screenshots of organic UGC content or ads so spa owners can picture how campaigns attract leads.
- Create a free lead magnet that teaches spa owners how to generate leads with a UGC content workflow, or reactivate past customers with a CRM-based email campaign. For reactivation, use only customer data the business is authorized to use and contact people through permitted channels.
- Replace the post-submission “Book a call” link with a hosted Cal.com inline scheduler that reads real availability from Nate’s business calendar and offers the earliest suitable slots, ideally within 24 hours. Avoid self-hosting its repository for the pilot.
- Cal.com setup: connect Nate’s calendar, create the discovery-call event, and set booking availability/limits so the first suitable slots are within the next 24 hours when possible. Configure an immediate booking confirmation and a one-hour-before email reminder; add SMS only for guests who opted in. Set `NEXT_PUBLIC_CALCOM_BOOKING_PATH` in Vercel to the public `username/event-type` path.
- Automate an immediate submission confirmation that names MDMaestro and reflects the spa’s selected follow-up challenges and interests, using only contact channels covered by the person’s permission.
- After a meeting is booked, send an email and, where separately permitted and configured, a text reminder one hour before. Include meeting time and timezone, call link, and reschedule option.

## Included Shape

- edit site code under `app/`
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from
`oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: build the starter and verify its rendered loading skeleton
- `npm run db:generate`: generate Drizzle migrations after schema changes

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
