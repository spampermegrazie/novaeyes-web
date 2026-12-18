import "server-only";
import { facts } from "@/content/facts";
import { backend } from "@/lib/dashboard/backend";
import { claimOnce, sendEmail } from "@/lib/email";
import { proofFor, siteUrl } from "@/lib/email-templates";
import { nicheFrom } from "@/lib/niche";
import { render, sendTime, type WorkflowStep } from "@/lib/workflow";

// Sending the booking sequence, shared by the booking route (the first emails, on the exact minute)
// and the 10-minute scheduler (everything else, and bookings made on Cal's own page).

export type BookingFacts = {
  uid: string;
  start: string;
  createdAt: string;
  email: string;
  name?: string | null;
  timeZone?: string | null;
  meetUrl?: string | null;
  answers?: Record<string, unknown>;
};

/** Each step reaches each booking once: the key both senders claim before sending. */
export const stepKey = (stepId: string, uid: string) => `wf-${stepId.replace(/-/g, "").slice(0, 24)}:${uid}`;

export const activeSteps = () => backend<WorkflowStep[]>("api/email-workflow");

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

export function bookingVars(b: BookingFacts): Record<string, string> {
  const callAt = Date.parse(b.start);
  const tz = b.timeZone || "Europe/Rome";
  const niche = campaignNiche(b.answers);
  const site = siteUrl();
  return {
    first_name: (b.name ?? "").trim().split(/\s+/)[0] || "there",
    name: (b.name ?? "").trim() || "there",
    call_day: fmt(callAt, tz, { weekday: "long", month: "short", day: "numeric" }),
    call_time: `${fmt(callAt, tz, { hour: "numeric", minute: "2-digit" })} your time`,
    meet_link: b.meetUrl && /^https?:\/\//.test(b.meetUrl) ? b.meetUrl : "the Google Meet link in your calendar invite",
    reschedule_link: `https://cal.com/reschedule/${b.uid}`,
    video_link: `${site}/thank-you?start=${encodeURIComponent(new Date(callAt).toISOString())}&tz=${encodeURIComponent(tz)}${niche ? `&for=${niche}` : ""}`,
    book_link: `${site}/book`,
    site_link: site,
    proof: proofFor(niche),
  };
}

/** Claims and sends one step. With `at` in the future, Resend holds it and sends it on that minute. */
export async function sendStep(step: WorkflowStep, b: BookingFacts, at?: number): Promise<boolean> {
  if (!(await claimOnce(stepKey(step.id, b.uid)))) return false;
  const vars = bookingVars(b);
  const r = await sendEmail({
    to: b.email,
    replyTo: facts.email,
    subject: render(step.subject, vars),
    text: render(step.body, vars),
    scheduledAt: at && at > Date.now() + 30 * 1000 ? new Date(at).toISOString() : undefined,
  });
  return r.ok;
}

/**
 * Right after a booking on the site: every after-booking step due within the next hour is handed to
 * Resend now, timed to the minute, instead of waiting for the next scheduler run.
 */
export async function sendFirstSteps(b: BookingFacts) {
  const steps = await activeSteps().catch(() => [] as WorkflowStep[]);
  const bookedAt = Date.parse(b.createdAt);
  const callAt = Date.parse(b.start);
  for (const s of steps) {
    if (s.anchor !== "after_booking" || s.offset_minutes > 60) continue;
    const at = sendTime(s, bookedAt, callAt);
    if (at === null) continue;
    await sendStep(s, b, at).catch((e) => console.error("[workflow] first step failed", e));
  }
}


