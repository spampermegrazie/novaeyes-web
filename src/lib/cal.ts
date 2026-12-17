import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { BookingField, CalEvent } from "./booking";

export type { BookingField, CalEvent };

// Our own booking calendar runs on the Cal.com API v2. Cal keeps the availability, the Google Meet
// link, the invites and the reminders; the website only draws the calendar and sends the booking.
// Which event: CAL_LINK (username/event-slug), falling back to the link the old embed used.
const LINK = process.env.CAL_LINK || process.env.NEXT_PUBLIC_CAL_LINK || "novaeyes/novaeyes-intro-call";
const [USERNAME, EVENT_SLUG] = LINK.split("/");
const API = (process.env.CAL_API_URL || "https://api.cal.com").replace(/\/$/, "");

// Each Cal v2 endpoint is pinned to the version its docs name; other values fall back to old behaviour.
const V_EVENT_TYPES = "2024-06-14";
const V_SLOTS = "2024-09-04";
const V_BOOKINGS = "2026-02-25";

// Cal's labels are written for Cal's own page. These read better in ours; unknown slugs keep Cal's label.
const LABELS: Record<string, { label: string; placeholder?: string }> = {
  link: { label: "Your website or main social account", placeholder: "instagram.com/yourbrand" },
  brief: { label: "What do you want clipped?", placeholder: "A podcast, a song, fight footage, a launch. Not sure yet? Tell us what you sell and who you want to reach." },
  budget: { label: "Distribution budget" },
  notes: { label: "Anything else we should know?" },
};

const TYPE_MAP: Record<string, BookingField["type"]> = {
  text: "text",
  textarea: "textarea",
  select: "select",
  radio: "radio",
  number: "number",
  url: "url",
  phone: "phone",
  boolean: "checkbox",
  checkbox: "checkbox",
};

// Default Cal fields we never show: name and email are part of our form, the rest Cal fills itself.
const SKIP = new Set(["name", "email", "guests", "location", "rescheduleReason", "attendeePhoneNumber"]);

const LOCATIONS: Record<string, string> = {
  "google-meet": "Google Meet",
  zoom: "Zoom",
  "cal-video": "Cal Video",
  "daily-video": "Cal Video",
  "office365-video": "Microsoft Teams",
  "msteams": "Microsoft Teams",
};

type RawField = {
  slug?: string;
  type?: string;
  label?: string | null;
  placeholder?: string | null;
  required?: boolean;
  hidden?: boolean | null;
  options?: (string | { label?: string; value?: string })[] | null;
};

function toField(f: RawField): BookingField | null {
  if (!f.slug || SKIP.has(f.slug) || f.hidden) return null;
  const type = TYPE_MAP[f.type ?? ""] ?? (f.required ? "text" : null);
  if (!type) return null;
  const nice = LABELS[f.slug];
  const options = (f.options ?? []).map((o) => (typeof o === "string" ? o : o.value || o.label || "")).filter(Boolean);
  return {
    slug: f.slug,
    type,
    label: nice?.label || f.label || f.slug,
    placeholder: nice?.placeholder || f.placeholder || undefined,
    required: Boolean(f.required),
    options: options.length ? options : undefined,
  };
}

async function cal<T>(path: string, version: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; body: T }> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "cal-api-version": version, "Content-Type": "application/json", ...(init.headers || {}) },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const body = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, body };
}

/** The event's length, location and booking questions. Cached for a few minutes. */
export async function getCalEvent(): Promise<CalEvent | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cal-event");
  try {
    const q = new URLSearchParams({ username: USERNAME, eventSlug: EVENT_SLUG });
    const { ok, body } = await cal<{ data?: unknown }>(`/v2/event-types?${q}`, V_EVENT_TYPES);
    const list = Array.isArray(body.data) ? body.data : body.data ? [body.data] : [];
    const e = list[0] as
      | {
          id: number;
          title: string;
          lengthInMinutes: number;
          requiresBookerEmailVerification?: boolean;
          locations?: { type?: string; integration?: string }[];
          bookingFields?: RawField[];
        }
      | undefined;
    if (!ok || !e) return null;
    const loc = e.locations?.[0];
    return {
      id: e.id,
      title: e.title,
      length: e.lengthInMinutes,
      location: (loc?.integration && LOCATIONS[loc.integration]) || "Video call",
      verifyEmail: Boolean(e.requiresBookerEmailVerification),
      fields: (e.bookingFields ?? []).map(toField).filter((f): f is BookingField => f !== null),
    };
  } catch (err) {
    console.error("[cal] event", err);
    return null;
  }
}

