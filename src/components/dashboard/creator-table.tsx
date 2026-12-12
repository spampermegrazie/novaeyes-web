"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { siInstagram, siTiktok, siYoutubeshorts } from "simple-icons";
import { Odometer } from "@/components/ui/odometer";
import { cpm as cpmOf } from "@/lib/dashboard/cpm";
import { duration } from "@/lib/dashboard/duration";
import { ago, compact, cpmLabel, full, money } from "@/lib/dashboard/format";
import { TILE } from "./styles";

// Every creator (clipper) in the picked scope, sortable by any column, searchable. A row opens the
// creator. Flags: clips the creator deleted after posting, money held back from payout.

export type CreatorTableRow = {
  creator: string;
  clips: number;
  approved: number;
  rejected: number;
  pending: number;
  deleted: number;
  views: number;
  approved_views: number;
  paid: number;
  hold: number;
  last_at: string | null;
  review_hours: number | null;
  platforms: string[];
};

const ICON: Record<string, string> = { tiktok: siTiktok.path, instagram: siInstagram.path, youtube: siYoutubeshorts.path };

type Key = "creator" | "clips" | "approval" | "views" | "approved_views" | "paid" | "cpm" | "review" | "last";
const COLS: { key: Key; label: string; title?: string }[] = [
  { key: "creator", label: "Creator" },
  { key: "clips", label: "Clips", title: "Submitted" },
  { key: "approval", label: "Approval", title: "Approved of the clips reviewed" },
  { key: "views", label: "Views", title: "All views" },
  { key: "approved_views", label: "Approved views" },
  { key: "paid", label: "Paid" },
  { key: "cpm", label: "CPM", title: "Paid per 1,000 approved views" },
  { key: "review", label: "Review", title: "Median time to review" },
  { key: "last", label: "Last clip" },
];
const GRID = "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,1fr)]";
const PAGE = 50;

const approval = (r: CreatorTableRow) => (r.approved + r.rejected > 0 ? (r.approved / (r.approved + r.rejected)) * 100 : null);

