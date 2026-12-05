import { env } from "cloudflare:workers";

export type Assessment = {
  submissionId: string;
  spaName: string;
  spaWebsite: string;
  area: string;
  leadSources: string[];
  otherLeadSource: string;
  gaps: string[];
  leadTrackingMethods: string[];
  crmName: string;
  spreadsheetName: string;
  posName: string;
  bookingSystemName: string;
  otherLeadTrackingMethod: string;
  bookingChannels: string[];
  inquiryRange: string;
  firstVisitRevenue: string;
  contactName: string;
  email: string;
  phone: string;
  lineContact: string;
  contactMethod: string;
  contactTime: string;
  utm: Record<string, string>;
};

export class PipedriveError extends Error {
  constructor(readonly kind: "config" | "retryable" | "rejected") {
    super(kind);
  }
}

const timeoutMs = 8_000;
const consentCopy = "I agree that MDMaestro may use these details to respond to this assessment and contact me about the pilot.";
const consentVersion = "assessment-consent-v1";
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

function configuration() {
  const domain = env.PIPEDRIVE_COMPANY_DOMAIN;
  const token = env.PIPEDRIVE_API_TOKEN;
  if (typeof domain !== "string" || !/^[a-z0-9-]+$/.test(domain) || typeof token !== "string" || token.length === 0) {
    throw new PipedriveError("config");
  }
  return { base: `https://${domain}.pipedrive.com`, token };
}

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const { base, token } = configuration();
  const url = new URL(path, base);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      headers: {
        "x-api-token": token,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) throw new PipedriveError("config");
      if (response.status === 429 || response.status >= 500) throw new PipedriveError("retryable");
      throw new PipedriveError("rejected");
    }
    const data = await response.json() as { success?: boolean } & T;
    if (data.success === false) throw new PipedriveError("rejected");
    return data;
  } catch (error) {
    if (error instanceof PipedriveError) throw error;
    if (controller.signal.aborted || (error instanceof TypeError)) throw new PipedriveError("retryable");
    throw new PipedriveError("retryable");
  } finally {
    clearTimeout(timer);
  }
}

type ApiEntity = { id?: number | string; name?: string; title?: string; email?: string | Array<{ value?: string }>; phone?: string | Array<{ value?: string }>; emails?: Array<{ value?: string }>; phones?: Array<{ value?: string }>; content?: string; subject?: string; note?: string; due_date?: string; due_time?: string; duration?: string; done?: boolean; type?: string };
type ApiResult = { data?: ApiEntity | ApiEntity[] | { items?: ApiEntity[] }; additional_data?: { pagination?: { more_items_in_collection?: boolean; next_start?: number } } };
function items(result: ApiResult): ApiEntity[] {
  if (Array.isArray(result.data)) return result.data;
  if (result.data && "items" in result.data && Array.isArray(result.data.items)) {
    return result.data.items.map((entry) => {
      if (entry && typeof entry === "object" && "item" in entry && entry.item && typeof entry.item === "object") {
        return entry.item as ApiEntity;
      }
      return entry;
    });
  }
  return result.data ? [result.data as ApiEntity] : [];
}
function entity(result: ApiResult): ApiEntity {
  return items(result)[0] ?? {};
}
function idOf(value: ApiEntity): number | string {
  if (value.id === undefined) throw new PipedriveError("rejected");
  return value.id;
}
function values(value: ApiEntity["email"]): string[] {
  if (typeof value === "string") return [value];
  return Array.isArray(value) ? value.map((entry) => entry.value ?? "") : [];
}
async function search(path: string, term: string, fields: string, exactMatch = true): Promise<ApiEntity[]> {
  const query = new URLSearchParams({ term, fields, exact_match: String(exactMatch), limit: "100" });
  const result = await request<ApiResult>(`${path}?${query}`);
  return items(result);
}

