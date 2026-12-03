import type { Metadata } from "next";
import { connection } from "next/server";
import { CampaignCard } from "@/components/dashboard/campaign-card";
import { Empty, Label, StatGrid } from "@/components/dashboard/ui";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { ViewsCard } from "@/components/dashboard/views-card";
import { ViewsChart } from "@/components/dashboard/views-chart";
import { cpm, getCurrencySymbols, getDaily, getRollup, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money } from "@/lib/dashboard/format";
import { requestTime } from "@/lib/dashboard/range";
import { cumulativeViews } from "@/lib/dashboard/series";

export const metadata: Metadata = { title: "Client overview" };
export const instant = false;

const RANGE_NOTE: Record<string, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };
const CARD_RANGE: Record<string, string> = { today: "last 7 days", "7d": "last 7 days", "30d": "last 30 days", all: "all time" };

export default async function ClientPage({ params, searchParams }: PageProps<"/app/admin/client/[id]">) {
  await connection(); // live numbers: always rendered at request time
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const range = parseRange(sp.range, "7d");
  const from = rangeStart(range);
  const now = requestTime();

  // A single day can't draw a line, so on Today the views card shows the last 7 days.
  const [inRange, allTime, daily, symbolFor, week] = await Promise.all([
    getRollup({ clientId: id, from }),
    getRollup({ clientId: id }),
    getDaily(id, from),
    getCurrencySymbols(),
    range === "today" ? getDaily(id, rangeStart("7d")) : Promise.resolve(null),
  ]);
  const series = cumulativeViews(week ?? daily, range === "today" ? "7d" : range, now);

  const t = sumRollups(inRange);
  const sym = symbolFor(id);
  const campaigns = [...allTime].sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.verified_views - a.verified_views);
  const live = campaigns.filter((c) => c.is_active).length;

  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">{RANGE_NOTE[range]}</p>
        <RangeSwitch value={range} basePath={`/app/admin/client/${id}`} />
      </div>

      <section aria-label="Totals" className="space-y-5">
        <ViewsCard points={series.points} unit={series.unit} rangeLabel={CARD_RANGE[range]} />
        <StatGrid
          cols="grid-cols-1 min-[480px]:grid-cols-3"
          stats={[
            { label: "Clips", value: full(t.clips), sub: `${full(t.submissions)} submitted` },
            { label: "Spend", value: money(t.spend, sym) },
            { label: "CPM", value: cpmLabel(cpm(t.spend, t.verified), sym), sub: "Per 1,000 verified views" },
          ]}
        />
        {(t.pending > 0 || t.rejected > 0) && (
          <p className="text-xs leading-relaxed text-muted">
            Verified views only count approved clips. Not counted: {compact(t.pending)} views waiting for review and {compact(t.rejected)} views from rejected clips.
          </p>
        )}
      </section>

      <section aria-label="Views over time">
        <ViewsChart rows={daily} range={range} now={now} />
      </section>

      <section aria-labelledby="campaigns-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="campaigns-h" className="text-2xl tracking-tight">
            Campaigns <span className="text-muted">all time</span>
          </h2>
          <Label>
            {campaigns.length} total · {live} live
          </Label>
        </div>
        <div className="mt-6">
          {campaigns.length === 0 ? (
            <Empty>No campaigns yet for this client.</Empty>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {campaigns.map((c) => (
                <CampaignCard key={c.campaign_id} c={c} symbol={sym} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
