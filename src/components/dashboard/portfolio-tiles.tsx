import Link from "next/link";
import type { ReactNode } from "react";
import { money } from "@/lib/dashboard/format";
import type { Quiet, RunningOut } from "@/lib/dashboard/portfolio";
import { Odometer } from "@/components/ui/odometer";
import { TILE } from "./styles";

// The admin home's attention lists: budgets about to run out (who to talk to about topping up) and
// clients whose clipping has gone quiet.

function ListTile({ title, note, empty, children, className = "" }: { title: string; note: string; empty: string; children: ReactNode[]; className?: string }) {
  return (
    <section className={`${TILE} min-w-0 p-6 sm:p-7 ${className}`}>
      <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1 text-[13px] text-muted">{note}</p>
      {children.length === 0 ? <p className="mt-6 text-[14px] text-muted">{empty}</p> : <ul className="mt-4 -mb-2">{children}</ul>}
    </section>
  );
}

const ROW = "-mx-3 block rounded-2xl px-3 py-3 transition-colors hover:bg-white/[0.03]";

export function RunningOutTile({ rows, nameOf, symbolFor, className }: { rows: RunningOut[]; nameOf: Map<string, string>; symbolFor: (id: string) => string; className?: string }) {
  return (
    <ListTile title="Budgets running out" note="Live campaigns that run out within 3 weeks at the last 2 weeks' pace." empty="No budget runs out in the next 3 weeks." className={className}>
      {rows.map(({ campaign: c, left, daysLeft }) => {
        const used = Math.min(100, (c.spend / c.budget) * 100);
        const done = daysLeft === 0;
        const sym = symbolFor(c.client_id);
        return (
          <li key={c.campaign_id} className="border-t border-white/[0.05] first:border-t-0">
            <Link href={`/app/admin/client/${c.client_id}/campaigns/${c.campaign_id}`} className={ROW}>
              <span className="flex items-baseline justify-between gap-4">
                <span className="min-w-0">
                  <span className="block truncate font-display text-[14px] font-semibold">{c.name}</span>
                  <span className="block truncate text-[13px] text-muted">{nameOf.get(c.client_id) ?? "Client"}</span>
                </span>
                <span className="shrink-0 text-right text-[13px]">
                  <span className={`block font-display font-semibold ${done ? "text-amber-300" : ""}`}>
                    {done ? "Used up" : <><Odometer value={String(Math.max(1, Math.round(daysLeft ?? 0)))} /> day{Math.round(daysLeft ?? 0) === 1 ? "" : "s"} left</>}
                  </span>
                  <span className="block text-muted tabular-nums">
                    {left < 0 ? <>over by <Odometer value={money(-left, sym)} /></> : <><Odometer value={money(left, sym)} /> left</>}
                  </span>
                </span>
              </span>
              <span className="mt-2.5 block h-1 overflow-hidden rounded-full bg-white/[0.07]">
                <span className={`block h-full rounded-full ${done ? "bg-amber-300" : "bg-accent"}`} style={{ width: `${used}%` }} />
              </span>
            </Link>
          </li>
        );
      })}
    </ListTile>
  );
}

export function QuietTile({ rows, nameOf, className }: { rows: Quiet[]; nameOf: Map<string, string>; className?: string }) {
  return (
    <ListTile title="Gone quiet" note="Clients with live campaigns and no new clip in 3 days or more." empty="Every live client had a clip in the last 3 days." className={className}>
      {rows.map((q) => (
        <li key={q.clientId} className="border-t border-white/[0.05] first:border-t-0">
          <Link href={`/app/admin/client/${q.clientId}`} className={`${ROW} flex items-baseline justify-between gap-4`}>
            <span className="min-w-0">
              <span className="block truncate font-display text-[14px] font-semibold">{nameOf.get(q.clientId) ?? "Client"}</span>
              <span className="block text-[13px] text-muted">
                {q.live} live campaign{q.live === 1 ? "" : "s"}
              </span>
            </span>
            <span className="shrink-0 text-right text-[13px]">
              {q.days === null ? (
                <span className="font-display font-semibold text-amber-300">No clips yet</span>
              ) : (
                <>
                  <span className={`block font-display font-semibold ${q.days >= 7 ? "text-amber-300" : ""}`}>
                    <Odometer value={String(q.days)} /> days
                  </span>
                  <span className="block text-muted">since the last clip</span>
                </>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ListTile>
  );
}
