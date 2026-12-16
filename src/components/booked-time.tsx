"use client";

import { useSearchParams } from "next/navigation";
import { dayOf, detect12h, fmtDay, fmtTime, zoneName } from "@/lib/booking";

// The booked time on the thank-you page, from the link the calendar sends people to.
export function BookedTime() {
  const params = useSearchParams();
  const start = params.get("start");
  const tz = params.get("tz") || "UTC";
  if (!start || Number.isNaN(Date.parse(start))) return null;
  let line: string;
  try {
    line = `${fmtDay(dayOf(start, tz))} at ${fmtTime(start, tz, detect12h())}, ${zoneName(tz)} time`;
  } catch {
    return null;
  }
  return (
    <p className="mx-auto mt-8 inline-flex rounded-2xl border border-accent/30 bg-accent/[0.06] px-5 py-3 font-display text-sm font-semibold tabular-nums">
      {line}
    </p>
  );
}
