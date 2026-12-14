import { AutoForm } from "@/components/dashboard/auto-form";
import { Metric } from "@/components/dashboard/overview-tiles";
import { AllPlatformsIcon, AllStatusesIcon, ApprovedIcon, BrandIcon, PendingIcon, RejectedIcon } from "@/components/dashboard/icons";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { SegmentSwitch, type Segment } from "@/components/dashboard/segment-switch";
import { Empty } from "@/components/dashboard/ui";
import { statusLabel } from "@/components/dashboard/status";
import { siInstagram, siTiktok, siYoutubeshorts } from "simple-icons";
import { getAnalytics, type AnalyticsFilters } from "@/lib/dashboard/client-data";
import { cpm, getCurrencySymbols, getRollup, parseRange, rangeStart } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { Odometer } from "@/components/ui/odometer";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { analyticsCharts } from "@/lib/dashboard/charts";
import { requestTime } from "@/lib/dashboard/range";


const PLATFORM: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };
const STATUS_CLS: Record<string, string> = { approved: "bg-accent", submitted: "bg-amber-300/80", rejected: "bg-red-400/70", permanently_rejected: "bg-red-500/50" };

const PLATFORM_OPTIONS: Segment[] = [
  { id: "", label: "All platforms", icon: <AllPlatformsIcon /> },
  { id: "tiktok", label: "TikTok", icon: <BrandIcon path={siTiktok.path} /> },
  { id: "instagram", label: "Instagram", icon: <BrandIcon path={siInstagram.path} /> },
  { id: "youtube", label: "YouTube", icon: <BrandIcon path={siYoutubeshorts.path} /> },
];

const STATUS_OPTIONS: Segment[] = [
  { id: "", label: "All statuses", icon: <AllStatusesIcon /> },
  { id: "pending", label: "Pending review", icon: <PendingIcon />, tone: "text-amber-300" },
  { id: "rejected", label: "Rejected", icon: <RejectedIcon />, tone: "text-red-400" },
  { id: "approved", label: "Approved", icon: <ApprovedIcon />, tone: "text-[#7cb3ff]" },
];

const pick = <T extends string>(v: unknown, allowed: readonly T[]) => (typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : undefined);

/**
 * Analytics for one client: campaign, platform and status filters, range, headline figures, platform
 * table, review status and top clips. Used by the admin workspace and the client portal; base is the
 * page's own path, so every switch stays on it.
 */