export function CreatorTable({
  rows,
  symbol,
  query = "",
  limit,
  emptyText = "No creators in this range.",
}: {
  rows: CreatorTableRow[];
  symbol: string;
  /** Kept on the creator links, e.g. ?client=... so the creator page stays on this client. */
  query?: string;
  /** Show only the first rows, without search (for a short list on another page). */
  limit?: number;
  emptyText?: string;
}) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "approved_views", dir: -1 });
  const [count, setCount] = useState(PAGE);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const value = (r: CreatorTableRow): number | string => {
      switch (sort.key) {
        case "creator":
          return r.creator.toLowerCase();
        case "approval":
          return approval(r) ?? -1;
        case "cpm":
          return cpmOf(r.paid, r.approved_views) ?? Number.MAX_SAFE_INTEGER * (sort.dir === -1 ? -1 : 1);
        case "review":
          return r.review_hours ?? Number.MAX_SAFE_INTEGER * (sort.dir === -1 ? -1 : 1);
        case "last":
          return r.last_at ?? "";
        default:
          return r[sort.key];
      }
    };
    const list = (s ? rows.filter((r) => r.creator.toLowerCase().includes(s)) : rows).slice();
    list.sort((a, b) => {
      const x = value(a);
      const y = value(b);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir || a.creator.localeCompare(b.creator);
    });
    return list;
  }, [rows, q, sort]);
  const visible = shown.slice(0, limit ?? count);

  const by = (key: Key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === "creator" ? 1 : -1 }));

  return (
    <div className="space-y-4">
      {!limit && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative block w-full max-w-xs">
            <span className="sr-only">Search creators</span>
            <svg viewBox="0 0 16 16" aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="7" cy="7" r="4.5" />
              <path d="m10.5 10.5 3 3" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search creators"
              className="h-10 w-full rounded-full bg-white/[0.035] pr-4 pl-9 text-[14px] ring-1 ring-white/[0.05] outline-none ring-inset placeholder:text-muted focus:ring-accent/60"
            />
          </label>
          <span className="text-[13px] text-muted">
            {q ? `${shown.length} of ${rows.length}` : rows.length} creators
          </span>
        </div>
      )}

      <div className={`${TILE} overflow-hidden`}>
        <div role="row" className={`hidden gap-3 px-5 pt-4 pb-2 font-display text-[12px] font-semibold text-muted lg:grid ${GRID}`}>
          {COLS.map((c, i) => (
            <button
              key={c.key}
              type="button"
              title={c.title}
              onClick={() => by(c.key)}
              className={`flex items-center gap-1 whitespace-nowrap transition-colors hover:text-fg ${i ? "justify-end" : ""} ${sort.key === c.key ? "text-fg" : ""}`}
            >
              {c.label}
              {sort.key === c.key && <span aria-hidden>{sort.dir === -1 ? "↓" : "↑"}</span>}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="px-6 py-12 text-center text-[15px] text-muted">{emptyText}</p>
        ) : (
          <ul className="divide-y divide-white/[0.05]">
            {visible.map((r) => {
              const ap = approval(r);
              const c = cpmOf(r.paid, r.approved_views);
              return (
                <li key={r.creator}>
                  <Link href={`/app/admin/creators/${encodeURIComponent(r.creator)}${query}`} className={`grid grid-cols-4 items-center gap-x-3 gap-y-2.5 px-5 py-3.5 text-sm transition-colors hover:bg-white/[0.03] ${GRID}`}>
                    <span className="col-span-4 min-w-0 lg:col-span-1">
                      <span className="flex items-center gap-2">
                        <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.07] font-display text-[13px] font-bold uppercase">
                          {r.creator.charAt(0)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-display font-semibold">{r.creator}</span>
                          <span className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
                            {r.platforms.filter((p) => ICON[p]).map((p) => (
                              <svg key={p} viewBox="0 0 24 24" className="h-3 w-3" aria-label={p}>
                                <path d={ICON[p]} fill="currentColor" />
                              </svg>
                            ))}
                            {r.deleted > 0 && <span className="rounded-full bg-red-500/15 px-1.5 text-[11px] font-semibold text-red-300">{r.deleted} deleted</span>}
                            {r.hold >= 1 && <span className="rounded-full bg-amber-400/15 px-1.5 text-[11px] font-semibold text-amber-200">{money(r.hold, symbol)} held</span>}
                          </span>
                        </span>
                      </span>
                    </span>
                    <Cell label="Clips" value={full(r.clips)} sub={r.pending > 0 ? `${full(r.pending)} pending` : undefined} subDesktop />
                    <Cell label="Approval" value={ap === null ? "n/a" : `${Math.round(ap)}%`} tone={ap !== null && ap < 30 && r.approved + r.rejected >= 5 ? "warn" : undefined} />
                    <Cell label="Views" value={compact(r.views)} muted desktopOnly />
                    <Cell label="Approved" value={compact(r.approved_views)} strong />
                    <Cell label="Paid" value={money(r.paid, symbol)} />
                    <Cell label="CPM" value={cpmLabel(c, symbol)} muted desktopOnly />
                    <Cell label="Review" value={duration(r.review_hours)} muted desktopOnly />
                    <Cell label="Last clip" value={ago(r.last_at)} muted desktopOnly />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {!limit && shown.length > visible.length && (
        <div className="flex justify-center">
          <button type="button" onClick={() => setCount((c) => c + PAGE)} className="rounded-full bg-white/[0.06] px-4 py-2 font-display text-[13px] font-semibold text-fg ring-1 ring-white/[0.06] transition-colors ring-inset hover:bg-white/[0.1]">
            Show {Math.min(PAGE, shown.length - visible.length)} more
          </button>
        </div>
      )}
    </div>
  );
}

function Cell({
  label,
  value,
  sub,
  muted,
  strong,
  tone,
  desktopOnly,
  subDesktop,
}: {
  label: string;
  value: string;
  sub?: string;
  muted?: boolean;
  strong?: boolean;
  tone?: "warn";
  /** Left out of the compact phone card. */
  desktopOnly?: boolean;
  subDesktop?: boolean;
}) {
  return (
    <span className={`min-w-0 lg:text-right ${desktopOnly ? "hidden lg:block" : ""}`}>
      <span className="block text-[11px] text-muted lg:hidden">{label}</span>
      <span className={`block truncate tabular-nums ${strong ? "font-display font-semibold" : ""} ${tone === "warn" ? "text-amber-300" : muted ? "text-muted" : ""}`}>
        <Odometer value={value} />
      </span>
      {sub && <span className={`text-[11px] text-muted ${subDesktop ? "hidden lg:block" : "block"}`}>{sub}</span>}
    </span>
  );
}
