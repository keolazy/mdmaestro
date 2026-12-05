import { env } from "cloudflare:workers";
import { checkRateLimit } from "@vercel/firewall";
import { submitAssessment, PipedriveError, type Assessment } from "../../pipedrive";

const maxBodyBytes = 16_384;
const leadSourceOptions = new Set(["Google Search or Maps", "Instagram", "TikTok", "Facebook", "LINE", "WhatsApp", "Paid ads", "Returning customers", "Referrals", "Walk-ins", "Other"]);
const gapOptions = new Set(["Follow-up is slow or inconsistent", "Some inquiries get missed", "Customers do not complete bookings", "Customers book but do not show up", "We are not sure what is working", "Other"]);
const leadTrackingOptions = new Set(["CRM", "Spreadsheet", "POS system", "Booking/calendar app", "LINE or WhatsApp chats", "No consistent lead tracking", "Other"]);
const bookingChannels = new Set(["LINE", "WhatsApp", "Neither"]);
const contactMethods = new Set(["WhatsApp", "LINE", "Email"]);
const contactTimes = new Set(["No preference", "Morning", "Afternoon", "Evening"]);
const inquiryRanges = new Set(["", "0–20", "21–50", "51–100", "101–250", "More than 250", "Not sure"]);
const utmKeys = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]);
const payloadKeys = new Set(["submissionId", "spaName", "spaWebsite", "area", "leadSources", "otherLeadSource", "gaps", "leadTrackingMethods", "crmName", "spreadsheetName", "posName", "bookingSystemName", "otherLeadTrackingMethod", "bookingChannels", "inquiryRange", "firstVisitRevenue", "contactName", "email", "phone", "lineContact", "contactMethod", "contactTime", "consent", "utm", "website"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+\d().\s-]+$/;

class InvalidSubmission extends Error {}
class BodyTooLarge extends Error {}
async function readBoundedBody(request: Request): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBodyBytes) {
        try { await reader.cancel(); } catch { /* the oversized body is already rejected */ }
        throw new BodyTooLarge();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
function string(value: unknown, max: number, required = false): string {
  if (typeof value !== "string" || value.length > max || (required && value.trim().length === 0)) throw new InvalidSubmission();
  return value.trim();
}
function enumValue<T extends string>(value: unknown, allowed: Set<T>): T {
  if (typeof value !== "string" || !allowed.has(value as T)) throw new InvalidSubmission();
  return value as T;
}
function parseSubmission(value: unknown): Assessment {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new InvalidSubmission();
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => !payloadKeys.has(key))) throw new InvalidSubmission();
  if (typeof body.website !== "string" || body.website.length > 0) throw new InvalidSubmission();
  if (typeof body.consent !== "boolean" || body.consent !== true) throw new InvalidSubmission();
  const submissionId = string(body.submissionId, 36, true);
  if (!uuidPattern.test(submissionId)) throw new InvalidSubmission();
  if (!Array.isArray(body.leadSources) || body.leadSources.length < 1 || body.leadSources.length > leadSourceOptions.size || body.leadSources.some((source) => typeof source !== "string" || !leadSourceOptions.has(source)) || new Set(body.leadSources).size !== body.leadSources.length) throw new InvalidSubmission();
  const spaName = string(body.spaName, 120, true);
  let spaWebsite = string(body.spaWebsite, 255);
  if (spaWebsite) {
    const candidate = /^https?:\/\//i.test(spaWebsite) ? spaWebsite : `https://${spaWebsite}`;
    try {
      const parsed = new URL(candidate);
      if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) throw new InvalidSubmission();
      spaWebsite = parsed.toString();
    } catch {
      throw new InvalidSubmission();
    }
  }
  const area = string(body.area, 120, true);
  const otherLeadSource = string(body.otherLeadSource, 120);
  if (body.leadSources.includes("Other") !== Boolean(otherLeadSource)) throw new InvalidSubmission();
  if (!Array.isArray(body.gaps) || body.gaps.length < 1 || body.gaps.length > gapOptions.size || body.gaps.some((gap) => typeof gap !== "string" || !gapOptions.has(gap)) || new Set(body.gaps).size !== body.gaps.length) throw new InvalidSubmission();
  const gaps = body.gaps as string[];
  if (!Array.isArray(body.leadTrackingMethods) || body.leadTrackingMethods.length < 1 || body.leadTrackingMethods.length > leadTrackingOptions.size || body.leadTrackingMethods.some((method) => typeof method !== "string" || !leadTrackingOptions.has(method)) || new Set(body.leadTrackingMethods).size !== body.leadTrackingMethods.length) throw new InvalidSubmission();
  const leadTrackingMethods = body.leadTrackingMethods as string[];
  if (leadTrackingMethods.includes("No consistent lead tracking") && leadTrackingMethods.some((method) => ["CRM", "Spreadsheet", "POS system", "Other"].includes(method))) throw new InvalidSubmission();
  const crmName = string(body.crmName, 120);
  const spreadsheetName = string(body.spreadsheetName, 120);
  const posName = string(body.posName, 120);
  const bookingSystemName = string(body.bookingSystemName, 120);
  if (leadTrackingMethods.includes("CRM") !== Boolean(crmName)) throw new InvalidSubmission();
  if (leadTrackingMethods.includes("Spreadsheet") !== Boolean(spreadsheetName)) throw new InvalidSubmission();
  if (leadTrackingMethods.includes("POS system") !== Boolean(posName)) throw new InvalidSubmission();
  if (leadTrackingMethods.includes("Booking/calendar app") !== Boolean(bookingSystemName)) throw new InvalidSubmission();
  const otherLeadTrackingMethod = string(body.otherLeadTrackingMethod, 120);
  if (leadTrackingMethods.includes("Other") !== Boolean(otherLeadTrackingMethod)) throw new InvalidSubmission();
  if (!Array.isArray(body.bookingChannels) || body.bookingChannels.length < 1 || body.bookingChannels.length > bookingChannels.size || body.bookingChannels.some((channel) => typeof channel !== "string" || !bookingChannels.has(channel)) || new Set(body.bookingChannels).size !== body.bookingChannels.length) throw new InvalidSubmission();
  if (body.bookingChannels.includes("Neither") && body.bookingChannels.length > 1) throw new InvalidSubmission();
  const inquiryRange = enumValue(body.inquiryRange, inquiryRanges);
  const firstVisitRevenue = string(body.firstVisitRevenue, 100);
  if (firstVisitRevenue && !/^\d+(?:\.\d{1,2})?$/.test(firstVisitRevenue)) throw new InvalidSubmission();
  const contactName = string(body.contactName, 120, true);
  const contactMethod = enumValue(body.contactMethod, contactMethods);
  const email = string(body.email, 254).toLowerCase();
  const phone = string(body.phone, 40);
  const lineContact = string(body.lineContact, 120);
  const contactTime = enumValue(body.contactTime, contactTimes);
  if (contactMethod === "Email" && (!emailPattern.test(email) || email.length > 254 || phone || lineContact)) throw new InvalidSubmission();
  if (contactMethod === "WhatsApp" && (!/^\+[1-9]\d{6,14}$/.test(phone) || email || lineContact)) throw new InvalidSubmission();
  if (contactMethod === "LINE" && (!lineContact || email || phone)) throw new InvalidSubmission();
  const rawUtm = body.utm;
  if (!rawUtm || typeof rawUtm !== "object" || Array.isArray(rawUtm)) throw new InvalidSubmission();
  const utm: Record<string, string> = {};
  for (const [key, raw] of Object.entries(rawUtm)) {
    if (!utmKeys.has(key) || typeof raw !== "string" || raw.length > 200 || /[\u0000-\u001f\u007f]/.test(raw)) throw new InvalidSubmission();
    if (raw.trim()) utm[key] = raw.trim();
  }
  return {
    submissionId, spaName, spaWebsite, area, leadSources: body.leadSources as string[], otherLeadSource,
    gaps, leadTrackingMethods, crmName, spreadsheetName, posName, bookingSystemName, otherLeadTrackingMethod,
    bookingChannels: body.bookingChannels as string[], inquiryRange, firstVisitRevenue,
    contactName, email, phone, lineContact, contactMethod, contactTime, utm,
  };
}

