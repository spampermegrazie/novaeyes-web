import Link from "next/link";
import type { ReactNode } from "react";
import { siInstagram, siTiktok, siYoutubeshorts } from "simple-icons";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand";
import type { Submission } from "@/lib/dashboard/client-data";
import type { CampaignRollup, DailyRow } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { cpm as cpmOf, targetOf } from "@/lib/dashboard/cpm";
import type { RangeId } from "@/lib/dashboard/range";
import { TILE } from "./styles";
import { Odometer } from "@/components/ui/odometer";

// The smaller tiles of the client overview. Server-rendered; the views tile is in views-hero.tsx.

export const PLATFORMS = [
  { id: "tiktok", label: "TikTok", icon: siTiktok.path, cls: "bg-accent" },
  { id: "instagram", label: "Instagram", icon: siInstagram.path, cls: "bg-[#8b8ff7]" },
  { id: "youtube", label: "YouTube", icon: siYoutubeshorts.path, cls: "bg-[#9fd3ff]" },
] as const;
type PlatformId = (typeof PLATFORMS)[number]["id"];

function TileHead({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
      {aside && <div className="text-[13px] text-muted">{aside}</div>}
    </div>
  );
}

function TileLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-display text-[13px] font-semibold text-accent transition-colors hover:text-[#7fb2ff]">
      {children}
    </Link>
  );
}

