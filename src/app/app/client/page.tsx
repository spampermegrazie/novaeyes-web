import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Greeting } from "@/components/dashboard/nav";
import { serverDayPart } from "@/lib/dashboard/day-part";
import { CampaignRows, DailyViews, Metric, PlatformSplit, TopClips } from "@/components/dashboard/overview-tiles";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { TargetNote } from "@/components/dashboard/ui";
import { blendedTarget } from "@/lib/dashboard/cpm";
import { TILE } from "@/components/dashboard/styles";
import { ViewsHero } from "@/components/dashboard/views-hero";
import { listOnboarding, listReports, topSubmissions } from "@/lib/dashboard/client-data";
import { cpm, getCurrencySymbols, getDaily, getRollup, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { requestTime } from "@/lib/dashboard/range";
import { cumulativeViews } from "@/lib/dashboard/series";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Home" };
export const instant = false;

const RANGE_NOTE: Record<string, string> = { today: "today", "7d": "over the last 7 days", "30d": "over the last 30 days", all: "since you started" };

const RANGE_LABEL: Record<string, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function PortalHome({ searchParams }: PageProps<"/app/client">) {
  await connection();
  const [{ session }, sp] = await Promise.all([requireClient(), searchParams]);
  const id = session.id;
  // All time by default: a client usually wants the whole campaign at a glance, and a finished campaign
  // would show nothing on a short range.
  const range = parseRange(sp.range, "all");
  const from = rangeStart(range);
  const now = requestTime();

  const [inRange, allTime, daily, symbolFor, week, top, forms, reports] = await Promise.all([
    getRollup({ clientId: id, from }),
    getRollup({ clientId: id }),
    getDaily(id, from),
    getCurrencySymbols(),
    range === "today" ? getDaily(id, rangeStart("7d")) : Promise.resolve(null),
    topSubmissions(id, undefined, 5),
    listOnboarding(id).catch(() => []),
    listReports(id).catch(() => []),
  ]);
  const series = cumulativeViews(week ?? daily, range === "today" ? "7d" : range, now);
  const points = week ? series.points.map((p) => ({ ...p, value: p.add })) : series.points;

  const t = sumRollups(inRange);
  const sym = symbolFor(id);
  const handEntered = inRange.filter((c) => c.manual).reduce((s, c) => s + c.views, 0);
  const campaigns = [...allTime].sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.views - a.views);
  const budget = allTime.filter((c) => c.is_active).reduce((s, c) => s + c.budget, 0);
  const allSpend = allTime.filter((c) => c.is_active).reduce((s, c) => s + c.spend, 0);
  const pendingForms = forms.filter((f) => f.status === "pending" && !f.submitted_at).length;
  const latest = [...reports].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  const base = "/app/client";
  const first = (session.user?.display_name || "").trim().split(/\s+/)[0] || session.user?.username || "";
  const part = await serverDayPart(now);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <h1 className="text-[2rem] leading-tight tracking-[-0.03em] text-balance sm:text-[2.5rem]">
            <Greeting name={first || session.name} initial={part} />
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            {first ? (
              <>
                Here is how <span className="font-semibold text-fg">{session.name}</span> is doing, {RANGE_NOTE[range]}.
              </>
            ) : (
              <>Here is how your clipping is doing, {RANGE_NOTE[range]}.</>
            )}
          </p>
        </div>
        <RangeSwitch value={range} basePath={base} />
      </div>

      {pendingForms > 0 && (
        <Link href="/app/client/onboarding" className={`${TILE} flex flex-wrap items-center justify-between gap-3 px-6 py-5 transition-colors hover:bg-white/[0.055]`}>
          <span>
            <span className="block font-display text-[15px] font-semibold">
              {pendingForms === 1 ? "One short form" : `${pendingForms} short forms`} to fill in
            </span>
            <span className="mt-0.5 block text-[14px] text-muted">A few questions so your clippers know exactly what to make.</span>
          </span>
          <span className="font-display text-[13px] font-semibold text-[#7cb3ff]">Start</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ViewsHero
          className="col-span-2 lg:row-span-2"
          points={points}
          rangeLabel={RANGE_LABEL[range]}
          total={t.views}
          handEntered={handEntered}
          mix={{ approved: t.verified, review: t.pending, rejected: t.rejected }}
        />
        <Metric label="Spend" value={money(t.spend, sym)} sub={budget > 0 ? `${pct(allSpend, budget)}% of your live budgets used` : RANGE_LABEL[range]} />
        <Metric label="CPM" value={cpmLabel(cpm(t.spend, t.verified), sym)} sub={<TargetNote cpm={cpm(t.spend, t.verified)} target={blendedTarget(inRange)} symbol={sym} />} />
        <Metric
          label="Clips"
          value={full(t.clips)}
          title={`${full(t.clips)} approved of ${full(t.submissions)} submitted`}
          sub={t.submissions > 0 ? `Approved, of ${compact(t.submissions)} submitted` : "None yet"}
        />
        <Metric
          label="Pending review"
          value={compact(t.pending)}
          sub={t.pending > 0 ? "Views on clips we are still checking" : "Nothing waiting"}
          href={t.pending > 0 ? `${base}/clips?status=submitted` : undefined}
        />

        <DailyViews className="col-span-2" rows={daily} range={range} now={now} />
        <PlatformSplit className="col-span-2" rows={daily} />
        <TopClips className="col-span-2 lg:col-span-4" clips={top.items} allHref={`${base}/clips?status=approved`} />
        <CampaignRows className="col-span-2 lg:col-span-4" campaigns={campaigns} symbol={sym} base={base} />

        {latest && (
          <Link href={`${base}/reports`} className={`${TILE} col-span-2 block p-6 transition-colors hover:bg-white/[0.055] sm:p-7 lg:col-span-4`}>
            <span className="flex flex-wrap items-baseline justify-between gap-3">
              <span className="font-display text-[15px] font-semibold">Latest report</span>
              <span className="text-[13px] text-muted">
                {day(latest.period_start)} to {day(latest.period_end)}
              </span>
            </span>
            <span className="mt-3 block text-[1.25rem] font-semibold tracking-[-0.02em]">{latest.title}</span>
            {latest.content && <span className="mt-2 line-clamp-2 block max-w-3xl text-[14px] leading-relaxed whitespace-pre-line text-muted">{latest.content}</span>}
          </Link>
        )}
      </div>
    </div>
  );
}
