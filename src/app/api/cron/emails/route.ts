import { connection } from "next/server";
import { getCalEvent } from "@/lib/cal";
import { calSyncConfigured, upcomingCalBookings } from "@/lib/cal-admin";
import { claimOnce, emailConfigured } from "@/lib/email";
import { MIN, sendTime } from "@/lib/workflow";
import { activeSteps, sendStep } from "@/lib/workflow-send";

// The booking workflow: the emails between a call booking and the call, as set in Admin, Emails.
// Called every 10 minutes by a Supabase cron job (pg_cron + pg_net). Safe to call any number of
// times: each email is claimed in the email log before it goes out, so each step reaches each booking
// at most once, and a run within 4 minutes of the last one does nothing. The first emails after a
// booking on the site are already sent by the booking route on the exact minute; this run covers the
// rest, and bookings made on Cal's own page.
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

  const [event, bookings, steps] = await Promise.all([getCalEvent(), upcomingCalBookings(HORIZON_HOURS), activeSteps().catch(() => null)]);
  if (!bookings) return Response.json({ ok: false, reason: "Cal not reachable" }, { status: 502 });
  if (!steps) return Response.json({ ok: false, reason: "workflow not reachable" }, { status: 502 });

  const now = Date.now();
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
    const facts = {
      uid: b.uid,
      start: b.start,
      createdAt: b.createdAt,
      email: who.email,
      name: who.name,
      timeZone: who.timeZone,
      meetUrl: [b.location, b.meetingUrl].find((x) => typeof x === "string" && /^https?:\/\//.test(x)) ?? null,
      answers: b.bookingFieldsResponses,
    };
    for (const s of steps) {
      const at = sendTime(s, bookedAt, callAt);
      if (at === null || now < at || now > at + GRACE) continue;
      if (await sendStep(s, facts)) sent++;
    }
  }
  return Response.json({ ok: true, bookings: bookings.length, steps: steps.length, sent });
}
