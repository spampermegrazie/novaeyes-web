// The booking workflow: emails between a call booking and the call, edited in Admin, Emails.
// Plain functions (timing, variables, rendering), used by the scheduler and the editor preview.

export type WorkflowStep = {
  id: string;
  anchor: "after_booking" | "before_call";
  offset_minutes: number;
  subject: string;
  body: string;
  active?: boolean;
};

export const MIN = 60 * 1000;

/** The variables a step can use, with an example for the preview. */
export const VARIABLES: { key: string; about: string; example: string }[] = [
  { key: "first_name", about: "Their first name", example: "Marco" },
  { key: "name", about: "Their full name", example: "Marco Rossi" },
  { key: "call_day", about: "Day of the call, their time", example: "Friday, Dec 18" },
  { key: "call_time", about: "Time of the call, their time", example: "2:30 PM your time" },
  { key: "meet_link", about: "Google Meet link", example: "https://meet.google.com/abc-defg-hij" },
  { key: "reschedule_link", about: "Pick a new time", example: "https://cal.com/reschedule/example" },
  { key: "video_link", about: "The pre-call video page", example: "https://nova-eyes.com/thank-you" },
  { key: "book_link", about: "The booking page", example: "https://nova-eyes.com/book" },
  { key: "site_link", about: "The website", example: "https://nova-eyes.com" },
  {
    key: "proof",
    about: "One campaign like theirs, with its link, picked from their booking answers",
    example: "For Oktagon MMA we did 24.7M views in 19 days around their Frankfurt stadium show: https://nova-eyes.com/case-studies/oktagon-mma",
  },
];

export function render(template: string, vars: Record<string, string>) {
  return template.replace(/\{([a-z_]+)\}/g, (all, key: string) => (key in vars ? vars[key] : all));
}

export const sampleVars = () => Object.fromEntries(VARIABLES.map((v) => [v.key, v.example]));

/**
 * When a step goes out for one booking, or null when it should be skipped for it:
 * after-booking steps that would land within 2 hours of the call, and before-call steps whose time
 * came less than 30 minutes after the booking was made (a reminder right after booking is noise).
 */
export function sendTime(step: Pick<WorkflowStep, "anchor" | "offset_minutes">, bookedAt: number, callAt: number): number | null {
  if (step.anchor === "after_booking") {
    const t = bookedAt + step.offset_minutes * MIN;
    return t < callAt - 120 * MIN ? t : null;
  }
  const t = callAt - step.offset_minutes * MIN;
  return t >= bookedAt + 30 * MIN ? t : null;
}

/** Steps in the order they reach someone: after booking (soonest first), then before the call (furthest first). */
export function ordered<T extends Pick<WorkflowStep, "anchor" | "offset_minutes">>(steps: T[]): T[] {
  return [...steps].sort((a, b) =>
    a.anchor !== b.anchor ? (a.anchor === "after_booking" ? -1 : 1) : a.anchor === "after_booking" ? a.offset_minutes - b.offset_minutes : b.offset_minutes - a.offset_minutes,
  );
}

/** 90 → 1 hour 30 minutes; 1440 → 1 day. */
export function duration(min: number) {
  if (min === 0) return "right away";
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  const part = (n: number, w: string) => (n ? `${n} ${w}${n === 1 ? "" : "s"}` : "");
  return [part(d, "day"), part(h, "hour"), part(m, "minute")].filter(Boolean).join(" ");
}

export function timingLabel(step: Pick<WorkflowStep, "anchor" | "offset_minutes">) {
  if (step.anchor === "after_booking") return step.offset_minutes === 0 ? "Right after they book" : `${duration(step.offset_minutes)} after they book`;
  return step.offset_minutes === 0 ? "When the call starts" : `${duration(step.offset_minutes)} before the call`;
}
