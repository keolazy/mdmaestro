import { env } from "cloudflare:workers";
import { syncCalBooking, type CalBookingUpdate } from "../../pipedrive";

export const runtime = "edge";

type CalPayload = {
  triggerEvent?: unknown;
  createdAt?: unknown;
  payload?: {
    uid?: unknown;
    title?: unknown;
    startTime?: unknown;
    endTime?: unknown;
    status?: unknown;
    attendees?: Array<{ name?: unknown; email?: unknown; timeZone?: unknown }>;
    metadata?: Record<string, unknown>;
  };
};

const text = (value: unknown, max = 300) => typeof value === "string" ? value.slice(0, max) : "";

async function isValidSignature(rawBody: string, signature: string, secret: string): Promise<boolean> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const expected = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (signature.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < expected.length; index += 1) mismatch |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  return mismatch === 0;
}

export async function POST(request: Request) {
  const secret = env.CAL_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "Webhook is not configured." }, { status: 503 });

  const rawBody = await request.text();
  if (rawBody.length > 32_768) return Response.json({ error: "Request too large." }, { status: 413 });
  const signature = request.headers.get("x-cal-signature-256")?.trim().toLowerCase() ?? "";
  if (!signature || !(await isValidSignature(rawBody, signature, secret))) {
    return Response.json({ error: "Invalid signature." }, { status: 401 });
  }

  let body: CalPayload;
  try {
    body = JSON.parse(rawBody) as CalPayload;
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const triggerEvent = text(body.triggerEvent, 80);
  if (!["BOOKING_CREATED", "BOOKING_RESCHEDULED", "BOOKING_CANCELLED"].includes(triggerEvent)) {
    return Response.json({ ok: true, ignored: true });
  }
  const payload = body.payload;
  const submissionId = text(payload?.metadata?.submissionId, 36);
  const attendee = payload?.attendees?.[0];
  const booking: CalBookingUpdate = {
    uid: text(payload?.uid, 160),
    title: text(payload?.title),
    startTime: text(payload?.startTime, 80),
    endTime: text(payload?.endTime, 80),
    status: text(payload?.status, 80),
    attendeeName: text(attendee?.name, 120),
    attendeeEmail: text(attendee?.email, 254),
    attendeeTimeZone: text(attendee?.timeZone, 100),
  };
  const createdAt = text(body.createdAt, 80);
  if (!submissionId || !booking.uid || !booking.startTime || !booking.endTime || !createdAt) {
    return Response.json({ error: "Booking is missing required fields." }, { status: 400 });
  }

  try {
    await syncCalBooking(submissionId, triggerEvent, createdAt, booking);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Cal webhook sync failed", {
      triggerEvent,
      kind: error instanceof Error && "kind" in error ? error.kind : "unknown",
    });
    return Response.json({ error: "Booking could not be synced yet." }, { status: 503, headers: { "Retry-After": "60" } });
  }
}
