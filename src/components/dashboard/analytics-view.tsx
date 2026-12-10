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
  const maxDay = Math.max(1, ...a.daily.map((d) => Number(d.submissions)));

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

          <section aria-labelledby="eng-h">
            <h2 id="eng-h" className="text-[1.375rem] tracking-[-0.02em]">
              By platform
            </h2>
            <div className="mt-6 overflow-x-auto rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
              <table className="w-full min-w-[640px] text-sm">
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
                      <td className="px-5 py-4 text-right tabular-nums">{full(Number(status ? p.submissions : p.clips))}</td>
                      <td className="px-5 py-4 text-right font-display font-semibold tabular-nums">{compact(Number(p.views))}</td>
                      <td className="px-5 py-4 text-right text-muted tabular-nums">{compact(Number(p.likes))}</td>
                      <td className="px-5 py-4 text-right text-muted tabular-nums">{compact(Number(p.comments))}</td>
                      <td className="px-5 py-4 text-right text-muted tabular-nums">{compact(Number(p.shares))}</td>
                      <td className="px-5 py-4 text-right tabular-nums">{p.engagement === null ? "n/a" : `${p.engagement.toFixed(1)}%`}</td>
                      <td className="px-5 py-4 text-right tabular-nums">{money(Number(p.spend), sym)}</td>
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

          <section aria-labelledby="status-h" className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile p-6 sm:p-7">
              <h2 id="status-h" className="font-display text-[12px] font-semibold text-muted">
                Review status
              </h2>
              <div className="mt-6 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
                {a.statuses.map((s) => (
                  <div key={s.status} className={STATUS_CLS[s.status] ?? "bg-muted"} style={{ width: `${(Number(s.count) / totalSubs) * 100}%` }} />
                ))}
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {a.statuses.map((s) => (
                  <li key={s.status} className="flex items-baseline justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span aria-hidden className={`h-2 w-2 rounded-full ${STATUS_CLS[s.status] ?? "bg-muted"}`} />
                      {statusLabel(s.status)}
                    </span>
                    <span className="tabular-nums">
                      <span className="font-display font-semibold">{full(Number(s.count))}</span>
                      <span className="ml-2 text-xs text-muted">{compact(Number(s.views))} views</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile p-6 sm:p-7">
              <p className="font-display text-[12px] font-semibold text-muted">Clips submitted per day</p>
              <div className="mt-6 flex h-44 items-end gap-[3px]" role="img" aria-label="Clips submitted per day by review status">
                {a.daily.map((d) => (
                  <div
                    key={d.day}
                    title={`${d.day}: ${d.submissions} submitted, ${d.approved} approved, ${d.pending} pending, ${d.rejected} rejected`}
                    className="flex h-full min-w-0 flex-1 flex-col-reverse"
                  >
                    <div className="flex flex-col-reverse overflow-hidden rounded-t-[3px]" style={{ height: `${(Number(d.submissions) / maxDay) * 100}%` }}>
                      <div className="bg-accent" style={{ height: `${(Number(d.approved) / Number(d.submissions)) * 100}%` }} />
                      <div className="bg-amber-300/80" style={{ height: `${(Number(d.pending) / Number(d.submissions)) * 100}%` }} />
                      <div className="bg-red-400/70" style={{ height: `${(Number(d.rejected) / Number(d.submissions)) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-muted tabular-nums">
                <span>{a.daily[0]?.day}</span>
                <span>{a.daily[a.daily.length - 1]?.day}</span>
              </div>
            </div>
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
                        {PLATFORM[t.platform] ?? t.platform} · {t.campaign_name} · {compact(Number(t.likes))} likes
                      </span>
                    </span>
                    <span className="shrink-0 font-display font-semibold tabular-nums">{compact(Number(t.views))}</span>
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
