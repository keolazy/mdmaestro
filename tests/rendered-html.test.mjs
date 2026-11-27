import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders KeolGen offer-first landing page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>KeolGen \| Pipeline from Better Lists<\/title>/i);
  assert.match(html, /Growth systems for proven B2B offers/);
  assert.doesNotMatch(html, /Outbound for B2B SaaS teams/);
  assert.doesNotMatch(html, /Outbound for proven B2B offers/);
  assert.match(html, /Pipeline from better lists\./);
  assert.match(html, /We build lead generation systems/);
  assert.doesNotMatch(html, /ready-to-handoff/);
  assert.doesNotMatch(html, /We build go-to-market systems/);
  assert.doesNotMatch(html, /We build targeted outbound campaigns/);
  assert.match(html, /Led Enterprise outbound motions tied to \$10M\+ in business development/);
  assert.doesNotMatch(html, /sourced software pipeline/);
  assert.match(html, /Free growth audit/);
  assert.doesNotMatch(html, /Schedule 1 on 1/);
  assert.doesNotMatch(html, /Schedule 1on1/);
  assert.match(
    html,
    /https:\/\/calendly\.com\/nate-3z5f\/lead-generation-discovery-call/,
  );
  assert.doesNotMatch(html, /https:\/\/calendly\.com\/natekeol\/discovery-call/);
  assert.doesNotMatch(html, /See if outbound makes sense/);
  assert.doesNotMatch(html, /Talk through growth fit/);
  assert.doesNotMatch(html, /See if lead gen makes sense/);
  assert.doesNotMatch(html, /See if cold email makes sense/);
  assert.doesNotMatch(html, /See if outbound can work/);
  assert.match(html, /href="#system"/);
  assert.match(html, />System<\/a>/);
  assert.doesNotMatch(html, />Process<\/a>/);
  assert.match(html, /See the system/);
  assert.doesNotMatch(html, /See how it works/);
  assert.match(html, /Cold-email system/);
  assert.match(html, /Built end to end/);
  assert.doesNotMatch(html, /Focused outbound motion/);
  assert.match(html, /Launch-ready LeadGen Engine in 21 days\./);
  assert.match(html, /A fully built cold-email system, ready to hand off:/);
  assert.doesNotMatch(html, /Full cold-email infrastructure setup:/);
  assert.doesNotMatch(html, /Full go-to-market infrastructure setup:/);
  assert.match(html, /class="offer-deliverables"/);
  assert.doesNotMatch(html, /class="offer-steps"/);
  assert.doesNotMatch(html, /Domain and inbox setup/);
  assert.match(html, /ICP-fit lead list and segmentation/);
  assert.match(html, /Inboxes built for 1,000 prospects contacted daily/);
  assert.doesNotMatch(html, /250-500 enriched prospects/);
  assert.doesNotMatch(html, /depending on TAM size and ICP tightness/);
  assert.match(html, /3 buyer-segment angles with launch-ready copy/);
  assert.doesNotMatch(html, /First round of improvements after replies come in/);
  assert.match(html, /We work until 4 qualified leads acquired/);
  assert.doesNotMatch(html, /We work until your first 4 qualified leads come in/);
  assert.match(html, /ICP-fit buyers who reply with interest/);
  assert.doesNotMatch(html, /If the assets are not ready to launch/);
  assert.doesNotMatch(html, /first-cycle iteration/);
  assert.doesNotMatch(html, /14 days/);
  assert.match(html, /We keep the list moving/);
  assert.match(html, /Real campaign results/);
  assert.match(html, /Better targeting creates better conversations\./);
  assert.doesNotMatch(html, /The point is not more email\. It is more buyer interest\./);
  assert.doesNotMatch(html, /Proof that outbound can earn real buyer interest/);
  assert.doesNotMatch(html, /Pipeline and deal creation from outbound motions/);
  assert.doesNotMatch(html, /Growth-ready teams/);
  assert.doesNotMatch(html, /Service agencies/);
  assert.doesNotMatch(html, /Founder and sales-led teams needing growth in deal pipeline/);
  assert.doesNotMatch(html, /Founder and sales-led teams needing GTM execution/);
  assert.doesNotMatch(html, /Past customer profiles/);
  assert.doesNotMatch(html, /Customer profiles/);
  assert.doesNotMatch(html, /Founder-led sales teams/);
  assert.doesNotMatch(html, /Good fit if/);
  assert.doesNotMatch(html, /Your offer already sells somewhere/);
  assert.doesNotMatch(html, /Your market can be clearly defined/);
  assert.doesNotMatch(html, /What KeolGen does/);
  assert.doesNotMatch(html, /What we do/);
  assert.doesNotMatch(html, /Living lead lists\. Sharper outbound\./);
  assert.doesNotMatch(html, /Build the list<\/h3>/);
  assert.doesNotMatch(html, /Test the angles<\/h3>/);
  assert.doesNotMatch(html, /Sharpen from replies<\/h3>/);
  assert.doesNotMatch(html, /KeolGen will review/);
  assert.doesNotMatch(html, /list audit/i);
  assert.match(html, /Proven offer, but need more pipeline\?/);
  assert.doesNotMatch(html, /Have a proven offer but need more pipeline\?/);
  assert.match(html, /Let&#x27;s see if cold-email makes sense\./);
  assert.doesNotMatch(html, /Let&#x27;s see if outbound makes sense\./);
  assert.doesNotMatch(html, /We&#x27;ll review your market, offer, and current customer flow\./);
  assert.match(html, /Best fit: proven offer, clear buyer, serious pipeline goal\./);
  assert.match(html, /Not a fit: pre-revenue ideas or volume-first blasting\./);
  assert.doesNotMatch(html, /vague markets/);
  assert.doesNotMatch(html, /how you currently bring in customers/);
  assert.doesNotMatch(html, /Map the outbound path to more qualified conversations\./);
  assert.doesNotMatch(html, /current acquisition motion/);
  assert.doesNotMatch(html, /Talk through the growth path for your market\./);
  assert.doesNotMatch(html, /Is your market reachable through outbound\?/);
  assert.doesNotMatch(html, /Ready to stress-test your outbound\?/);
  assert.match(html, /Senior strategy, lean execution\./);
  assert.doesNotMatch(html, /Nate Keolasy/);
});

test("renders anonymized enterprise outbound artifact proof", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /Real campaign results/);
  assert.match(html, /Better targeting creates better conversations\./);
  assert.doesNotMatch(html, /The point is not more email\. It is more buyer interest\./);
  assert.match(html, /Brand reply proof/);
  assert.match(html, /Recognizable brands booked\./);
  assert.match(html, /Email campaigns I created that earned replies &amp; meetings from Dropbox, Crocs, and Forever21/);
  assert.match(html, /Open proof screenshot collage/);
  assert.match(html, /Click to inspect/);
  assert.match(html, /Enterprise sequence performance/);
  assert.match(html, /Sourced pipeline report/);
  assert.doesNotMatch(html, /Sourced pipeline artifact/);
  assert.match(html, /Three different campaign angles tested against the market/);
  assert.match(html, /reply volume as the clearest proof of buyer interest/);
  assert.doesNotMatch(html, /engagement signals that matter before a meeting books/);
  assert.doesNotMatch(html, /Anonymized enterprise growth campaigns/);
  assert.match(html, /53% opens\. 118 replies from one sequence/);
  assert.match(html, /At least \$9\.4M in visible sourced pipeline/);
  assert.match(html, /CRM report from a cold email motion I created, later used by five other reps/);
  assert.match(html, /Screenshots from outbound campaigns that turned tighter targeting/);
  assert.match(html, /tighter targeting and sharper messaging into replies and pipeline/);
  assert.doesNotMatch(html, /Anonymized screenshots/);
  assert.doesNotMatch(html, /Built from campaigns that had to work across real enterprise buying complexity/);
  assert.doesNotMatch(html, /One visible enterprise report/);
  assert.doesNotMatch(html, /six-person team/);
  assert.doesNotMatch(html, /cross-sell opportunities/);
  assert.doesNotMatch(html, /What this shows:/);
  assert.doesNotMatch(html, /Enterprise outbound receipts, anonymized/);
  assert.doesNotMatch(html, /Real campaign artifacts from enterprise SaaS outbound work/);
  assert.match(html, /enterprise-sequences-proof\.jpg/);
  assert.match(html, /enterprise-pipeline-proof\.png/);
  assert.match(html, /proof-brand-replies-collage-v7\.png/);
  assert.match(html, /proof-reply-usc-v7\.png/);
  assert.match(html, /proof-reply-forever21-v7\.png/);
  assert.match(html, /proof-reply-dropbox-v7\.png/);
  assert.match(html, /proof-reply-crocs-v7\.png/);
  assert.match(html, /proof-brand-replies-inspect-v2\.png/);

  await access(new URL("../public/enterprise-sequences-proof.jpg", import.meta.url));
  await access(new URL("../public/enterprise-pipeline-proof.png", import.meta.url));
  await access(new URL("../public/proof-brand-replies-collage-v7.png", import.meta.url));
  await access(new URL("../public/proof-reply-usc-v7.png", import.meta.url));
  await access(new URL("../public/proof-reply-forever21-v7.png", import.meta.url));
  await access(new URL("../public/proof-reply-dropbox-v7.png", import.meta.url));
  await access(new URL("../public/proof-reply-crocs-v7.png", import.meta.url));
  await access(new URL("../public/proof-brand-replies-inspect-v2.png", import.meta.url));
});