async function findPerson(input: Assessment): Promise<number | string> {
  if (input.email) {
    const candidates = await search("/api/v2/persons/search", input.email, "email");
    const match = candidates.find((candidate) => values(candidate.emails ?? candidate.email).some((email) => email.toLowerCase() === input.email.toLowerCase()));
    if (match) return idOf(match);
  }
  if (input.phone) {
    const candidates = await search("/api/v2/persons/search", input.phone, "phone");
    const match = candidates.find((candidate) => values(candidate.phones ?? candidate.phone).some((phone) => phone === input.phone));
    if (match) return idOf(match);
  }
  const created = await request<ApiResult>("/api/v2/persons", "POST", {
    name: input.contactName,
    ...(input.email ? { emails: [{ value: input.email, primary: true, label: "work" }] } : {}),
    ...(input.phone ? { phones: [{ value: input.phone, primary: true, label: "work" }] } : {}),
  });
  return idOf(entity(created));
}

async function findOrganization(name: string): Promise<number | string | undefined> {
  if (!name) return undefined;
  const candidates = await search("/api/v2/organizations/search", name, "name");
  const match = candidates.find((candidate) => candidate.name?.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase());
  if (match) return idOf(match);
  const created = await request<ApiResult>("/api/v2/organizations", "POST", { name });
  return idOf(entity(created));
}

async function findLead(reference: string, title: string): Promise<ApiEntity | undefined> {
  const candidates = await search("/api/v2/leads/search", reference, "title,notes", false);
  const marker = `[ref:${reference}]`;
  const referenced = candidates.filter((candidate) => candidate.title?.includes(marker));
  const exactTitle = referenced.find((candidate) => candidate.title === title);
  if (referenced.length > 0 && !exactTitle) throw new PipedriveError("rejected");
  return exactTitle;
}

function makeNote(input: Assessment): string {
  const lines = [
    `Submission reference: ${input.submissionId}`,
    `Spa: ${input.spaName || "Not provided"}`,
    `Website: ${input.spaWebsite || "Not provided"}`,
    `Bangkok area: ${input.area}`,
    `Main lead sources: ${input.leadSources.join(", ")}${input.otherLeadSource ? ` (Other: ${input.otherLeadSource})` : ""}`,
    `Follow-up challenges: ${input.gaps.join(", ")}`,
    `Lead tracking methods: ${input.leadTrackingMethods.join(", ")}${input.otherLeadTrackingMethod ? ` (Other: ${input.otherLeadTrackingMethod})` : ""}`,
    `CRM: ${input.crmName || "Not used"}`,
    `Spreadsheet: ${input.spreadsheetName || "Not used"}`,
    `POS system: ${input.posName || "Not used"}`,
    `Booking/calendar app: ${input.bookingSystemName || "Not used"}`,
    `Booking channels: ${input.bookingChannels.join(", ")}`,
    `Monthly inquiry range: ${input.inquiryRange || "Not provided"}`,
    `Typical revenue from new customer's first visit (THB): ${input.firstVisitRevenue || "Not provided"}`,
    `Preferred contact method: ${input.contactMethod}`,
    `Contact detail: ${input.contactMethod === "LINE" ? input.lineContact : input.contactMethod === "WhatsApp" ? input.phone : input.email}`,
    `Preferred callback time: ${input.contactTime}`,
    `UTM: ${Object.entries(input.utm).map(([key, value]) => `${key}=${value}`).join("; ") || "None"}`,
    `Consent (${consentVersion}): ${consentCopy}`,
    `Consent timestamp (UTC): ${new Date().toISOString()}`,
  ];
  return `<p>${lines.map(escapeHtml).join("</p><p>")}</p>`;
}

async function ensureNote(leadId: number | string, input: Assessment) {
  const result = await request<ApiResult>(`/api/v1/notes?lead_id=${encodeURIComponent(String(leadId))}&limit=100`);
  const marker = `Submission reference: ${input.submissionId}`;
  if (items(result).some((note) => typeof note.content === "string" && note.content.includes(escapeHtml(marker)))) return;
  await request("/api/v1/notes", "POST", { lead_id: leadId, content: makeNote(input) });
}

async function ensureActivity(leadId: number | string, input: Assessment) {
  const result = await request<ApiResult>(`/api/v2/activities?lead_id=${encodeURIComponent(String(leadId))}&limit=100`);
  const subject = `Respond to spa lead assessment [ref:${input.submissionId}]`;
  if (items(result).some((activity) => activity.subject === subject)) return;
  await request("/api/v2/activities", "POST", {
    subject,
    type: "task",
    lead_id: leadId,
    note: `Preferred contact method: ${input.contactMethod}. Preferred callback time: ${input.contactTime}. Next step: reply about requested assessment and pilot.`,
  });
}

