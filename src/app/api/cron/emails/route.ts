import { connection } from "next/server";
import { getCalEvent } from "@/lib/cal";
import { calSyncConfigured, upcomingCalBookings } from "@/lib/cal-admin";
import { backend } from "@/lib/dashboard/backend";
import { claimOnce, emailConfigured, sendEmail } from "@/lib/email";
import { proofFor, siteUrl } from "@/lib/email-templates";
import { nicheFrom } from "@/lib/niche";
import { MIN, render, sendTime, type WorkflowStep } from "@/lib/workflow";
import { facts } from "@/content/facts";

// The booking workflow: the emails between a call booking and the call, as set in Admin, Emails.
// Called every 10 minutes by a Supabase cron job (pg_cron + pg_net). Safe to call any number of
// times: each email is claimed in the email log before it goes out, so each step reaches each booking
// at most once, and a run within 4 minutes of the last one does nothing.
//
// Cal is the source of truth: only confirmed upcoming calls get emails, so a cancelled call stops
// its sequence and a moved call continues on the new time. A step that is more than 3 hours late
// (the scheduler was down) is dropped rather than sent out of order.

const HORIZON_HOURS = 35 * 24;
const GRACE = 180 * MIN;

export async function GET() {
  await connection();
  if (!emailConfigured()) return Response.json({ ok: false, reason: "email not configured" });
  if (!calSyncConfigured()) return Response.json({ ok: false, reason: "CAL_API_KEY not set" });
  if (!(await claimOnce(`cron:${Math.floor(Date.now() / (4 * MIN))}`))) return Response.json({ ok: true, skipped: true });

  const [event, bookings, steps] = await Promise.all([
    getCalEvent(),
    upcomingCalBookings(HORIZON_HOURS),
    backend<WorkflowStep[]>("api/email-workflow").catch(() => null),
  ]);
  if (!bookings) return Response.json({ ok: false, reason: "Cal not reachable" }, { status: 502 });
  if (!steps) return Response.json({ ok: false, reason: "workflow not reachable" }, { status: 502 });

  const now = Date.now();
  const site = siteUrl();
  let sent = 0;
  for (const b of bookings) {
    if (b.status && b.status !== "accepted") continue;
    const typeId = b.eventType?.id ?? b.eventTypeId;
    if (event && typeId && typeId !== event.id) continue;
    const who = b.attendees?.[0];
    if (!who?.email) continue;

    const callAt = Date.parse(b.start);
    const bookedAt = Date.parse(b.createdAt);
    if (!(callAt > now)) continue;
    const tz = who.timeZone || "Europe/Rome";
    const meet = [b.location, b.meetingUrl].find((x) => typeof x === "string" && /^https?:\/\//.test(x));
    const niche = campaignNiche(b.bookingFieldsResponses);
    const vars: Record<string, string> = {
      first_name: (who.name ?? "").trim().split(/\s+/)[0] || "there",
      name: (who.name ?? "").trim() || "there",
      call_day: fmt(callAt, tz, { weekday: "long", month: "short", day: "numeric" }),
      call_time: `${fmt(callAt, tz, { hour: "numeric", minute: "2-digit" })} your time`,
      meet_link: meet ?? "the Google Meet link in your calendar invite",
      reschedule_link: `https://cal.com/reschedule/${b.uid}`,
      video_link: `${site}/thank-you?start=${encodeURIComponent(new Date(callAt).toISOString())}&tz=${encodeURIComponent(tz)}${niche ? `&for=${niche}` : ""}`,
      book_link: `${site}/book`,
      site_link: site,
      // A campaign like theirs, from the booking question about the campaign type (or what they wrote).
      proof: proofFor(niche),
    };

    for (const s of steps) {
      const at = sendTime(s, bookedAt, callAt);
      if (at === null || now < at || now > at + GRACE) continue;
      if (!(await claimOnce(`wf-${s.id.replace(/-/g, "").slice(0, 24)}:${b.uid}`))) continue;
      const r = await sendEmail({ to: who.email, replyTo: facts.email, subject: render(s.subject, vars), text: render(s.body, vars) });
      if (r.ok) sent++;
    }
  }
  return Response.json({ ok: true, bookings: bookings.length, steps: steps.length, sent });
}

function campaignNiche(answers: Record<string, unknown> | undefined) {
  if (!answers) return null;
  const key = Object.keys(answers).find((k) => /campaign|niche|type/i.test(k));
  return nicheFrom(key ? answers[key] : null) ?? nicheFrom(answers.brief);
}

function fmt(ms: number, timeZone: string, o: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat("en-US", { ...o, timeZone }).format(new Date(ms));
  } catch {
    return new Intl.DateTimeFormat("en-US", { ...o, timeZone: "Europe/Rome" }).format(new Date(ms));
  }
}
