import type { ChartPoint, Fmt, Headline, Mode } from "@/components/dashboard/trend-chart";
import type { Analytics, AnalyticsStatus } from "./client-data";

// Builds the analytics charts (views, clips, spend, CPM) from the per-day rows of dash_analytics:
// every day of the range in order (quiet days as zero), each with its daily values and its running
// totals, plus what the hover card shows. Long ranges (over 120 days) go by week.

type Row = Analytics["daily"][number];
type Day = {
  key: string;
  submissions: number;
  approved: number;
  pending: number;
  rejected: number;
  views: number;
  approved_views: number;
  spend: number;
  engagement: number;
};
const SUMS = ["submissions", "approved", "pending", "rejected", "views", "approved_views", "spend", "engagement"] as const;

export type ChartSpec = {
  id: string;
  title: string;
  format: Fmt;
  segments: { label: string; color: string }[];
  points: ChartPoint[];
  headline: Record<Mode, Headline>;
  empty?: string;
};

const DAY = 864e5;
const n = (v: unknown) => Number(v) || 0;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const label = (key: string, week: boolean) => {
  const d = new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return week ? `Week of ${d}` : d;
};

function zero(key: string): Day {
  return { key, submissions: 0, approved: 0, pending: 0, rejected: 0, views: 0, approved_views: 0, spend: 0, engagement: 0 };
}

/** Every day from the start of the range (or the first clip, for All time) to today (or the last clip). */
export function chartDays(rows: Row[], from: string | null, now: number): { days: Day[]; week: boolean } {
  const byDay = new Map<string, Day>();
  for (const r of rows) {
    const d = String(r.day).slice(0, 10);
    byDay.set(d, {
      key: d,
      submissions: n(r.submissions),
      approved: n(r.approved),
      pending: n(r.pending),
      rejected: n(r.rejected),
      views: n(r.views),
      approved_views: n(r.approved_views),
      spend: n(r.spend),
      engagement: n(r.engagement),
    });
  }
  const keys = [...byDay.keys()].sort();
  if (!from && keys.length === 0) return { days: [], week: false };
  const start = Date.parse(`${(from ?? keys[0]).slice(0, 10)}T00:00:00Z`);
  const end = Math.max(Date.parse(`${iso(now)}T00:00:00Z`), Date.parse(`${keys[keys.length - 1] ?? iso(now)}T00:00:00Z`));
  const days: Day[] = [];
  for (let t = start; t <= end; t += DAY) days.push(byDay.get(iso(t)) ?? zero(iso(t)));
  if (days.length <= 120) return { days, week: false };

  // by week (Monday start)
  const weeks = new Map<string, Day>();
  for (const d of days) {
    const t = Date.parse(`${d.key}T00:00:00Z`);
    const monday = iso(t - ((new Date(t).getUTCDay() + 6) % 7) * DAY);
    const w = weeks.get(monday) ?? zero(monday);
    for (const k of SUMS) w[k] += d[k];
    weeks.set(monday, w);
  }
  return { days: [...weeks.values()], week: true };
}

function running(values: number[][]) {
  const acc = values[0]?.map(() => 0) ?? [];
  return values.map((v) => v.map((x, s) => (acc[s] += x)));
}

const cpmOf = (spend: number, views: number) => (views > 0 ? (spend / views) * 1000 : null);