/** Open start times between two dates (inclusive), keyed by day in the visitor's time zone. */
export async function getCalSlots(start: string, end: string, timeZone: string): Promise<Record<string, string[]> | null> {
  const q = new URLSearchParams({ username: USERNAME, eventTypeSlug: EVENT_SLUG, start, end, timeZone });
  const { ok, body } = await cal<{ data?: Record<string, ({ start: string } | string)[]> }>(`/v2/slots?${q}`, V_SLOTS);
  if (!ok || !body.data) return null;
  const out: Record<string, string[]> = {};
  for (const [day, slots] of Object.entries(body.data)) {
    out[day] = slots.map((s) => (typeof s === "string" ? s : s.start)).filter(Boolean);
  }
  return out;
}

/** Emails the visitor a one-time code. Only used when the event asks Cal to verify the booker's email. */
export async function sendCalCode(email: string, eventTypeId: number) {
  const { ok, body } = await cal<{ data?: { sent?: boolean } }>(`/v2/bookings/verification/email/send-code`, V_BOOKINGS, {
    method: "POST",
    body: JSON.stringify({ email, username: USERNAME, eventTypeId, language: "en", isVerifyingEmail: true }),
  });
  return ok && body.data?.sent !== false;
}

export type CalBookingInput = {
  start: string;
  name: string;
  email: string;
  timeZone: string;
  responses: Record<string, string | boolean>;
  metadata: Record<string, string>;
  code?: string;
};

export type CalBookingResult =
  | { ok: true; uid: string; start: string; end: string; location: string | null }
  | { ok: false; status: number; reason: "taken" | "code" | "other"; message: string }
  // Cal rejected one answer against its own rules (for example a minimum length set in Cal): {slug}rule.
  | { ok: false; status: number; reason: "field"; field: string; rule: string; message: string };

export async function createCalBooking(input: CalBookingInput): Promise<CalBookingResult> {
  const payload: Record<string, unknown> = {
    start: input.start,
    username: USERNAME,
    eventTypeSlug: EVENT_SLUG,
    attendee: { name: input.name, email: input.email, timeZone: input.timeZone, language: "en" },
    bookingFieldsResponses: input.responses,
    metadata: input.metadata,
  };
  if (input.code) payload.emailVerificationCode = input.code;
  const { ok, status, body } = await cal<{
    status?: string;
    data?: { uid?: string; start?: string; end?: string; location?: string | null; meetingUrl?: string | null };
    error?: { message?: string; code?: string } | string;
    message?: string;
  }>(`/v2/bookings`, V_BOOKINGS, { method: "POST", body: JSON.stringify(payload) });

  if (ok && body.data?.uid) {
    return {
      ok: true,
      uid: body.data.uid,
      start: body.data.start ?? input.start,
      end: body.data.end ?? input.start,
      location: body.data.location ?? body.data.meetingUrl ?? null,
    };
  }
  const raw = typeof body.error === "string" ? body.error : body.error?.message || body.error?.code || body.message || "";
  console.error("[cal] booking failed", status, raw);
  const bad = raw.match(/\{([\w-]+)\}([a-z_]+)/);
  if (bad) return { ok: false, status, reason: "field", field: bad[1], rule: bad[2], message: raw };
  const lower = raw.toLowerCase();
  const reason = /verif|code/.test(lower) ? "code" : /available|taken|conflict|booked|no_available|slot/.test(lower) ? "taken" : "other";
  return { ok: false, status, reason, message: raw };
}

export const calLink = `https://cal.com/${USERNAME}/${EVENT_SLUG}`;
