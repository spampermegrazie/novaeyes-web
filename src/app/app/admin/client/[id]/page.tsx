import type { Metadata } from "next";
import { connection } from "next/server";
import { CampaignRows, DailyViews, Metric, PlatformSplit, TopClips } from "@/components/dashboard/overview-tiles";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { TargetNote } from "@/components/dashboard/ui";
import { blendedTarget } from "@/lib/dashboard/cpm";
import { ViewsHero } from "@/components/dashboard/views-hero";
import { topSubmissions } from "@/lib/dashboard/client-data";
import { cpm, getCurrencySymbols, getDaily, getRollup, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { requestTime } from "@/lib/dashboard/range";
import { cumulativeViews } from "@/lib/dashboard/series";

export const metadata: Metadata = { title: "Client overview" };
export const instant = false;

const RANGE_LABEL: Record<string, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };

export default async function ClientPage({ params, searchParams }: PageProps<"/app/admin/client/[id]">) {
  await connection(); // live numbers: always rendered at request time
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const range = parseRange(sp.range, "7d");
  const from = rangeStart(range);
  const now = requestTime();

  // A single day can't draw a line, so on Today the views tile draws the last 7 days day by day,
  // ending on today.
  const [inRange, allTime, daily, symbolFor, week, top] = await Promise.all([
    getRollup({ clientId: id, from }),
    getRollup({ clientId: id }),
    getDaily(id, from),
    getCurrencySymbols(),
    range === "today" ? getDaily(id, rangeStart("7d")) : Promise.resolve(null),
    topSubmissions(id, undefined, 5),
  ]);
  const series = cumulativeViews(week ?? daily, range === "today" ? "7d" : range, now);
  const points = week ? series.points.map((p) => ({ ...p, value: p.add })) : series.points;

  const t = sumRollups(inRange);
  const sym = symbolFor(id);
  const handEntered = inRange.filter((c) => c.manual).reduce((s, c) => s + c.views, 0);
  const campaigns = [...allTime].sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.views - a.views);
  const budget = allTime.filter((c) => c.is_active).reduce((s, c) => s + c.budget, 0);
  const allSpend = allTime.filter((c) => c.is_active).reduce((s, c) => s + c.spend, 0);
  const base = `/app/admin/client/${id}`;

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <RangeSwitch value={range} basePath={base} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ViewsHero
          className="col-span-2 lg:row-span-2"
          points={points}
          rangeLabel={RANGE_LABEL[range]}
          total={t.views}
          handEntered={handEntered}
          mix={{ approved: t.verified, review: t.pending, rejected: t.rejected }}
        />
        <Metric
          label="Spend"
          value={money(t.spend, sym)}
          sub={budget > 0 ? `${pct(allSpend, budget)}% of live budgets used` : RANGE_LABEL[range]}
        />
        <Metric label="CPM" value={cpmLabel(cpm(t.spend, t.verified), sym)} sub={<TargetNote cpm={cpm(t.spend, t.verified)} target={blendedTarget(inRange)} symbol={sym} />} />
        <Metric
          label="Clips"
          value={full(t.clips)}
          title={`${full(t.clips)} approved of ${full(t.submissions)} submitted`}
          sub={t.submissions > 0 ? `${pct(t.clips, t.submissions)}% of ${compact(t.submissions)} submitted` : "None submitted"}
        />
        <Metric
          label="Pending review"
          value={compact(t.pending)}
          sub={t.pending > 0 ? "Views waiting for approval" : "Nothing waiting"}
          href={t.pending > 0 ? `${base}/submissions?status=submitted` : undefined}
        />

        <DailyViews className="col-span-2" rows={daily} range={range} now={now} />
        <PlatformSplit className="col-span-2" rows={daily} />
        <TopClips className="col-span-2 lg:col-span-4" clips={top.items} allHref={`${base}/submissions?status=approved`} />

        <CampaignRows className="col-span-2 lg:col-span-4" campaigns={campaigns} symbol={sym} base={base} />
      </div>
    </div>
  );
}
