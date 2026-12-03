import Link from "next/link";
import type { ReactNode } from "react";
import { RANGES, type RangeId } from "@/lib/dashboard/range";

// Building blocks for dashboard pages, in the website's language: hairline panels, label-font
// eyebrows, Manrope numbers and the blue accent used sparingly.

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-label text-[9px] tracking-[0.14em] text-muted uppercase ${className}`}>{children}</p>;
}

export function PageTitle({ eyebrow, title, muted, aside }: { eyebrow: ReactNode; title: ReactNode; muted?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="min-w-0">
        <Label className="text-[10px]">{eyebrow}</Label>
        <h1 className="mt-4 text-3xl tracking-tight text-balance break-words sm:text-4xl">
          {title} {muted && <span className="text-muted">{muted}</span>}
        </h1>
      </div>
      {aside}
    </div>
  );
}

/** Today / 7D / 30D / All, as links so the range survives a refresh and can be shared. */
export function RangeSwitch({ value, basePath }: { value: RangeId; basePath: string }) {
  return (
    <nav aria-label="Time range" className="inline-flex rounded-full border border-line bg-bg-raised/40 p-1">
      {RANGES.map((r) => {
        const active = r.id === value;
        return (
          <Link
            key={r.id}
            href={`${basePath}?range=${r.id}`}
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
              active ? "bg-accent/15 text-fg shadow-[inset_0_0_0_1px_rgb(var(--glow)/0.45)]" : "text-muted hover:text-fg"
            }`}
          >
            {r.label}
          </Link>
        );
      })}
    </nav>
  );
}

export type Stat = { label: string; value: string; sub?: ReactNode; accent?: boolean };

/** The hairline stat band used across the site: equal cells, 1px gaps. */
export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="relative min-w-0 bg-bg p-5 sm:p-6">
          {s.accent && <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_70%_at_0%_0%,rgb(var(--glow)/0.12),transparent)]" />}
          <dt className="relative font-label text-[9px] tracking-[0.14em] text-muted uppercase">{s.label}</dt>
          <dd className="relative mt-3 font-display text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{s.value}</dd>
          {s.sub && <dd className="relative mt-1.5 text-xs leading-relaxed text-muted">{s.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** A progress line. The label shows the real percentage (it can pass 100); the fill stops at full. */
export function Meter({ label, value, of, pctValue, tone = "accent" }: { label: string; value: string; of?: string; pctValue: number | null; tone?: "accent" | "muted" | "warn" }) {
  const fill = pctValue === null ? 0 : Math.min(pctValue, 100);
  const color = tone === "warn" ? "bg-amber-400" : tone === "muted" ? "bg-muted" : "bg-accent shadow-[0_0_10px_rgb(var(--glow)/0.6)]";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="text-muted">{label}</span>
        <span className="tabular-nums">
          <span className="font-semibold text-fg">{value}</span>
          {of && <span className="text-muted"> / {of}</span>}
          {pctValue !== null && <span className="ml-2 text-muted">{pctValue}%</span>}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${fill}%` }} />
      </div>
    </div>
  );
}

export function Pill({ children, on = false, overlay = false }: { children: ReactNode; on?: boolean; overlay?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${
        on ? "border-accent/40 bg-accent/10 text-fg" : "border-line text-muted"
      } ${overlay ? "bg-bg/80 backdrop-blur-md" : ""}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${on ? "bg-accent shadow-[0_0_6px_rgb(var(--glow)/0.9)]" : "bg-muted/60"}`} />
      {children}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-sm text-muted">{children}</p>;
}
