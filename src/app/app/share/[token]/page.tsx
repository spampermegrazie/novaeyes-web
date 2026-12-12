import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Logo } from "@/components/brand";
import { CampaignRows, DailyViews, Metric, PlatformSplit, TopClips } from "@/components/dashboard/overview-tiles";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { PendingVeil } from "@/components/dashboard/soft-nav";
import { TargetNote } from "@/components/dashboard/ui";
import { ViewsHero } from "@/components/dashboard/views-hero";
import { GlowPointer } from "@/components/ui/glow-pointer";
import { topSubmissions } from "@/lib/dashboard/client-data";
import { blendedTarget } from "@/lib/dashboard/cpm";
import { cpm, getCurrencySymbols, getDaily, getRollup, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { requestTime } from "@/lib/dashboard/range";
import { cumulativeViews } from "@/lib/dashboard/series";
import { getShareInfo } from "@/lib/dashboard/share";

export const metadata: Metadata = { title: "Clipping results", referrer: "no-referrer" };
export const instant = false;

const RANGE_LABEL: Record<string, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// A shared, read-only view of one client's dashboard: the client home without the portal around it.
// Everything is read with the link's own token, which the api only lets read this client's numbers
// (and, for links without spend, without any money in them).
export default async function SharedDashboard({ params, searchParams }: PageProps<"/app/share/[token]">) {
  await connection();
  const [{ token }, sp, info] = await Promise.all([params, searchParams, getShareInfo()]);
  const id = info.client.id;
  const showMoney = info.show_money;
  const range = parseRange(sp.range, "all");
  const from = rangeStart(range);
  const now = requestTime();
  const base = `/app/share/${token}`;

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
  const live = allTime.filter((c) => c.is_active).length;

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <GlowPointer />
      <header className="mx-auto flex w-full max-w-[72rem] items-center justify-between gap-4 px-5 pt-7 sm:px-8 lg:px-12">
        <Link href="/" aria-label="NovaEyes" className="text-fg">
          <Logo />
        </Link>
        <span className="rounded-full bg-white/[0.06] px-3 py-1.5 font-display text-[12px] font-semibold text-muted ring-1 ring-white/[0.06] ring-inset">Read only</span>
      </header>

      <main className="mx-auto w-full max-w-[72rem] flex-1 px-5 pt-12 pb-20 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div className="min-w-0">
            <h1 className="text-[2rem] leading-tight tracking-[-0.03em] text-balance sm:text-[2.5rem]">{info.client.name}</h1>
            <p className="mt-2 text-[15px] text-muted">Clipping results, live from the NovaEyes dashboard. This link works until {day(info.expires_at)}.</p>
          </div>
          <RangeSwitch value={range} basePath={base} />
        </div>

        <PendingVeil>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <ViewsHero
              className="col-span-2 lg:row-span-2"
              points={points}
              rangeLabel={RANGE_LABEL[range]}
              total={t.views}
              handEntered={handEntered}
              mix={{ approved: t.verified, review: t.pending, rejected: t.rejected }}
            />
            {showMoney ? (
              <>
                <Metric label="Spend" value={money(t.spend, sym)} sub={budget > 0 ? `${pct(allSpend, budget)}% of live budgets used` : RANGE_LABEL[range]} />
                <Metric label="CPM" value={cpmLabel(cpm(t.spend, t.verified), sym)} sub={<TargetNote cpm={cpm(t.spend, t.verified)} target={blendedTarget(inRange)} symbol={sym} />} />
              </>
            ) : (
              <>
                <Metric label="Live campaigns" value={full(live)} sub={`${full(allTime.length)} in total`} />
                <Metric label="Views per clip" value={t.clips > 0 ? compact(t.verified / t.clips) : "0"} sub="Average, approved clips" />
              </>
            )}
            <Metric
              label="Clips"
              value={full(t.clips)}
              title={`${full(t.clips)} approved of ${full(t.submissions)} submitted`}
              sub={t.submissions > 0 ? `Approved, of ${compact(t.submissions)} submitted` : "None yet"}
            />
            <Metric label="Pending review" value={compact(t.pending)} sub={t.pending > 0 ? "Views on clips still being checked" : "Nothing waiting"} />

            <DailyViews className="col-span-2" rows={daily} range={range} now={now} />
            <PlatformSplit className="col-span-2" rows={daily} />
            <TopClips className="col-span-2 lg:col-span-4" clips={top.items} />
            <CampaignRows className="col-span-2 lg:col-span-4" campaigns={campaigns} symbol={sym} money={showMoney} />
          </div>
        </PendingVeil>
      </main>

      <footer className="mx-auto w-full max-w-[72rem] px-5 pb-10 text-[13px] text-muted sm:px-8 lg:px-12">
        Clipping by{" "}
        <Link href="/" className="font-semibold text-fg transition-colors hover:text-accent">
          NovaEyes
        </Link>
      </footer>
    </div>
  );
}
