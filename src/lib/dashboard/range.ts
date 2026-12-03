// Time ranges for dashboard numbers. Safe to import from client and server code.

export const RANGES = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "all", label: "All" },
] as const;
export type RangeId = (typeof RANGES)[number]["id"];

export function parseRange(v: unknown, fallback: RangeId): RangeId {
  return RANGES.some((r) => r.id === v) ? (v as RangeId) : fallback;
}

/** Start of the range, or null for all time. "Today" starts at midnight, Rome time, where the team works. */
export function rangeStart(range: RangeId): string | null {
  const now = Date.now();
  if (range === "all") return null;
  if (range === "7d") return new Date(now - 7 * 864e5).toISOString();
  if (range === "30d") return new Date(now - 30 * 864e5).toISOString();
  const rome = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const offset = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Rome", timeZoneName: "longOffset" })
    .formatToParts(new Date())
    .find((p) => p.type === "timeZoneName")
    ?.value.replace("GMT", "") || "+01:00";
  return new Date(`${rome}T00:00:00${offset}`).toISOString();
}

/** The current time, read once per request by a page after it has opted into request-time rendering. */
export function requestTime() {
  return Date.now();
}
