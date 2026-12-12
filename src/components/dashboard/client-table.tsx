"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ago, compact, cpmLabel, money, full } from "@/lib/dashboard/format";
import { TILE } from "./styles";
import { Odometer } from "@/components/ui/odometer";

export type ClientRow = {
  id: string;
  name: string;
  email: string | null;
  active: boolean;
  campaigns: number;
  liveCampaigns: number;
  views: number;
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
          <svg viewBox="0 0 16 16" aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search clients"
            className="h-10 w-full rounded-full bg-white/[0.05] pr-4 pl-9 text-[14px] ring-1 ring-inset ring-white/[0.05] outline-none transition-shadow placeholder:text-muted focus:ring-accent/60"
          />
        </label>
        <div className="flex items-center gap-4">
          <p className="text-[13px] text-muted">
            {shown.length} of {rows.length} clients
          </p>
          {action}
        </div>
      </div>

      <div className={`mt-5 overflow-hidden ${TILE}`}>
        <div className={`hidden gap-4 px-6 pt-5 pb-3 font-display text-[12px] font-semibold text-muted lg:grid ${COLS}`}>
          <span>Client</span>
          <span className="text-right">Views</span>
          <span className="text-right">Clips</span>
          <span className="text-right">Spend</span>
          <span className="text-right">CPM</span>
          <span className="text-right">Last clip</span>
        </div>
        <ul className="divide-y divide-white/[0.05]">
          {shown.map((r) => (
            <li key={r.id}>
              <Link
                href={`/app/admin/client/${r.id}?range=${range}`}
                className={`group grid grid-cols-3 gap-x-4 gap-y-3 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:px-6 ${COLS} lg:items-center`}
              >
                <span className="col-span-3 flex min-w-0 items-center gap-3 lg:col-span-1">
                  <span
                    aria-hidden
                    className={`h-2 w-2 shrink-0 rounded-full ${r.liveCampaigns > 0 && r.active ? "bg-accent" : "bg-white/15"}`}
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[15px] font-semibold">{r.name}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {r.liveCampaigns} live of {r.campaigns} campaign{r.campaigns === 1 ? "" : "s"}
                    </span>
                  </span>
                </span>
                <Cell label="Views" value={compact(r.views)} title={full(r.views)} />
                <Cell label="Clips" value={full(r.clips)} desktopOnly />
                <Cell label="Spend" value={money(r.spend, r.symbol)} />
                <Cell label="CPM" value={cpmLabel(r.cpm, r.symbol)} />
                <Cell label="Last clip" value={ago(r.lastActivity)} muted desktopOnly />
              </Link>
            </li>
          ))}
          {shown.length === 0 && <li className="px-6 py-12 text-center text-[14px] text-muted">No client matches that search.</li>}
        </ul>
      </div>
    </div>
  );
}

function Cell({ label, value, title, muted = false, desktopOnly = false }: { label: string; value: string; title?: string; muted?: boolean; desktopOnly?: boolean }) {
  return (
    <span className={`min-w-0 lg:text-right ${desktopOnly ? "hidden lg:block" : ""}`} title={title}>
      <span className="block text-[12px] text-muted lg:hidden">{label}</span>
      <span className={`mt-0.5 block truncate tabular-nums lg:mt-0 ${muted ? "text-[14px] text-muted" : "font-display text-[15px] font-semibold"}`}>{muted ? value : <Odometer value={value} />}</span>
    </span>
  );
}
