import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { siInstagram, siTiktok, siYoutubeshorts } from "simple-icons";
import { Metric } from "@/components/dashboard/overview-tiles";
import { StatusDot, statusLabel } from "@/components/dashboard/status";
import { TILE } from "@/components/dashboard/styles";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { Empty } from "@/components/dashboard/ui";
import { Odometer } from "@/components/ui/odometer";
import { creatorCharts } from "@/lib/dashboard/charts";
import { cpm } from "@/lib/dashboard/cpm";
import { getCreator } from "@/lib/dashboard/creators";
import { getCurrencySymbols } from "@/lib/dashboard/data";
import { duration } from "@/lib/dashboard/duration";
import { ago, compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { requestTime } from "@/lib/dashboard/range";
import { requireAdmin } from "@/lib/dashboard/session";

export const metadata: Metadata = { title: "Creator" };
export const instant = false;

const ICON: Record<string, string> = { tiktok: siTiktok.path, instagram: siInstagram.path, youtube: siYoutubeshorts.path };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dm = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const hoursBetween = (a: string, b: string | null) => (b ? (new Date(b).getTime() - new Date(a).getTime()) / 36e5 : null);

// One clipper: totals, how they did on each campaign, their activity over time and every clip.
// ?client= keeps it to one client; ?campaign= narrows the clip list to one campaign.
export default async function CreatorPage({ params, searchParams }: PageProps<"/app/admin/creators/[creator]">) {
  await connection();
  const [{ creator: raw }, sp] = await Promise.all([params, searchParams]);
  const creator = decodeURIComponent(raw);
  const client = typeof sp.client === "string" && sp.client ? sp.client : undefined;
  const campaign = typeof sp.campaign === "string" && sp.campaign ? sp.campaign : undefined;
  const [, d, symbolFor] = await Promise.all([requireAdmin(), getCreator(creator, client), getCurrencySymbols()]);
  const now = requestTime();
  const s = d.summary;
  const sym = symbolFor(client ?? d.campaigns[0]?.client_id);
  const keep = (extra: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ client, ...extra })) if (v) u.set(k, v);
    const q = u.toString();
    return `/app/admin/creators/${encodeURIComponent(creator)}${q ? `?${q}` : ""}`;
  };
  const back = client ? `/app/admin/client/${client}/creators` : "/app/admin/creators";

  if (!s) {
    return (
      <div className="space-y-8">
        <Link href={back} className="inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-muted transition-colors hover:text-fg">
          Creators
        </Link>
        <Empty>No clips from {creator} here.</Empty>
      </div>
    );
  }

  const decided = s.approved + s.rejected;
  const clips = campaign ? d.clips.filter((c) => c.campaign_id === campaign) : d.clips;
  const charts = creatorCharts(d.daily, now);
  const many = d.campaigns.length > 1;

  return (
    <div className="space-y-12">
      <div>
        <Link href={back} className="inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-muted transition-colors hover:text-fg">
          <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3.5 5.5 8l4.5 4.5" />
          </svg>
          Creators
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.07] font-display text-[1.375rem] font-bold uppercase">
            {creator.charAt(0)}
          </span>
          <div className="min-w-0">
            <h1 className="text-[2rem] leading-tight tracking-[-0.03em] break-words sm:text-[2.5rem]">{creator}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[15px] text-muted">
              {s.platforms.filter((p) => ICON[p]).map((p) => (
                <svg key={p} viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-label={p}>
                  <path d={ICON[p]} fill="currentColor" />
                </svg>
              ))}
              <span>
                Clipping since {s.first_at ? day(s.first_at) : "n/a"}, last clip {ago(s.last_at).toLowerCase()}. {s.campaigns} campaign{s.campaigns === 1 ? "" : "s"}
                {s.clients > 1 ? ` for ${s.clients} clients` : ""}.
              </span>
            </p>
          </div>
        </div>
      </div>

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Approved views" value={compact(s.approved_views)} sub={`${compact(s.views)} views on everything submitted`} />
        <Metric label="Clips" value={full(s.clips)} sub={`${full(s.approved)} approved, ${full(s.rejected)} rejected, ${full(s.pending)} pending`} />
        <Metric label="Approval rate" value={decided > 0 ? `${pct(s.approved, decided)}%` : "n/a"} sub="Approved of the clips reviewed" />
        <Metric label="Paid" value={money(s.paid, sym)} sub={s.hold > 0 ? `${money(s.hold, sym)} held back` : `${cpmLabel(cpm(s.paid, s.approved_views), sym)} per 1,000 approved views`} />
        <Metric label="CPM" value={cpmLabel(cpm(s.paid, s.approved_views), sym)} sub="Paid per 1,000 approved views" />
        <Metric label="Review time" value={duration(s.review_hours)} sub="Median, submission to review" />
        <Metric label="Views per approved clip" value={s.approved > 0 ? compact(s.approved_views / s.approved) : "n/a"} sub={s.best_views > 0 ? `Best clip ${compact(s.best_views)}` : "No clips yet"} />
        <Metric label="Deleted" value={full(s.deleted)} sub={s.deleted > 0 ? "Clips they took down after posting" : "Nothing taken down"} />
      </section>

      <section aria-labelledby="camp-h" className="space-y-5">
        <h2 id="camp-h" className="text-[1.375rem] tracking-[-0.02em]">
          By campaign
        </h2>
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          <li aria-hidden className="hidden grid-cols-[minmax(0,2fr)_repeat(6,minmax(0,1fr))] gap-3 px-5 pt-4 pb-2 font-display text-[12px] font-semibold text-muted lg:grid">
            <span>Campaign</span>
            <span className="text-right">Clips</span>
            <span className="text-right">Approved</span>
            <span className="text-right">Approved views</span>
            <span className="text-right">Paid</span>
            <span className="text-right">CPM</span>
            <span className="text-right">Active</span>
          </li>
          {d.campaigns.map((c) => {
            const on = campaign === c.campaign_id;
            const csym = symbolFor(c.client_id);
            return (
              <li key={c.campaign_id}>
                <Link
                  href={on ? keep({}) : keep({ campaign: c.campaign_id })}
                  aria-current={on ? "true" : undefined}
                  className={`grid grid-cols-2 items-center gap-x-3 gap-y-2 px-5 py-3.5 text-sm transition-colors lg:grid-cols-[minmax(0,2fr)_repeat(6,minmax(0,1fr))] ${on ? "bg-accent/[0.08]" : "hover:bg-white/[0.03]"}`}
                >
                  <span className="col-span-2 min-w-0 lg:col-span-1">
                    <span className="block truncate font-display font-semibold">{c.campaign_name}</span>
                    <span className="block truncate text-[12px] text-muted">{c.client_name}{on ? ", showing its clips below" : ""}</span>
                  </span>
                  <Cell label="Clips" value={full(c.clips)} />
                  <Cell label="Approved" value={`${full(c.approved)} of ${full(c.clips)}`} />
                  <Cell label="Approved views" value={compact(c.approved_views)} strong />
                  <Cell label="Paid" value={money(c.paid, csym)} />
                  <Cell label="CPM" value={cpmLabel(cpm(c.paid, c.approved_views), csym)} muted />
                  <Cell label="Active" value={`${dm(c.first_at)} to ${dm(c.last_at)}`} muted small />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Activity" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {charts.map((c) => (
          <TrendChart key={c.id} title={c.title} format={c.format} symbol={sym} segments={c.segments} points={c.points} headline={c.headline} />
        ))}
      </section>

      <section aria-labelledby="clips-h" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="clips-h" className="text-[1.375rem] tracking-[-0.02em]">
            Clips{campaign ? ` on ${d.campaigns.find((c) => c.campaign_id === campaign)?.campaign_name ?? "this campaign"}` : ""}
          </h2>
          <span className="text-[13px] text-muted">
            {full(clips.length)} clip{clips.length === 1 ? "" : "s"}, most viewed first{d.clips.length >= 500 ? " (top 500)" : ""}
            {campaign && (
              <>
                {", "}
                <Link href={keep({})} className="font-semibold text-accent hover:text-fg">
                  show all campaigns
                </Link>
              </>
            )}
          </span>
        </div>
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          <li aria-hidden className="hidden grid-cols-[minmax(0,2.6fr)_repeat(4,minmax(0,1fr))] gap-3 px-5 pt-4 pb-2 font-display text-[12px] font-semibold text-muted lg:grid">
            <span>Clip</span>
            <span className="text-right">Views</span>
            <span className="text-right">Likes</span>
            <span className="text-right">Paid</span>
            <span className="text-right">Review</span>
          </li>
          {clips.map((c) => {
            const wait = hoursBetween(c.posted_at, c.reviewed_at);
            return (
              <li key={c.id} className="grid grid-cols-2 items-center gap-x-3 gap-y-2 px-5 py-3.5 text-sm lg:grid-cols-[minmax(0,2.6fr)_repeat(4,minmax(0,1fr))]">
                <span className="col-span-2 flex min-w-0 items-start gap-3 lg:col-span-1">
                  {ICON[c.platform] && (
                    <svg viewBox="0 0 24 24" className="mt-1 h-3.5 w-3.5 shrink-0 text-muted" aria-label={c.platform}>
                      <path d={ICON[c.platform]} fill="currentColor" />
                    </svg>
                  )}
                  <span className="min-w-0">
                    <a href={c.link} target="_blank" rel="noreferrer" className="block truncate transition-colors hover:text-accent">
                      {c.title || c.link.replace(/^https?:\/\/(www\.)?/, "")}
                    </a>
                    <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <StatusDot status={c.status} />
                        {statusLabel(c.status)}
                      </span>
                      {many && !campaign && <span>{c.campaign_name}</span>}
                      <span>{day(c.posted_at)}</span>
                      {c.deleted && <span className="rounded-full bg-red-500/15 px-1.5 text-[11px] font-semibold text-red-300">Deleted</span>}
                      {c.payout_hold > 0 && <span className="rounded-full bg-amber-400/15 px-1.5 text-[11px] font-semibold text-amber-200">{money(c.payout_hold, sym)} held</span>}
                    </span>
                  </span>
                </span>
                <Cell label="Views" value={compact(c.views)} strong />
                <Cell label="Likes" value={compact(c.likes)} muted />
                <Cell label="Paid" value={money(c.paid, sym)} />
                <Cell label="Reviewed" value={wait === null ? "Not yet" : `after ${duration(wait)}`} muted small />
              </li>
            );
          })}
          {clips.length === 0 && <li className="px-6 py-12 text-center text-[15px] text-muted">No clips.</li>}
        </ul>
      </section>
    </div>
  );
}

function Cell({ label, value, strong, muted, small }: { label: string; value: string; strong?: boolean; muted?: boolean; small?: boolean }) {
  return (
    <span className="min-w-0 lg:text-right">
      <span className="block text-[11px] text-muted lg:hidden">{label}</span>
      <span className={`block truncate tabular-nums ${strong ? "font-display font-semibold" : ""} ${muted ? "text-muted" : ""} ${small ? "text-[12px]" : ""}`}>
        <Odometer value={value} />
      </span>
    </span>
  );
}