/** One number. With href the whole tile is a link. size lg is for a page's headline figures. */
export function Metric({
  label,
  value,
  sub,
  href,
  title,
  size = "md",
  className = "",
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  href?: string;
  title?: string;
  size?: "md" | "lg";
  className?: string;
}) {
  const big = size === "lg";
  const body = (
    <>
      <p className="font-display text-[13px] font-semibold text-muted">{label}</p>
      <p
        className={`mt-auto pt-6 font-display leading-none font-bold tabular-nums ${big ? "text-[2.5rem] tracking-[-0.045em] sm:text-[3.25rem]" : "text-[1.75rem] tracking-[-0.035em] sm:text-[2.125rem]"}`}
        title={title}
      >
        <Odometer value={value} />
      </p>
      {sub && <p className="mt-2 line-clamp-2 min-h-[2lh] text-[13px] leading-snug text-muted">{sub}</p>}
    </>
  );
  const cls = `${TILE} flex ${big ? "min-h-44 p-6 sm:p-7" : "min-h-40 p-5 sm:p-6"} min-w-0 flex-col ${className}`;
  return href ? (
    <Link href={href} className={`${cls} transition-colors hover:bg-white/[0.055]`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function bucketKey(day: string, by: "day" | "week" | "month") {
  if (by === "day") return day;
  if (by === "month") return day.slice(0, 7);
  const d = new Date(`${day}T00:00:00Z`);
  return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
}

function bucketLabel(key: string, by: "day" | "week" | "month") {
  const d = new Date(by === "month" ? `${key}-01T00:00:00Z` : `${key}T00:00:00Z`);
  return by === "month"
    ? d.toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** Views per day (week or month on All), stacked by platform. now: request time, so rendering stays pure. */
export function DailyViews({ rows, range, now, className = "" }: { rows: DailyRow[]; range: RangeId; now: number; className?: string }) {
  const days = [...new Set(rows.map((r) => r.day))].sort();
  const span = days.length ? (Date.parse(days[days.length - 1]) - Date.parse(days[0])) / 864e5 : 0;
  const by: "day" | "week" | "month" = range === "all" ? (span > 200 ? "month" : span > 45 ? "week" : "day") : "day";

  type B = { key: string; label: string } & Record<PlatformId, number>;
  const map = new Map<string, B>();
  if (range !== "all") {
    const n = range === "30d" ? 30 : 7;
    for (let i = n - 1; i >= 0; i--) {
      const key = new Date(now - i * 864e5).toISOString().slice(0, 10);
      map.set(key, { key, label: bucketLabel(key, "day"), tiktok: 0, instagram: 0, youtube: 0 });
    }
  }
  for (const r of rows) {
    const key = bucketKey(r.day, by);
    const b = map.get(key) ?? { key, label: bucketLabel(key, by), tiktok: 0, instagram: 0, youtube: 0 };
    b[r.platform] += r.views;
    map.set(key, b);
  }
  const buckets = [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
  const sumOf = (b: B) => b.tiktok + b.instagram + b.youtube;
  const max = Math.max(1, ...buckets.map(sumOf));
  const total = buckets.reduce((s, b) => s + sumOf(b), 0);

  return (
    <section className={`${TILE} min-w-0 p-6 sm:p-7 ${className}`}>
      <TileHead title={`Views per ${by}`} aside={total > 0 ? <>Best <Odometer value={compact(max)} /></> : undefined} />
      {total === 0 ? (
        <p className="flex h-32 items-center text-[14px] text-muted">Nothing posted in this range.</p>
      ) : (
        <>
          <div className="mt-6 flex h-32 items-end gap-[3px]" role="img" aria-label={`Views per ${by}, ${full(total)} in total`}>
            {buckets.map((b) => {
              const t = sumOf(b);
              return (
                <div key={b.key} title={`${b.label}: ${full(t)} views`} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div className="flex flex-col-reverse overflow-hidden rounded-[4px]" style={{ height: `${Math.max(t > 0 ? 3 : 0, (t / max) * 100)}%` }}>
                    {PLATFORMS.map((p) => (b[p.id] > 0 ? <div key={p.id} className={p.cls} style={{ height: `${(b[p.id] / t) * 100}%` }} /> : null))}
                  </div>
                  {t === 0 && <div className="h-[3px] rounded-full bg-white/[0.06]" />}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex justify-between text-[12px] text-muted tabular-nums">
            <span>{buckets[0]?.label}</span>
            <span>{buckets[buckets.length - 1]?.label}</span>
          </div>
        </>
      )}
    </section>
  );
}

/** Where the views came from, by platform. */
export function PlatformSplit({ rows, className = "" }: { rows: DailyRow[]; className?: string }) {
  const totals = PLATFORMS.map((p) => ({ ...p, views: rows.filter((r) => r.platform === p.id).reduce((s, r) => s + r.views, 0) }));
  const sum = totals.reduce((s, p) => s + p.views, 0);
  return (
    <section className={`${TILE} min-w-0 p-6 sm:p-7 ${className}`}>
      <TileHead title="Platforms" />
      {sum === 0 ? (
        <p className="mt-4 text-[14px] text-muted">No views in this range.</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {totals.map((p) => {
            const share = pct(p.views, sum) ?? 0;
            return (
              <li key={p.id} className="flex items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                    <path d={p.icon} fill="currentColor" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3 text-[14px]">
                    <span>{p.label}</span>
                    <span className="tabular-nums">
                      <Odometer value={compact(p.views)} className="font-display font-semibold" />
                      <Odometer value={`${share}%`} className="ml-2 text-[13px] text-muted" />
                    </span>
                  </span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <span className={`block h-full rounded-full ${p.cls}`} style={{ width: `${share}%` }} />
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const PLATFORM_ICON: Record<string, string> = { tiktok: siTiktok.path, instagram: siInstagram.path, youtube: siYoutubeshorts.path };

/** The best approved clips, as small vertical frames that open the post. */
export function TopClips({ clips, allHref, className = "" }: { clips: Submission[]; allHref?: string; className?: string }) {
  return (
    <section className={`${TILE} flex min-w-0 flex-col p-6 sm:p-7 ${className}`}>
      <TileHead title="Top clips" aside={allHref ? <TileLink href={allHref}>All clips</TileLink> : undefined} />
      {clips.length === 0 ? (
        <p className="mt-4 text-[14px] text-muted">No approved clips yet.</p>
      ) : (
        <ul className="-mx-6 mt-5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-6 [scrollbar-width:none] sm:-mx-7 sm:px-7 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {clips.map((s, i) => (
            <li key={s.id} className="w-[38%] shrink-0 snap-start md:w-auto md:min-w-0">
              <a
                href={s.link}
                target="_blank"
                rel="noreferrer"
                className="group relative block aspect-[9/16] overflow-hidden rounded-2xl bg-black ring-1 ring-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {s.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : s.video_url ? (
                  <video src={`${s.video_url}#t=0.5`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center">
                    <svg viewBox={MARK_VIEWBOX} className="h-4 w-auto opacity-25" aria-hidden>
                      <path fillRule="evenodd" d={MARK_PATH} fill="var(--fg)" />
                    </svg>
                  </span>
                )}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
                <span className="absolute top-2.5 left-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 font-display text-[11px] font-bold backdrop-blur-md">{i + 1}</span>
                <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                  <Odometer value={compact(s.views)} className="font-display text-[15px] leading-none font-bold sm:text-[1.125rem]" />
                  {PLATFORM_ICON[s.platform] && (
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 opacity-80" aria-label={s.platform}>
                      <path d={PLATFORM_ICON[s.platform]} fill="currentColor" />
                    </svg>
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Campaigns as quiet rows: views against the goal, spend against the budget, CPM. */
/** base: where this client's pages live (the admin workspace or the client portal). */
function RowLink({ href, className, children }: { href?: string; className: string; children: ReactNode }) {
  return href ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

/** Without base (a shared view) the rows link nowhere; with money off they leave out spend and CPM. */
export function CampaignRows({
  campaigns,
  symbol,
  base,
  money: showMoney = true,
  goals = true,
  className = "",
}: {
  campaigns: CampaignRollup[];
  symbol: string;
  base?: string;
  money?: boolean;
  /** Off (a shared view without goals): views only, no goal or progress bar. */
  goals?: boolean;
  className?: string;
}) {
  const live = campaigns.filter((c) => c.is_active).length;
  const grid = showMoney ? "md:grid-cols-[auto_minmax(0,1.3fr)_minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.6fr)]" : "md:grid-cols-[auto_minmax(0,1.3fr)_minmax(0,1.6fr)]";
  return (
    <section className={`${TILE} min-w-0 p-6 sm:p-7 ${className}`}>
      <TileHead title="Campaigns" aside={base ? <TileLink href={`${base}/campaigns`}>All campaigns</TileLink> : undefined} />
      <p className="mt-1 text-[13px] text-muted">
        {campaigns.length} in total, {live} live. All time.
      </p>
      {campaigns.length === 0 ? (
        <p className="mt-6 text-[14px] text-muted">No campaigns yet.</p>
      ) : (
        <ul className="mt-5 -mb-2">
          {campaigns.map((c) => {
            const cpm = cpmOf(c.spend, c.verified_views);
            const goal = c.goal_views > 0 ? pct(c.views, c.goal_views) : null;
            return (
              <li key={c.campaign_id} className="border-t border-white/[0.05] first:border-t-0">
                <RowLink
                  href={base ? `${base}/campaigns/${c.campaign_id}` : undefined}
                  className={`-mx-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-2xl px-3 py-3.5 transition-colors ${base ? "hover:bg-white/[0.03]" : ""} ${grid}`}
                >
                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white/[0.06]">
                    {c.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center">
                        <svg viewBox={MARK_VIEWBOX} className="h-2.5 w-auto opacity-40" aria-hidden>
                          <path fillRule="evenodd" d={MARK_PATH} fill="var(--fg)" />
                        </svg>
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[15px] font-semibold">{c.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
                      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${c.is_active ? "bg-accent" : "bg-muted/60"}`} />
                      {c.is_active ? "Live" : "Ended"}
                      {c.manual && <span>, entered by hand</span>}
                    </span>
                  </span>
                  <span className="col-span-2 min-w-0 md:col-span-1">
                    <span className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="font-display font-semibold tabular-nums" title={full(c.views)}>
                        <Odometer value={compact(c.views)} /> <span className="font-sans font-normal text-muted">views</span>
                      </span>
                      {goals && <span className="text-muted tabular-nums">{goal !== null ? <Odometer value={`${goal}% of ${compact(c.goal_views)}`} /> : "No goal"}</span>}
                    </span>
                    {goals && (
                      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                        <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(goal ?? 0, 100)}%` }} />
                      </span>
                    )}
                  </span>
                  {showMoney && (
                  <span className="col-span-2 flex gap-8 md:contents">
                    <span className="text-[13px] md:text-right">
                      <span className="block text-muted md:hidden">Spend</span>
                      <Odometer value={money(c.spend, symbol)} className="font-display font-semibold" />
                      {c.budget > 0 && <span className="block text-muted tabular-nums">of <Odometer value={money(c.budget, symbol)} /></span>}
                    </span>
                    <span className="text-[13px] md:text-right">
                      <span className="block text-muted md:hidden">CPM</span>
                      <Odometer value={cpmLabel(cpm, symbol)} className="font-display font-semibold" />
                      {targetOf(c) > 0 && (
                          <span className={`block tabular-nums ${cpm !== null && cpm > targetOf(c) ? "text-amber-300" : "text-muted"}`}>
                            target <Odometer value={cpmLabel(targetOf(c), symbol)} />
                          </span>
                        )}
                    </span>
                  </span>
                  )}
                </RowLink>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