export async function submitAssessment(input: Assessment): Promise<void> {
  const title = `Spa assessment [ref:${input.submissionId}] — ${input.spaName || input.area}`;
  const personId = await findPerson(input);
  const organizationId = await findOrganization(input.spaName);
  let lead = await findLead(input.submissionId, title);
  if (!lead) {
    const result = await request<ApiResult>("/api/v1/leads", "POST", {
      title,
      person_id: personId,
      ...(organizationId === undefined ? {} : { organization_id: organizationId }),
    });
    lead = entity(result);
    if (lead.title !== title || !lead.title.includes(`[ref:${input.submissionId}]`)) throw new PipedriveError("rejected");
  }
  const leadId = idOf(lead);
  await ensureNote(leadId, input);
  await ensureActivity(leadId, input);
}

export type CalBookingUpdate = {
  uid: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeTimeZone: string;
};

export async function syncCalBooking(submissionId: string, triggerEvent: string, createdAt: string, booking: CalBookingUpdate): Promise<void> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)) {
    throw new PipedriveError("rejected");
  }
  const marker = `[ref:${submissionId}]`;
  const candidates = await search("/api/v2/leads/search", submissionId, "title,notes", false);
  const matchingLeads = candidates.filter((candidate) => candidate.title?.includes(marker));
  if (matchingLeads.length !== 1) throw new PipedriveError("retryable");
  const leadId = idOf(matchingLeads[0]);
  const [activityResult, noteResult] = await Promise.all([
    request<ApiResult>(`/api/v2/activities?lead_id=${encodeURIComponent(String(leadId))}&limit=500`),
    request<ApiResult>(`/api/v1/notes?lead_id=${encodeURIComponent(String(leadId))}&limit=100`),
  ]);
  const activitySubject = `Cal.com meeting [ref:${submissionId}]`;
  const meetingActivity = items(activityResult).find((activity) => activity.subject === activitySubject);
  const startsAt = new Date(booking.startTime);
  const endsAt = new Date(booking.endTime);
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) throw new PipedriveError("rejected");
  const timeZone = booking.attendeeTimeZone || "UTC";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(startsAt);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  const dueDate = `${part("year")}-${part("month")}-${part("day")}`;
  const dueTime = `${part("hour")}:${part("minute")}`;
  const durationMinutes = Math.round((endsAt.getTime() - startsAt.getTime()) / 60_000);
  const meetingPayload = {
    subject: activitySubject,
    type: "meeting",
    lead_id: leadId,
    due_date: dueDate,
    due_time: dueTime,
    duration: `${String(Math.floor(durationMinutes / 60)).padStart(2, "0")}:${String(durationMinutes % 60).padStart(2, "0")}`,
    done: triggerEvent === "BOOKING_CANCELLED",
    note: `Cal.com booking UID: ${booking.uid}. Status: ${triggerEvent === "BOOKING_CANCELLED" ? "CANCELLED" : booking.status}. Time zone: ${timeZone}.`,
  };
  if (meetingActivity?.id !== undefined) {
    await request(`/api/v2/activities/${encodeURIComponent(String(meetingActivity.id))}`, "PATCH", meetingPayload);
  } else {
    await request("/api/v2/activities", "POST", meetingPayload);
  }

  const eventMarker = `Cal.com event: ${triggerEvent} / ${booking.uid} / ${createdAt}`;
  if (items(noteResult).some((note) => typeof note.content === "string" && note.content.includes(escapeHtml(eventMarker)))) return;
  const lines = [
    eventMarker,
    `Booking: ${booking.title}`,
    `Status: ${booking.status}`,
    `Starts: ${booking.startTime}`,
    `Ends: ${booking.endTime}`,
    `Attendee: ${booking.attendeeName}`,
    `Attendee email: ${booking.attendeeEmail}`,
    `Attendee time zone: ${booking.attendeeTimeZone}`,
  ];
  await request("/api/v1/notes", "POST", {
    lead_id: leadId,
    content: `<p>${lines.map(escapeHtml).join("</p><p>")}</p>`,
  });
}