export function analyticsCharts(rows: Row[], from: string | null, now: number, status: AnalyticsStatus | undefined): ChartSpec[] {
  const { days, week } = chartDays(rows, from, now);
  const per = week ? "Average per week" : "Average per day";
  const count = Math.max(1, days.length);
  const labels = days.map((d) => label(d.key, week));
  const statusName = status === "pending" ? "Pending review" : status === "rejected" ? "Rejected" : status === "approved" ? "Approved" : "";
  const statusColor = status === "pending" ? "#fcd34d" : status === "rejected" ? "#f87171" : "#7cb3ff";
  const total = (k: keyof Omit<Day, "key">) => days.reduce((s, d) => s + d[k], 0);

  // Views: approved and the rest, unless a status filter already picks one kind
  const vDaily = days.map((d) => (status ? [d.views] : [d.approved_views, Math.max(0, d.views - d.approved_views)]));
  const vCum = running(vDaily);
  const views: ChartSpec = {
    id: "views",
    title: "Views",
    format: "compact",
    segments: status
      ? [{ label: statusName, color: statusColor }]
      : [
          { label: "Approved", color: "#7cb3ff" },
          { label: "Pending or rejected", color: "rgba(255,255,255,0.3)" },
        ],
    points: days.map((d, i) => {
      const cv = vCum[i].reduce((s, x) => s + x, 0);
      return {
        label: labels[i],
        daily: vDaily[i],
        cumulative: vCum[i],
        details: {
          daily: status
            ? [
                ["Views", d.views],
                ["Clips posted", d.submissions, "int"],
              ]
            : [
                ["Approved", d.approved_views],
                ["Pending or rejected", Math.max(0, d.views - d.approved_views)],
                ["All views", d.views],
                ["Clips posted", d.submissions, "int"],
              ],
          cumulative: status
            ? [["Views so far", cv]]
            : [
                ["Approved so far", vCum[i][0]],
                ["Pending or rejected", vCum[i][1]],
                ["All views so far", cv],
              ],
        },
      };
    }),
    headline: { cumulative: { label: "Total in this range", value: total("views") }, daily: { label: per, value: total("views") / count } },
  };

  // Clips: by review status
  const cDaily = days.map((d) => (status ? [d.submissions] : [d.approved, d.pending, d.rejected]));
  const cCum = running(cDaily);
  const clips: ChartSpec = {
    id: "clips",
    title: "Clips",
    format: "int",
    segments: status
      ? [{ label: statusName, color: statusColor }]
      : [
          { label: "Approved", color: "#7cb3ff" },
          { label: "Pending review", color: "#fcd34d" },
          { label: "Rejected", color: "#f87171" },
        ],
    points: days.map((d, i) => {
      const cs = cCum[i].reduce((s, x) => s + x, 0);
      return {
        label: labels[i],
        daily: cDaily[i],
        cumulative: cCum[i],
        details: {
          daily: status
            ? [[statusName, d.submissions, "int"]]
            : [
                ["Approved", d.approved, "int"],
                ["Pending review", d.pending, "int"],
                ["Rejected", d.rejected, "int"],
                ["Submitted", d.submissions, "int"],
              ],
          cumulative: status
            ? [[`${statusName} so far`, cs, "int"]]
            : [
                ["Approved so far", cCum[i][0], "int"],
                ["Pending review", cCum[i][1], "int"],
                ["Rejected", cCum[i][2], "int"],
                ["Submitted so far", cs, "int"],
              ],
        },
      };
    }),
    headline: { cumulative: { label: "Submitted in this range", value: total("submissions") }, daily: { label: per, value: total("submissions") / count } },
  };

  // Spend
  const sDaily = days.map((d) => [d.spend]);
  const sCum = running(sDaily);
  const avCum = running(days.map((d) => [d.approved_views]));
  const spend: ChartSpec = {
    id: "spend",
    title: "Spend",
    format: "money",
    segments: [{ label: "Spend", color: "#9fd3ff" }],
    points: days.map((d, i) => ({
      label: labels[i],
      daily: sDaily[i],
      cumulative: sCum[i],
      details: {
        daily: [
          ["Spend", d.spend, "money"],
          ["Approved views", d.approved_views, "compact"],
        ],
        cumulative: [
          ["Spent so far", sCum[i][0], "money"],
          ["Approved views so far", avCum[i][0], "compact"],
        ],
      },
    })),
    headline: { cumulative: { label: "Spent in this range", value: total("spend") }, daily: { label: per, value: total("spend") / count } },
  };

  // CPM: spend per 1,000 approved views. Days without approved views have no CPM.
  const dailyCpm = days.map((d) => cpmOf(d.spend, d.approved_views));
  const known = dailyCpm.filter((v): v is number => v !== null);
  const paidOnly = status === "pending" || status === "rejected";
  const cpm: ChartSpec = {
    id: "cpm",
    title: "CPM",
    format: "cpm",
    segments: [{ label: "CPM", color: "#a5b4fc" }],
    points: days.map((d, i) => {
      const cumulative = cpmOf(sCum[i][0], avCum[i][0]);
      return {
        label: labels[i],
        daily: [dailyCpm[i]],
        cumulative: [cumulative],
        details: {
          daily: [
            ["CPM", dailyCpm[i], "cpm"],
            ["Spend", d.spend, "money"],
            ["Approved views", d.approved_views, "compact"],
          ],
          cumulative: [
            ["CPM so far", cumulative, "cpm"],
            ["Spent so far", sCum[i][0], "money"],
            ["Approved views so far", avCum[i][0], "compact"],
          ],
        },
      };
    }),
    headline: {
      cumulative: { label: "Per 1,000 approved views, whole range", value: cpmOf(total("spend"), total("approved_views")) },
      daily: {
        label: `Average of the ${week ? "weeks" : "days"} with approved views`,
        value: known.length ? known.reduce((s, v) => s + v, 0) / known.length : null,
      },
    },
    empty: paidOnly ? `Only approved clips are paid, so ${statusName.toLowerCase()} clips have no CPM.` : undefined,
  };

  // Engagement rate: likes, comments and shares per view. Without a status filter both count approved
  // clips; with one, clips of that status.
  const base = (d: Day) => (status ? d.views : d.approved_views);
  const rate = (e: number, v: number) => (v > 0 ? (e / v) * 100 : null);
  const eCum = running(days.map((d) => [d.engagement, base(d)]));
  const engagement: ChartSpec = {
    id: "engagement",
    title: "Engagement rate",
    format: "pct",
    segments: [{ label: "Engagement", color: "#86efac" }],
    points: days.map((d, i) => {
      const so = rate(eCum[i][0], eCum[i][1]);
      return {
        label: labels[i],
        daily: [rate(d.engagement, base(d))],
        cumulative: [so],
        details: {
          daily: [
            ["Engagement", rate(d.engagement, base(d)), "pct"],
            ["Likes, comments, shares", d.engagement, "compact"],
            [status ? "Views" : "Approved views", base(d), "compact"],
          ],
          cumulative: [
            ["Engagement so far", so, "pct"],
            ["Likes, comments, shares", eCum[i][0], "compact"],
            [status ? "Views" : "Approved views", eCum[i][1], "compact"],
          ],
        },
      };
    }),
    headline: {
      cumulative: {
        label: status ? `Likes, comments and shares per view` : "Likes, comments and shares per approved view",
        value: rate(total("engagement"), status ? total("views") : total("approved_views")),
      },
      daily: {
        label: `Average of the ${week ? "weeks" : "days"} with views`,
        value: (() => {
          const r = days.map((d) => rate(d.engagement, base(d))).filter((v): v is number => v !== null);
          return r.length ? r.reduce((s, v) => s + v, 0) / r.length : null;
        })(),
      },
    },
  };

  return [views, clips, spend, cpm, engagement];
}

