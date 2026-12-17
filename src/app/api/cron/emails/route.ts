import { connection } from "next/server";
import { getCalEvent } from "@/lib/cal";
import { calSyncConfigured, upcomingCalBookings } from "@/lib/cal-admin";
import { claimOnce, emailConfigured, sendEmail } from "@/lib/email";
import { reminderDayBefore, reminderHourBefore } from "@/lib/email-templates";
import { facts } from "@/content/facts";

// Call reminders, sent from our own domain (Cal's free plan can only send its own default reminder).
// Called every 10 minutes by a Supabase cron job (pg_cron + pg_net). Safe to call any number of
// times: every reminder is claimed in the email log before it goes out, so it is sent at most once,
// and a run that comes within 4 minutes of the last one does nothing.
//
// Day-before reminder: when the call is 24 hours away, if it was booked at least 30 hours ahead.
// Hour-before reminder: when the call is 65 to 5 minutes away.
// Cal is the source of truth, so cancelled and rescheduled calls are skipped or follow the new time.

const MIN = 60 * 1000;

export async function GET() {
  await connection();
  if (!emailConfigured()) return Response.json({ ok: false, reason: "email not configured" });
  if (!calSyncConfigured()) return Response.json({ ok: false, reason: "CAL_API_KEY not set" });
  if (!(await claimOnce(`cron:${Math.floor(Date.now() / (4 * MIN))}`))) return Response.json({ ok: true, skipped: true });

  const [event, bookings] = await Promise.all([getCalEvent(), upcomingCalBookings(25)]);
  if (!bookings) return Response.json({ ok: false, reason: "Cal not reachable" }, { status: 502 });

  const now = Date.now();
  const sent: string[] = [];
  for (const b of bookings) {
    if (b.status && b.status !== "accepted") continue;
    const typeId = b.eventType?.id ?? b.eventTypeId;
    if (event && typeId && typeId !== event.id) continue;
    const who = b.attendees?.[0];
    if (!who?.email) continue;

    const start = Date.parse(b.start);
    const minutesTo = (start - now) / MIN;
    const bookedAhead = (start - Date.parse(b.createdAt)) / MIN;
    const tz = who.timeZone || "Europe/Rome";
    const meetUrl = [b.location, b.meetingUrl].find((x) => typeof x === "string" && /^https?:\/\//.test(x)) ?? null;

    if (minutesTo > 5 && minutesTo <= 65) {
      if (await claimOnce(`remind-hour:${b.uid}`)) {
        const time = fmt(start, tz, { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
        const r = await sendEmail({ to: who.email, replyTo: facts.email, ...reminderHourBefore({ name: who.name, time, meetUrl }) });
        if (r.ok) sent.push(`hour:${b.uid}`);
      }
    } else if (minutesTo > 65 && minutesTo <= 24 * 60 + 5 && bookedAhead >= 30 * 60) {
      if (await claimOnce(`remind-day:${b.uid}`)) {
        const when = `tomorrow, ${fmt(start, tz, { weekday: "long", month: "short", day: "numeric" })} at ${fmt(start, tz, { hour: "numeric", minute: "2-digit", timeZoneName: "short" })}`;
        const r = await sendEmail({
          to: who.email,
          replyTo: facts.email,
          ...reminderDayBefore({ name: who.name, when, meetUrl, rescheduleUrl: `https://cal.com/reschedule/${b.uid}` }),
        });
        if (r.ok) sent.push(`day:${b.uid}`);
      }
    }
  }
  return Response.json({ ok: true, checked: bookings.length, sent: sent.length });
}

function fmt(ms: number, timeZone: string, o: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat("en-US", { ...o, timeZone }).format(new Date(ms));
  } catch {
    return new Intl.DateTimeFormat("en-US", { ...o, timeZone: "Europe/Rome" }).format(new Date(ms));
  }
}

