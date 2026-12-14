// Safe on client and server.

export type DayPart = "morning" | "afternoon" | "evening";

/** Morning until noon, afternoon until 6pm, evening after (and through the small hours). */
export function dayPart(hour: number): DayPart {
  return hour >= 5 && hour < 12 ? "morning" : hour >= 12 && hour < 18 ? "afternoon" : "evening";
}