/** One creator's charts: views and clips (approved and the rest), day by day from their first clip. */
export function creatorCharts(daily: { day: string; clips: number; approved: number; views: number }[], now: number): ChartSpec[] {
  const rows = daily.map((d) => ({ day: d.day, submissions: d.clips, approved: d.approved, rejected: 0, pending: d.clips - d.approved, views: d.views }));
  const { days, week } = chartDays(rows as Row[], null, now);
  const per = week ? "Average per week" : "Average per day";
  const count = Math.max(1, days.length);
  const labels = days.map((d) => label(d.key, week));
  const vCum = running(days.map((d) => [d.views]));
  const cDaily = days.map((d) => [d.approved, Math.max(0, d.submissions - d.approved)]);
  const cCum = running(cDaily);
  const total = (k: "views" | "submissions") => days.reduce((s, d) => s + d[k], 0);
  return [
    {
      id: "views",
      title: "Views",
      format: "compact",
      segments: [{ label: "Views", color: "#7cb3ff" }],
      points: days.map((d, i) => ({
        label: labels[i],
        daily: [d.views],
        cumulative: vCum[i],
        details: { daily: [["Views", d.views], ["Clips posted", d.submissions, "int"]], cumulative: [["Views so far", vCum[i][0]]] },
      })),
      headline: { cumulative: { label: "On every clip they posted", value: total("views") }, daily: { label: per, value: total("views") / count } },
    },
    {
      id: "clips",
      title: "Clips",
      format: "int",
      segments: [
        { label: "Approved", color: "#7cb3ff" },
        { label: "Pending or rejected", color: "rgba(255,255,255,0.3)" },
      ],
      points: days.map((d, i) => ({
        label: labels[i],
        daily: cDaily[i],
        cumulative: cCum[i],
        details: {
          daily: [["Approved", d.approved, "int"], ["Pending or rejected", Math.max(0, d.submissions - d.approved), "int"], ["Submitted", d.submissions, "int"]],
          cumulative: [["Approved so far", cCum[i][0], "int"], ["Pending or rejected", cCum[i][1], "int"]],
        },
      })),
      headline: { cumulative: { label: "Submitted", value: total("submissions") }, daily: { label: per, value: total("submissions") / count } },
    },
  ];
}
