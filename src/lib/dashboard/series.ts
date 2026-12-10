import type { RangeId } from "./range";

// Turns daily rows into the running total of views (every submitted clip), bucketed by day, week or
// month, for the views tile. 7D and 30D keep empty days so a quiet day shows as a flat stretch.

type Row = { day: string; views: number };
export type Unit = "day" | "week" | "month";

function key(day: string, unit: Unit) {
  if (unit === "day") return day;
  if (unit === "month") return day.slice(0, 7);
  const d = new Date(`${day}T00:00:00Z`);
  return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
}

function label(k: string, unit: Unit) {
  const d = new Date(unit === "month" ? `${k}-01T00:00:00Z` : `${k}T00:00:00Z`);
  return unit === "month"
    ? d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function cumulativeViews(rows: Row[], range: RangeId, now: number) {
  const days = [...new Set(rows.map((r) => r.day))].sort();
  const span = days.length > 1 ? (Date.parse(days[days.length - 1]) - Date.parse(days[0])) / 864e5 : 0;
  const unit: Unit = range === "all" ? (span > 200 ? "month" : span > 45 ? "week" : "day") : "day";

  const sums = new Map<string, number>();
  if (range !== "all") {
    const n = range === "30d" ? 30 : 7;
    for (let i = n - 1; i >= 0; i--) sums.set(new Date(now - i * 864e5).toISOString().slice(0, 10), 0);
  }
  for (const r of rows) {
    const k = key(r.day, unit);
    sums.set(k, (sums.get(k) ?? 0) + Number(r.views || 0));
  }
  let total = 0;
  const points = [...sums.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => {
      total += v;
      return { label: label(k, unit), value: total, add: v };
    });
  return { points, unit, total };
}
