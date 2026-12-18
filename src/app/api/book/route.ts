import { getBlackouts, isBlackedOut } from "@/lib/blackouts";
import { createCalBooking, getCalEvent } from "@/lib/cal";
import { backend } from "@/lib/dashboard/backend";
import { facts } from "@/content/facts";
import { after } from "next/server";
import { cancelEmails, emailConfigured, sendEmail } from "@/lib/email";
import { bookingAlert, notifyAddress } from "@/lib/email-templates";
import { sendFirstSteps } from "@/lib/workflow-send";
import { marketingDecision } from "@/lib/consent";

// Books a call through the Cal.com API, then records it as a lead (stage call_booked) so it shows
// up in /app/admin/leads next to the estimates. Cal sends the invite, the Meet link and reminders.
// If the lead can't be saved the booking still stands: Cal has it, and the error is logged.

type Body = {
  start?: string;
  timeZone?: string;
  name?: string;
  email?: string;
  answers?: Record<string, unknown>;
  code?: string;
  prefill?: { company?: string; estimate?: string };
  attribution?: Record<string, unknown>;
  newsletter?: boolean;
  website?: string; // honeypot
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function validZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });
  if (body.website) return Response.json({ ok: true, uid: "", start: body.start ?? "" });

  const name = clip(body.name, 100);
  const email = clip(body.email, 254).toLowerCase();
  const timeZone = clip(body.timeZone, 64) || "UTC";
  const start = clip(body.start, 40);
  if (!name) return Response.json({ error: "Enter your name.", field: "name" }, { status: 400 });
  if (!EMAIL_RE.test(email)) return Response.json({ error: "Enter a valid email.", field: "email" }, { status: 400 });
  if (!start || Number.isNaN(Date.parse(start)) || Date.parse(start) < Date.now()) {
    return Response.json({ error: "Pick a time in the calendar." }, { status: 400 });
  }
  if (!validZone(timeZone)) return Response.json({ error: "Pick a time zone." }, { status: 400 });

  const [event, blackouts] = await Promise.all([getCalEvent(), getBlackouts()]);
  if (!event) return Response.json({ error: `The calendar is not reachable right now. Email us at ${facts.email}.` }, { status: 502 });
  if (isBlackedOut(start, blackouts)) {
    return Response.json({ error: "We are closed that day. Pick another one.", reason: "taken" }, { status: 409 });
  }

  // Only the questions the Cal event really has, checked the way Cal would check them.
  const answers = body.answers ?? {};
  const responses: Record<string, string | boolean> = {};
  for (const f of event.fields) {
    const raw = answers[f.slug];
    if (f.type === "checkbox") {
      if (raw === true) responses[f.slug] = true;
      else if (f.required) return Response.json({ error: `Confirm: ${f.label}`, field: f.slug }, { status: 400 });
      continue;
    }
    const value = clip(raw, f.type === "textarea" ? 2000 : 300);
    if (!value) {
      if (f.required) return Response.json({ error: `Fill in: ${f.label}`, field: f.slug }, { status: 400 });
      continue;
    }
    if (f.options && !f.options.includes(value)) return Response.json({ error: `Pick an option: ${f.label}`, field: f.slug }, { status: 400 });
    responses[f.slug] = value;
  }

  // Where the visitor came from travels with the booking (Cal metadata: 50 keys, 500 characters each).
  const metadata: Record<string, string> = {};
  const attribution = body.attribution ?? {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "landing_page", "referrer"]) {
    const v = clip(attribution[k], 500);
    if (v) metadata[k] = v;
  }
  const company = clip(body.prefill?.company, 200);
  const estimate = clip(body.prefill?.estimate, 500);
  if (company) metadata.company = company;
  if (estimate) metadata.estimate = estimate;

  const result = await createCalBooking({
    start: new Date(start).toISOString(),
    name,
    email,
    timeZone,
    responses,
    metadata,
    code: clip(body.code, 12) || undefined,
  });

  if (!result.ok) {
    if (result.reason === "taken") {
      return Response.json({ error: "That time was just taken. Pick another one.", reason: "taken" }, { status: 409 });
    }
    if (result.reason === "field") {
      const f = event.fields.find((x) => x.slug === result.field);
      const error = /min_char/.test(result.rule)
        ? "Add a little more detail here, a sentence or two."
        : /max_char/.test(result.rule)
          ? "That answer is too long. Keep it shorter."
          : `Check this answer${f ? `: ${f.label}` : "."}`;
      return Response.json({ error, field: result.field }, { status: 400 });
    }
    if (result.reason === "code") {
      return Response.json({ error: "That code did not work. Use the latest one we emailed you.", reason: "code" }, { status: 400 });
    }
    return Response.json({ error: `We could not book that time. Try another one, or email us at ${facts.email}.` }, { status: 502 });
  }

  let lead: { id?: string; updated?: boolean } = {};
  try {
    const saved = await backend<{ id?: string; updated?: boolean; cancel?: string[] }>("api/leads", {
      method: "POST",
      body: {
        kind: "booking",
        ...marketingDecision(request.headers, body.newsletter),
        email,
        name,
        company: company || clip(responses.link, 200) || name,
        attribution: Object.fromEntries(Object.entries(metadata).filter(([k]) => k !== "company" && k !== "estimate")),
        booking: {
          uid: result.uid,
          start: result.start,
          end: result.end,
          time_zone: timeZone,
          location: result.location ?? undefined,
          answers: responses,
          estimate: estimate || undefined,
        },
      },
    });
    lead = { id: saved?.id, updated: saved?.updated };
    // They booked: the 3-day estimate follow-up must not go out.
    await cancelEmails(saved?.cancel);
  } catch (err) {
    console.error("[book] lead not saved", err);
  }

  // The first emails of the booking sequence (Admin, Emails), timed to the minute. After the response,
  // so the booker is not kept waiting.
  // Plus a heads-up for you (LEADS_NOTIFY_EMAIL), with their answers. Cal's own organizer email
  // goes to the Cal account's address and can't be relied on.
  if (emailConfigured()) {
    const createdAt = new Date().toISOString();
    const cameFrom = metadata.utm_source
      ? [metadata.utm_source, metadata.utm_medium, metadata.utm_campaign].filter(Boolean).join(" / ")
      : metadata.referrer || "Direct";
    const shown = event.fields
      .filter((f) => f.slug !== "name" && f.slug !== "email" && responses[f.slug] !== undefined)
      .map((f) => ({ label: f.label, value: responses[f.slug] === true ? "yes" : String(responses[f.slug]) }));
    after(() =>
      Promise.all([
        sendFirstSteps({ uid: result.uid, start: result.start, createdAt, email, name, timeZone, meetUrl: result.location, answers: responses }).catch((e) =>
          console.error("[book] first emails", e),
        ),
        sendEmail({
          to: notifyAddress(),
          replyTo: email,
          ...bookingAlert({
            name,
            email,
            start: result.start,
            timeZone,
            answers: shown,
            cameFrom: metadata.landing_page ? `${cameFrom}, landed on ${metadata.landing_page}` : cameFrom,
            estimate: estimate || undefined,
            hadEstimate: lead.updated,
            meetUrl: result.location,
            leadId: lead.id,
          }),
        }).catch((e) => console.error("[book] alert", e)),
      ]),
    );
  }

  return Response.json({ ok: true, uid: result.uid, start: result.start, end: result.end });
}