test("renders lead-list signal visual", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /GTM signal flow/);
  assert.match(html, /id="system"/);
  assert.match(html, /Raw accounts/);
  assert.match(html, /Waterfall enrichment/);
  assert.match(html, /Sharper messaging/);
  assert.match(html, /data-signal-stage/);
});

test("renders compact operator-led founder strip", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /class="closing-section"/);
  assert.match(html, /class="founder-strip"/);
  assert.match(html, /\/nate-founder\.png/);
  assert.match(html, /alt="Nate, founder of KeolGen"/);
  assert.match(html, /Operator-led outbound/);
  assert.match(html, /Senior strategy, lean execution\./);
  assert.match(html, /7\+ years of copywriting across affiliate marketing, ecommerce, and software\./);
  assert.doesNotMatch(html, /Research and buildout are supported by a small team\./);
  assert.match(html, /Nate leads the outbound strategy, messaging direction, and final review/);
  assert.doesNotMatch(html, /KeolGen is run by Nate\./);
  assert.doesNotMatch(html, /Nate Keolasy/);
  assert.doesNotMatch(html, /not passed to a junior team/);

  await access(new URL("../public/nate-founder.png", import.meta.url));
});

test("includes security contact file for Cloudflare security insights", async () => {
  await access(new URL("../public/.well-known/security.txt", import.meta.url));
});

