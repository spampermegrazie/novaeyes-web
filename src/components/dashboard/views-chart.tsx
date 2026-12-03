import type { DailyRow } from "@/lib/dashboard/data";
import type { RangeId } from "@/lib/dashboard/range";
import { compact, full } from "@/lib/dashboard/format";

// Verified views over time, stacked by platform, as plain HTML bars (crisp at any width, no chart library).
// Views are counted on the day a clip was posted, like the rest of the dashboard.

const PLATFORMS = [
  { id: "tiktok", label: "TikTok", cls: "bg-accent" },
  { id: "instagram", label: "Instagram", cls: "bg-indigo-400" },
  { id: "youtube", label: "YouTube", cls: "bg-sky-300/85" },
] as const;

type Bucket = { key: string; label: string; tiktok: number; instagram: number; youtube: number };

function bucketKey(day: string, by: "day" | "week" | "month") {
  if (by === "day") return day;
  if (by === "month") return day.slice(0, 7);
  const d = new Date(`${day}T00:00:00Z`);
  const monday = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5);
  return monday.toISOString().slice(0, 10);
}

function bucketLabel(key: string, by: "day" | "week" | "month") {
  const d = new Date(by === "month" ? `${key}-01T00:00:00Z` : `${key}T00:00:00Z`);
  return by === "month"
    ? d.toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** now: the request time in ms, passed in so rendering stays pure. */
export function ViewsChart({ rows, range, now }: { rows: DailyRow[]; range: RangeId; now: number }) {
  const days = [...new Set(rows.map((r) => r.day))].sort();
  const spanDays = days.length ? (new Date(days[days.length - 1]).getTime() - new Date(days[0]).getTime()) / 864e5 : 0;
  const by: "day" | "week" | "month" = range === "all" ? (spanDays > 200 ? "month" : spanDays > 45 ? "week" : "day") : "day";

  const map = new Map<string, Bucket>();
  // For 7D and 30D show every day, including empty ones, so gaps read as gaps.
  if (range === "7d" || range === "30d") {
    const n = range === "7d" ? 7 : 30;
    for (let i = n - 1; i >= 0; i--) {
      const key = new Date(now - i * 864e5).toISOString().slice(0, 10);
      map.set(key, { key, label: bucketLabel(key, "day"), tiktok: 0, instagram: 0, youtube: 0 });
    }
  }
  for (const r of rows) {
    const key = bucketKey(r.day, by);
    const b = map.get(key) ?? { key, label: bucketLabel(key, by), tiktok: 0, instagram: 0, youtube: 0 };
    b[r.platform] += r.verified_views;
    map.set(key, b);
  }
  const buckets = [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
  const max = Math.max(1, ...buckets.map((b) => b.tiktok + b.instagram + b.youtube));
  const totals = PLATFORMS.map((p) => ({ ...p, views: buckets.reduce((s, b) => s + b[p.id], 0) }));
  const sum = totals.reduce((s, p) => s + p.views, 0);

  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
      <div className="min-w-0 bg-bg p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">Verified views by {by}</p>
          {sum > 0 && <p className="text-xs text-muted tabular-nums">Peak {compact(max)}</p>}
        </div>
        {sum === 0 ? (
          <p className="flex h-48 items-center justify-center text-sm text-muted">No verified views in this range yet.</p>
        ) : (
          <>
            <div className="mt-6 flex h-48 items-end gap-[3px]" role="img" aria-label={`Verified views by ${by}, ${full(sum)} in total`}>
              {buckets.map((b) => {
                const total = b.tiktok + b.instagram + b.youtube;
                return (
                  <div
                    key={b.key}
                    title={`${b.label}: ${full(total)} verified views`}
                    className="flex h-full min-w-0 flex-1 flex-col-reverse overflow-hidden rounded-t-[3px] transition-opacity hover:opacity-80"
                  >
                    <div className="flex flex-col-reverse" style={{ height: `${(total / max) * 100}%` }}>
                      {PLATFORMS.map((p) => (b[p.id] > 0 ? <div key={p.id} className={p.cls} style={{ height: `${(b[p.id] / total) * 100}%` }} /> : null))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex justify-between text-[11px] text-muted tabular-nums">
              <span>{buckets[0]?.label}</span>
              {buckets.length > 2 && <span>{buckets[Math.floor(buckets.length / 2)]?.label}</span>}
              <span>{buckets[buckets.length - 1]?.label}</span>
            </div>
          </>
        )}
      </div>

      <div className="min-w-0 bg-bg p-5 sm:p-6">
        <p className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">By platform</p>
        <ul className="mt-6 space-y-5">
          {totals.map((p) => {
            const share = sum > 0 ? Math.round((p.views / sum) * 100) : 0;
            return (
              <li key={p.id}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={`h-2 w-2 rounded-full ${p.cls}`} />
                    {p.label}
                  </span>
                  <span className="tabular-nums">
                    <span className="font-display font-semibold">{compact(p.views)}</span>
                    <span className="ml-2 text-xs text-muted">{share}%</span>
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                  <div className={`h-full rounded-full ${p.cls}`} style={{ width: `${share}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
