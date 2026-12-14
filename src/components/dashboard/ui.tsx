import Link from "next/link";
import type { ReactNode } from "react";
import { TILE } from "./styles";
import { Odometer } from "@/components/ui/odometer";
import { vsTarget } from "@/lib/dashboard/cpm";
import { cpmLabel } from "@/lib/dashboard/format";

// Building blocks for dashboard pages, in the website's type: Manrope for titles, numbers and labels,
// Inter for text. One surface (the tile), sentence-case labels, the blue accent kept for data.

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-display text-[13px] font-semibold text-muted ${className}`}>{children}</p>;
}

export function PageTitle({ title, muted, aside }: { title: ReactNode; muted?: ReactNode; aside?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
      <div className="min-w-0">
        <h1 className="text-[2rem] leading-tight tracking-[-0.03em] text-balance break-words sm:text-[2.5rem]">{title}</h1>
        {muted && <p className="mt-2 max-w-xl text-[15px] text-muted">{muted}</p>}
      </div>
      {aside}
    </div>
  );
}

/** A tile. title and action sit on one line at the top; children fill the rest. */
export function Tile({
  title,
  action,
  children,
  className = "",
  pad = "p-6 sm:p-7",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  pad?: string;
}) {
  return (
    <section className={`${TILE} relative min-w-0 ${pad} ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export type Stat = { label: string; value: string; sub?: ReactNode; accent?: boolean };

/** Numbers as separate tiles: label, big figure, one line of context. */
export function StatGrid({ stats, cols = "grid-cols-2 lg:grid-cols-4", className = "" }: { stats: Stat[]; cols?: string; className?: string }) {
  return (
    <dl className={`grid gap-3 ${cols} ${className}`}>
      {stats.map((s) => (
        <div key={s.label} className={`${TILE} min-w-0 p-5 sm:p-6`}>
          <dt className="font-display text-[13px] font-semibold text-muted">{s.label}</dt>
          <dd className={`mt-2 font-display text-[1.75rem] leading-none font-bold tracking-[-0.03em] tabular-nums sm:text-[2rem] ${s.accent ? "text-fg" : ""}`}>
            <Odometer value={s.value} />
          </dd>
          {s.sub && <dd className="mt-2.5 text-[13px] leading-snug text-muted">{s.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** A progress line. The label shows the real percentage (it can pass 100); the fill stops at full. */
export function Meter({ label, value, of, pctValue, tone = "accent" }: { label: string; value: string; of?: string; pctValue: number | null; tone?: "accent" | "muted" | "warn" }) {
  const fill = pctValue === null ? 0 : Math.min(pctValue, 100);
  const color = tone === "warn" ? "bg-amber-400" : tone === "muted" ? "bg-white/45" : "bg-accent";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span className="text-muted">{label}</span>
        <span className="tabular-nums">
          <Odometer value={value} className="font-display font-semibold text-fg" />
          {of && (
            <span className="text-muted">
              {" "}of <Odometer value={of} />
            </span>
          )}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]" role="img" aria-label={pctValue === null ? label : `${label}: ${pctValue}%`}>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${fill}%` }} />
      </div>
    </div>
  );
}

export function Pill({ children, on = false, overlay = false }: { children: ReactNode; on?: boolean; overlay?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-display text-[12px] leading-none font-semibold whitespace-nowrap ${
        overlay ? "bg-black/55 text-fg backdrop-blur-md" : on ? "bg-accent/15 text-fg" : "bg-white/[0.06] text-muted"
      }`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${on ? "bg-accent" : "bg-muted/70"}`} />
      {children}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className={`${TILE} px-6 py-12 text-center text-[15px] text-muted`}>{children}</p>;
}

/**
 * CPM against its target, for under a CPM figure: how far under or over, in blue when under (good) and
 * amber when over. Without a target it says what CPM is.
 */
export function TargetNote({ cpm, target, symbol }: { cpm: number | null; target: number | null; symbol: string }) {
  if (!target || target <= 0) return <>Per 1,000 approved views</>;
  const v = vsTarget(cpm, target);
  if (!v)
    return (
      <>
        Target <Odometer value={cpmLabel(target, symbol)} />
      </>
    );
  const p = Math.round(Math.abs(v.diff));
  const tone = v.under ? "text-accent" : "text-amber-300";
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5">
      <span className={`inline-flex items-center gap-1.5 font-semibold ${tone}`}>
        <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${v.under ? "bg-accent" : "bg-amber-300"}`} />
        {p === 0 ? (
          "On target"
        ) : (
          <span>
            <Odometer value={`${p}%`} /> {v.under ? "under" : "over"}
          </span>
        )}
      </span>
      <span>
        the <Odometer value={cpmLabel(target, symbol)} /> target
      </span>
    </span>
  );
}

/** Back to the page above: a chevron and the page's name, the same on every page. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-muted transition-colors hover:text-fg">
      <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 3.5 5.5 8l4.5 4.5" />
      </svg>
      {children}
    </Link>
  );
}