test("uses the Burnt Orange Editorial color palette", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const signalFlow = await readFile(
    new URL("../app/signal-flow.tsx", import.meta.url),
    "utf8",
  );

  assert.match(css, /--background: #f6efe3;/i);
  assert.match(css, /--foreground: #1d1714;/i);
  assert.match(css, /--accent: #c75b2a;/i);
  assert.match(css, /--accent-soft: #f3c7a6;/i);
  assert.match(css, /--accent-dark: #7c2d12;/i);
  assert.match(css, /--muted: #6e6259;/i);
  assert.doesNotMatch(css, /--acid: #b9ff3d;/i);
  assert.match(signalFlow, /rgba\(199, 91, 42, 0\.72\)/);
  assert.doesNotMatch(signalFlow, /rgba\(196, 106, 50/i);
  assert.doesNotMatch(signalFlow, /rgba\(37, 92, 255/i);
  assert.doesNotMatch(signalFlow, /rgba\(185, 255, 61/i);
});

test("renders the KeolGen editorial wordmark brand", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /class="brand-wordmark"/);
  assert.match(html, /<span>Keol<\/span><em>Gen<\/em>/);
  assert.match(html, /href="\/keolgen-mark\.svg\?v=orange"/);

  await access(new URL("../public/keolgen-mark.svg", import.meta.url));
  await access(new URL("../public/keolgen-logo.svg", import.meta.url));

  const markLogo = await readFile(
    new URL("../public/keolgen-mark.svg", import.meta.url),
    "utf8",
  );
  const fullLogo = await readFile(
    new URL("../public/keolgen-logo.svg", import.meta.url),
    "utf8",
  );
  assert.match(markLogo, /#C75B2A/);
  assert.doesNotMatch(markLogo, /#C46A32/);
  assert.doesNotMatch(markLogo, /#B9FF3D/);
  assert.match(fullLogo, /KeolGen editorial wordmark logo/);
  assert.match(fullLogo, /#C75B2A/);
  assert.doesNotMatch(fullLogo, /#C46A32/);
  assert.doesNotMatch(fullLogo, /#B9FF3D/);
});
