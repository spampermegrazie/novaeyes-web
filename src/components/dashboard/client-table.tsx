"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ago, compact, cpmLabel, money, full } from "@/lib/dashboard/format";

export type ClientRow = {
  id: string;
  name: string;
  email: string | null;
  active: boolean;
  campaigns: number;
  liveCampaigns: number;
  verified: number;
  clips: number;
  spend: number;
  cpm: number | null;
  lastActivity: string | null;
  symbol: string;
};

const COLS = "lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)]";

export function ClientTable({ rows, range, action }: { rows: ClientRow[]; range: string; action?: ReactNode }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? rows.filter((r) => r.name.toLowerCase().includes(s) || (r.email ?? "").toLowerCase().includes(s)) : rows;
  }, [q, rows]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="relative w-full max-w-xs">
          <span className="sr-only">Search clients</span>
          <svg viewBox="0 0 16 16" aria-hidden className="pointer-events-none absolute top-1/2 left-0 h-3.5 w-3.5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search clients"
            className="w-full border-b border-line bg-transparent py-2.5 pl-6 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>
        <div className="flex items-center gap-4">
          <p className="text-xs text-muted">
            {shown.length} of {rows.length} clients
          </p>
          {action}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line">
        <div className={`hidden gap-4 border-b border-line bg-bg-raised/40 px-6 py-3 font-label text-[9px] tracking-[0.14em] text-muted uppercase lg:grid ${COLS}`}>
          <span>Client</span>
          <span className="text-right">Verified views</span>
          <span className="text-right">Clips</span>
          <span className="text-right">Spend</span>
          <span className="text-right">CPM</span>
          <span className="text-right">Last clip</span>
        </div>
        <ul className="divide-y divide-line">
          {shown.map((r) => (
            <li key={r.id}>
              <Link
                href={`/app/admin/client/${r.id}?range=${range}`}
                className={`group grid grid-cols-3 gap-x-4 gap-y-3 px-5 py-4 transition-colors hover:bg-white/[0.025] sm:px-6 sm:py-5 ${COLS} lg:items-center`}
              >
                <span className="col-span-3 flex min-w-0 items-center gap-3 lg:col-span-1">
                  <span
                    aria-hidden
                    className={`h-2 w-2 shrink-0 rounded-full ${r.liveCampaigns > 0 && r.active ? "bg-accent shadow-[0_0_8px_rgb(var(--glow)/0.9)]" : "bg-muted/40"}`}
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-display font-semibold transition-colors group-hover:text-accent">{r.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {r.liveCampaigns} live of {r.campaigns} campaign{r.campaigns === 1 ? "" : "s"}
                      {r.email ? ` · ${r.email}` : ""}
                    </span>
                  </span>
                </span>
                <Cell label="Verified views" value={compact(r.verified)} title={full(r.verified)} />
                <Cell label="Clips" value={full(r.clips)} desktopOnly />
                <Cell label="Spend" value={money(r.spend, r.symbol)} />
                <Cell label="CPM" value={cpmLabel(r.cpm, r.symbol)} />
                <Cell label="Last clip" value={ago(r.lastActivity)} muted desktopOnly />
              </Link>
            </li>
          ))}
          {shown.length === 0 && <li className="px-6 py-10 text-center text-sm text-muted">No client matches that search.</li>}
        </ul>
      </div>
    </div>
  );
}

function Cell({ label, value, title, muted = false, desktopOnly = false }: { label: string; value: string; title?: string; muted?: boolean; desktopOnly?: boolean }) {
  return (
    <span className={`min-w-0 lg:text-right ${desktopOnly ? "hidden lg:block" : ""}`} title={title}>
      <span className="block font-label text-[8px] tracking-[0.14em] text-muted uppercase lg:hidden">{label}</span>
      <span className={`mt-1 block truncate tabular-nums lg:mt-0 ${muted ? "text-sm text-muted" : "font-display font-semibold"}`}>{value}</span>
    </span>
  );
}