export async function AnalyticsView({ clientId, sp, base }: { clientId: string; sp: Record<string, string | string[] | undefined>; base: string }) {
  const id = clientId;
  const range = parseRange(sp.range, "30d");
  const campaign = typeof sp.campaign === "string" && sp.campaign ? sp.campaign : undefined;
  const platform = pick(sp.platform, ["tiktok", "instagram", "youtube"] as const);
  const status = pick(sp.status, ["pending", "rejected", "approved"] as const);
  const filters: AnalyticsFilters = { campaign, platform, status };
  const [a, campaigns, symbolFor] = await Promise.all([getAnalytics(id, rangeStart(range), filters), getRollup({ clientId: id }), getCurrencySymbols()]);
  const statusName = STATUS_OPTIONS.find((o) => o.id === status)?.label.toLowerCase();
  const sym = symbolFor(id);

  const platforms = a.platforms.map((p) => ({ ...p, engagement: p.verified_views > 0 ? ((Number(p.likes) + Number(p.comments) + Number(p.shares)) / Number(p.verified_views)) * 100 : null }));
  const totalSubs = a.statuses.reduce((s, x) => s + Number(x.count), 0);

  // Headline figures for whatever the filters pick. Without a status filter, clips are approved clips
  // out of everything submitted; CPM is always spend per 1,000 approved views (only approved clips are
  // paid), so it has no meaning for pending or rejected clips.
  const sum = (k: "views" | "verified_views" | "clips" | "submissions" | "spend") => a.platforms.reduce((s, p) => s + Number(p[k]), 0);
  const views = sum("views");
  const approvedViews = !status ? sum("verified_views") : status === "approved" ? views : 0;
  const clips = status ? sum("submissions") : sum("clips");
  const spend = sum("spend");
  const cpmValue = status && status !== "approved" ? null : cpm(spend, approvedViews);
  const from = rangeStart(range);
  const charts = analyticsCharts(a.daily, from, requestTime(), status);

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <AutoForm>
            <input type="hidden" name="range" value={range} />
            {platform && <input type="hidden" name="platform" value={platform} />}
            {status && <input type="hidden" name="status" value={status} />}
            <select
              name="campaign"
              defaultValue={campaign ?? ""}
              aria-label="Campaign"
              className="h-10 max-w-[14rem] rounded-full bg-white/[0.035] pr-3 pl-4 font-display text-[13px] font-semibold ring-1 ring-inset ring-white/[0.05] outline-none focus:ring-accent/60"
            >
              <option value="">All campaigns</option>
              {campaigns.map((c) => (
                <option key={c.campaign_id} value={c.campaign_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </AutoForm>
          <SegmentSwitch label="Platform" param="platform" value={platform ?? ""} options={PLATFORM_OPTIONS} basePath={base} query={{ range, campaign, status }} />
          <SegmentSwitch label="Review status" param="status" value={status ?? ""} options={STATUS_OPTIONS} basePath={base} query={{ range, campaign, platform }} />
        </div>
        <RangeSwitch value={range} basePath={base} query={{ campaign, platform, status }} />
      </div>

      {totalSubs === 0 ? (
        <Empty>{platform || status ? "No clips match these filters in this range." : "No submissions in this range."}</Empty>
      ) : (
        <>
          <section aria-label="Totals" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Metric
              size="lg"
              label="Views"
              value={compact(views)}
              title={full(views)}
              sub={status ? `From ${statusName} clips` : views > 0 ? `${compact(approvedViews)} approved, ${pct(approvedViews, views)}%` : "Nothing posted yet"}
            />
            <Metric
              size="lg"
              label="CPM"
              value={cpmValue === null && status && status !== "approved" ? "n/a" : cpmLabel(cpmValue, sym)}
              sub={status && status !== "approved" ? "Only approved clips are paid" : `${money(spend, sym)} spent, per 1,000 approved views`}
            />
            <Metric
              size="lg"
              label="Clips"
              value={full(clips)}
              sub={status ? `All ${statusName} in this range` : `Approved, of ${full(totalSubs)} submitted`}
            />
          </section>

          <section aria-label="Trends" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {charts.map((c, i) => (
              <TrendChart
                key={c.id}
                title={c.title}
                format={c.format}
                symbol={sym}
                segments={c.segments}
                points={c.points}
                headline={c.headline}
                empty={c.empty}
                className={i === 0 ? "lg:col-span-2" : ""}
                tall={i === 0}
              />
            ))}
          </section>

          <section aria-labelledby="eng-h">
            <h2 id="eng-h" className="text-[1.375rem] tracking-[-0.02em]">
              By platform
            </h2>
            {/* phones: one card per platform, the views up front and the rest in a small grid */}
            <ul className="mt-6 space-y-3 md:hidden">
              {platforms.map((p) => (
                <li key={p.platform} className="rounded-[1.75rem] bg-white/[0.035] p-5 ring-1 ring-white/[0.05] ring-inset glow-tile">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-[15px] font-semibold">{PLATFORM[p.platform] ?? p.platform}</span>
                    <span className="font-display text-[1.375rem] font-bold tracking-[-0.03em] tabular-nums">
                      <Odometer value={compact(Number(p.views))} />
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-x-4 gap-y-3 text-sm">
                    {[
                      ["Clips", full(Number(status ? p.submissions : p.clips))],
                      ["Likes", compact(Number(p.likes))],
                      ["Comments", compact(Number(p.comments))],
                      ["Shares", compact(Number(p.shares))],
                      ["Engagement", p.engagement === null ? "n/a" : `${p.engagement.toFixed(1)}%`],
                      ["Spend", money(Number(p.spend), sym)],
                    ].map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[11px] text-muted">{k}</dt>
                        <dd className="truncate tabular-nums">
                          <Odometer value={v} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
            <div className="mt-6 hidden overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-white/[0.05] ring-inset glow-tile md:block">
              <table className="w-full text-sm">
                <thead className="font-display text-[12px] font-semibold text-muted">
                  <tr>
                    {["Platform", "Clips", "Views", "Likes", "Comments", "Shares", "Engagement", "Spend"].map((h, i) => (
                      <th key={h} className={`px-5 pt-5 pb-3 font-semibold ${i ? "text-right" : "text-left"}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {platforms.map((p) => (
                    <tr key={p.platform}>
                      <td className="px-5 py-4 font-display font-semibold">{PLATFORM[p.platform] ?? p.platform}</td>
                      <td className="px-5 py-4 text-right tabular-nums"><Odometer value={full(Number(status ? p.submissions : p.clips))} /></td>
                      <td className="px-5 py-4 text-right font-display font-semibold tabular-nums"><Odometer value={compact(Number(p.views))} /></td>
                      <td className="px-5 py-4 text-right text-muted tabular-nums"><Odometer value={compact(Number(p.likes))} /></td>
                      <td className="px-5 py-4 text-right text-muted tabular-nums"><Odometer value={compact(Number(p.comments))} /></td>
                      <td className="px-5 py-4 text-right text-muted tabular-nums"><Odometer value={compact(Number(p.shares))} /></td>
                      <td className="px-5 py-4 text-right tabular-nums">{p.engagement === null ? "n/a" : <Odometer value={`${p.engagement.toFixed(1)}%`} />}</td>
                      <td className="px-5 py-4 text-right tabular-nums"><Odometer value={money(Number(p.spend), sym)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[13px] text-muted">
              {status
                ? `Everything here counts ${statusName} clips only. Engagement is likes, comments and shares as a share of their views.`
                : "Clips are approved clips. Views count every submitted clip. Likes, comments, shares and engagement count approved clips only, engagement as a share of their views."}
            </p>
          </section>

          <section aria-labelledby="status-h" className="rounded-[1.75rem] bg-white/[0.035] p-6 ring-1 ring-white/[0.05] ring-inset glow-tile sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="status-h" className="font-display text-[15px] font-semibold tracking-[-0.01em]">
                Review status
              </h2>
              <p className="text-[13px] text-muted">
                <Odometer value={full(totalSubs)} /> clips submitted
              </p>
            </div>
            <div className="mt-5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
              {a.statuses.map((s) => (
                <div
                  key={s.status}
                  className={`${STATUS_CLS[s.status] ?? "bg-muted"} transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                  style={{ width: `${(Number(s.count) / totalSubs) * 100}%` }}
                />
              ))}
            </div>
            <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {a.statuses.map((s) => (
                <li key={s.status} className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={`h-2 w-2 rounded-full ${STATUS_CLS[s.status] ?? "bg-muted"}`} />
                    {statusLabel(s.status)}
                  </span>
                  <span className="tabular-nums">
                    <Odometer value={full(Number(s.count))} className="font-display font-semibold" />
                    <span className="ml-2 text-xs text-muted">
                      <Odometer value={compact(Number(s.views))} /> views
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="top-h">
            <h2 id="top-h" className="text-[1.375rem] tracking-[-0.02em]">
              Top clips by views
            </h2>
            {a.top.length === 0 ? (
              <div className="mt-6">
                <Empty>{status ? `No ${statusName} clips in this range.` : "No approved clips in this range yet."}</Empty>
              </div>
            ) : (
              <ol className="mt-6 divide-y divide-white/[0.05] overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
                {a.top.map((t, i) => (
                  <li key={t.id} className="flex items-center gap-4 px-5 py-3.5">
                    <span className="w-5 shrink-0 font-display text-sm text-muted tabular-nums">{i + 1}</span>
                    <span className="h-14 w-10 shrink-0 overflow-hidden rounded-md bg-white/[0.05]">
                      {t.thumbnail_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <a href={t.link} target="_blank" rel="noreferrer" className="block truncate text-sm transition-colors hover:text-accent">
                        {t.link.replace(/^https?:\/\/(www\.)?/, "")}
                      </a>
                      <span className="block truncate text-xs text-muted">
                        {PLATFORM[t.platform] ?? t.platform}, {t.campaign_name}, {compact(Number(t.likes))} likes
                      </span>
                    </span>
                    <Odometer value={compact(Number(t.views))} className="shrink-0 font-display font-semibold" />
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  );
}
