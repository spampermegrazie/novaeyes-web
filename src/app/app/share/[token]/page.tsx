import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand";
import { CampaignRows, DailyViews, Metric, PlatformSplit, TopClips } from "@/components/dashboard/overview-tiles";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { PendingVeil } from "@/components/dashboard/soft-nav";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { TargetNote } from "@/components/dashboard/ui";
import { ViewsHero } from "@/components/dashboard/views-hero";
import { GlowPointer } from "@/components/ui/glow-pointer";
import { analyticsCharts } from "@/lib/dashboard/charts";
import { cpm } from "@/lib/dashboard/cpm";
import { getCurrencySymbols } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { rangeStart, requestTime } from "@/lib/dashboard/range";
import { cumulativeViews } from "@/lib/dashboard/series";
import { getShareData } from "@/lib/dashboard/share";
import { SHARE_RANGE_LABEL } from "@/lib/dashboard/share-sections";

export const metadata: Metadata = { title: "Clipping results", referrer: "no-referrer" };
export const instant = false;

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Grid spans for the small tiles next to (or without) the views tile, so any count of tiles fills its rows. */
function tileSpans(count: number, withHero: boolean) {
  if (withHero) {
    if (count === 1) return ["lg:col-span-2"];
    if (count === 2) return ["", ""];
    if (count === 3) return ["", "", "lg:col-span-2"];
    return ["", "", "", ""];
  }
  if (count === 1) return ["col-span-2 lg:col-span-4"];
  if (count === 2) return ["lg:col-span-2", "lg:col-span-2"];
  if (count === 3) return ["", "", "col-span-2"];
  return ["", "", "", ""];
}

// A shared, read-only view of one client's dashboard. What shows is what the client picked for this
// link: sections, campaigns and range. The api sends nothing beyond that, money included.
export default async function SharedDashboard({ params, searchParams }: PageProps<"/app/share/[token]">) {
  await connection();
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const asked = typeof sp.range === "string" ? sp.range : undefined;
  const [data, symbolFor] = await Promise.all([getShareData(asked), getCurrencySymbols()]);
  const { info, totals: t } = data;
  const on = new Set(info.sections);
  const range = info.range;
  const now = requestTime();
  const sym = symbolFor(info.client.id);
  const base = `/app/share/${token}`;
  const showMoney = t.spend !== undefined;

  // headline tiles, in order, only those switched on
  const cpmValue = showMoney ? cpm(t.spend ?? 0, t.verified) : null;
  const tiles: { key: string; node: (cls: string) => ReactNode }[] = [];
  if (on.has("spend") && showMoney)
    tiles.push({
      key: "spend",
      node: (cls) => (
        <Metric
          key="spend"
          label="Spend"
          value={money(t.spend ?? 0, sym)}
          sub={(t.budget ?? 0) > 0 ? `${pct(t.budget_spend ?? 0, t.budget ?? 0)}% of live budgets used` : SHARE_RANGE_LABEL[range]}
          className={cls}
        />
      ),
    });
  if (on.has("cpm") && showMoney)
    tiles.push({
      key: "cpm",
      node: (cls) => (
        <Metric
          key="cpm"
          label="CPM"
          value={cpmLabel(cpmValue, sym)}
          sub={on.has("target") ? <TargetNote cpm={cpmValue} target={t.target ?? null} symbol={sym} /> : "Per 1,000 approved views"}
          className={cls}
        />
      ),
    });
  if (on.has("clips"))
    tiles.push({
      key: "clips",
      node: (cls) => (
        <Metric key="clips" label="Clips" value={full(t.clips)} sub={t.submissions > 0 ? `Approved, of ${compact(t.submissions)} submitted` : "None yet"} className={cls} />
      ),
    });
  if (on.has("pending"))
    tiles.push({
      key: "pending",
      node: (cls) => <Metric key="pending" label="Pending review" value={compact(t.pending)} sub={t.pending > 0 ? "Views on clips still being checked" : "Nothing waiting"} className={cls} />,
    });
  const hero = on.has("views");
  const spans = tileSpans(tiles.length, hero);

  const series = cumulativeViews(data.week ?? data.daily, range === "today" ? "7d" : range, now);
  const points = data.week ? series.points.map((p) => ({ ...p, value: p.add })) : series.points;
  const charts = on.has("trends")
    ? analyticsCharts(data.trend, rangeStart(range), now, undefined).filter((c) => showMoney || (c.id !== "spend" && c.id !== "cpm"))
    : [];
  const both = on.has("daily") && on.has("platforms");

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
            <h1 className="text-[2rem] leading-tight tracking-[-0.03em] text-balance sm:text-[2.5rem]">{info.title || info.client.name}</h1>
            <p className="mt-2 text-[15px] text-muted">
              {info.title ? `${info.client.name}, clipping results` : "Clipping results"}, live from the NovaEyes dashboard. This link works until {day(info.expires_at)}.
            </p>
          </div>
          {info.allow_range ? (
            <RangeSwitch value={range} basePath={base} />
          ) : (
            <span className="rounded-full bg-white/[0.035] px-4 py-2 font-display text-[13px] font-semibold text-muted ring-1 ring-white/[0.05] ring-inset">{SHARE_RANGE_LABEL[range]}</span>
          )}
        </div>
        {info.note && <p className="mt-6 max-w-2xl rounded-2xl bg-white/[0.035] px-5 py-4 text-[15px] leading-relaxed whitespace-pre-line ring-1 ring-white/[0.05] ring-inset">{info.note}</p>}

        <PendingVeil>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {hero && (
              <ViewsHero
                className={`col-span-2 ${tiles.length >= 3 ? "lg:row-span-2" : ""}`}
                points={points}
                rangeLabel={SHARE_RANGE_LABEL[range]}
                total={t.views}
                handEntered={t.hand_entered}
                mix={on.has("mix") ? { approved: t.verified, review: t.pending, rejected: t.rejected } : { approved: 0, review: 0, rejected: 0 }}
              />
            )}
            {tiles.map((tile, i) => tile.node(spans[i]))}

            {on.has("daily") && <DailyViews className={both ? "col-span-2" : "col-span-2 lg:col-span-4"} rows={data.daily} range={range} now={now} />}
            {on.has("platforms") && <PlatformSplit className={both ? "col-span-2" : "col-span-2 lg:col-span-4"} rows={data.daily} />}
          </div>

          {charts.length > 0 && (
            <section aria-label="Trends" className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {charts.map((c, i) => (
                <TrendChart
                  key={c.id}
                  title={c.title}
                  format={c.format}
                  symbol={sym}
                  segments={c.segments}
                  points={c.points}
                  headline={c.headline}
                  className={i === 0 || (i === charts.length - 1 && charts.length % 2 === 0) ? "lg:col-span-2" : ""}
                  tall={i === 0}
                />
              ))}
            </section>
          )}

          {(on.has("top_clips") || on.has("campaigns")) && (
            <div className="mt-3 grid grid-cols-1 gap-3">
              {on.has("top_clips") && <TopClips clips={data.top} />}
              {on.has("campaigns") && <CampaignRows campaigns={data.campaigns} symbol={sym} money={showMoney} goals={on.has("goals")} />}
            </div>
          )}

          {info.sections.length === 0 && <p className="mt-10 text-[15px] text-muted">Nothing has been picked to show on this link yet.</p>}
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