function json(body: object, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const limiter = env?.LEAD_ASSESSMENT_LIMITER;
  const rateLimitKey = request.headers.get("cf-connecting-ip") || "local-development";
  if (limiter && typeof limiter.limit === "function") {
    try {
      const decision = await limiter.limit({ key: rateLimitKey });
      if (!decision || typeof decision.success !== "boolean") {
        return json({ error: "Assessment submissions are temporarily unavailable. Please try again later." }, 503);
      }
      if (!decision.success) {
        return Response.json(
          { error: "Too many submissions were received. Please wait a minute and try again." },
          { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
        );
      }
    } catch {
      return json({ error: "Assessment submissions are temporarily unavailable. Please try again later." }, 503);
    }
  } else if (process.env.VERCEL === "1") {
    try {
      const decision = await checkRateLimit("lead-assessment", { request, timeout: 1_500 });
      if (decision.rateLimited) {
        return Response.json(
          { error: "Too many submissions were received. Please wait a minute and try again." },
          { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
        );
      }
    } catch {
      return json({ error: "Assessment submissions are temporarily unavailable. Please try again later." }, 503);
    }
  } else {
    return json({ error: "Assessment submissions are temporarily unavailable. Please try again later." }, 503);
  }
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin || request.headers.get("Sec-Fetch-Site") === "cross-site") {
    return json({ error: "This submission could not be accepted. Open the assessment page and try again." }, 403);
  }
  const length = Number(request.headers.get("Content-Length") ?? 0);
  if (length > maxBodyBytes) return json({ error: "The assessment is too large. Please review your answers and try again." }, 413);
  let body: unknown;
  try {
    const raw = await readBoundedBody(request);
    body = JSON.parse(raw);
  } catch (error) {
    if (error instanceof BodyTooLarge) return json({ error: "The assessment is too large. Please review your answers and try again." }, 413);
    return json({ error: "The assessment could not be read. Please review your answers and try again." }, 400);
  }
  let submission: Assessment;
  try {
    submission = parseSubmission(body);
  } catch {
    return json({ error: "Some assessment details are missing or invalid. Please review your answers and try again." }, 400);
  }
  try {
    await submitAssessment(submission);
    return json({ ok: true }, 200);
  } catch (error) {
    if (error instanceof PipedriveError && error.kind === "config") {
      return json({ error: "Assessment submissions are not configured yet. Please contact us another way." }, 503);
    }
    if (error instanceof PipedriveError && error.kind === "retryable") {
      return json({ error: "We could not save your assessment just now. Your answers are still on this page; please try again." }, 503);
    }
    return json({ error: "We could not save this assessment. Please check your details or contact us another way." }, 400);
  }
}
