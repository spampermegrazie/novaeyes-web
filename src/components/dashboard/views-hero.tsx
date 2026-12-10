"use client";

import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { compact, full } from "@/lib/dashboard/format";
import type { Unit } from "@/lib/dashboard/series";
import { TILE } from "./styles";

// The overview's lead tile: every view in the range as one big number over its running total.
// Drag or hover along the line (or use the arrow keys) to read the total on any day; the number
// follows. Under the number, what those views are made of: approved, in review, rejected.

type Point = { label: string; value: number; add: number };
type Mix = { approved: number; review: number; rejected: number };

const W = 600;
const H = 200;

/** Monotone cubic through the points: smooth, never overshoots, so the total never seems to dip. */
function smooth(xs: number[], ys: number[]) {
  const n = xs.length;
  if (n < 2) return "";
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  let path = `M${xs[0]},${ys[0]}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (xs[i + 1] - xs[i]) / 3;
    path += ` C${xs[i] + dx},${ys[i] + m[i] * dx} ${xs[i + 1] - dx},${ys[i + 1] - m[i + 1] * dx} ${xs[i + 1]},${ys[i + 1]}`;
  }
  return path;
}

/**
 * total: every view in the range, from the campaign totals. It can be more than the line's end when
 * some campaigns were entered by hand (handEntered): those have no day-by-day data to draw.
 */
export function ViewsHero({
  points,
  unit,
  rangeLabel,
  mix,
  total,
  handEntered = 0,
  className = "",
}: {
  points: Point[];
  unit: Unit;
  rangeLabel: string;
  mix: Mix;
  total: number;
  handEntered?: number;
  className?: string;
}) {
  const gid = useId();
  const [at, setAt] = useState<number | null>(null);
  const last = points.length - 1;
  const empty = points.length < 2 || (points[last]?.value ?? 0) <= 0;

  const max = Math.max(1, ...points.map((p) => p.value));
  const xs = points.map((_, i) => (last > 0 ? (i / last) * W : 0));
  const ys = points.map((p) => H - 8 - (p.value / max) * (H - 24));
  const line = smooth(xs, ys);
  const area = `${line} L${W},${H} L0,${H} Z`;

  const i = at ?? last;
  const shown = points[i];
  const step = unit === "day" ? "that day" : unit === "week" ? "that week" : "that month";

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last))));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setAt((v) => Math.max(0, Math.min(last, (v ?? last) + (e.key === "ArrowLeft" ? -1 : 1))));
  };

  const mixTotal = mix.approved + mix.review + mix.rejected;
  const parts = [
    { label: "Approved", value: mix.approved, cls: "bg-accent" },
    { label: "In review", value: mix.review, cls: "bg-white/45" },
    { label: "Rejected", value: mix.rejected, cls: "bg-white/[0.14]" },
  ];

  return (
    <section aria-label="Views" className={`${TILE} relative flex min-h-[22rem] min-w-0 flex-col overflow-hidden ${className}`}>
      <div className="relative z-10 px-6 pt-6 sm:px-7 sm:pt-7">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Views</h2>
          <p className="text-[13px] text-muted">{rangeLabel}</p>
        </div>
        <p aria-live="polite" className="mt-3 font-display text-[3.25rem] leading-none font-bold tracking-[-0.045em] tabular-nums sm:text-[4rem]" title={full(at === null ? total : shown.value)}>
          {compact(at === null ? total : shown.value)}
        </p>
        <p className="mt-2.5 min-h-5 text-[13px] text-muted tabular-nums">
          {at !== null
            ? `${shown.label}: +${compact(shown.add)} ${step}`
            : total <= 0
              ? "No views in this range yet."
              : empty
                ? "Entered by hand, so there is no day-by-day line."
                : handEntered > 0
                  ? `Includes ${compact(handEntered)} entered by hand, not on the line.`
                  : `${shown.label}: +${compact(shown.add)} ${step}`}
        </p>

        {mixTotal > 0 && (
          <div className="mt-5 max-w-md">
            <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.label} ${full(p.value)}`).join(", ")}>
              {parts.map((p) => (p.value > 0 ? <span key={p.label} className={`h-full ${p.cls}`} style={{ width: `${(p.value / mixTotal) * 100}%` }} /> : null))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px]">
              {parts.map((p) => (
                <li key={p.label} className="flex items-center gap-2">
                  <span aria-hidden className={`h-2 w-2 rounded-full ${p.cls}`} />
                  <span className="text-muted">{p.label}</span>
                  <span className="font-display font-semibold tabular-nums">{compact(p.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {empty && <div aria-hidden className="mx-6 mt-auto mb-10 h-px bg-white/[0.08] sm:mx-7" />}
      {!empty && (
        <div
          tabIndex={0}
          aria-label="Running total of views. Use the left and right arrow keys to move along it."
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
          onKeyDown={key}
          className="vh-reveal relative mt-4 min-h-40 flex-1 cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-inset"
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgb(59 130 246)" stopOpacity="0.32" />
                <stop offset="1" stopColor="rgb(59 130 246)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gid})`} />
            <path d={line} fill="none" stroke="#6aa5ff" strokeWidth="2.25" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {/* marker: HTML so it stays round while the line stretches */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white/25 transition-opacity" style={{ left: `${(xs[i] / W) * 100}%`, opacity: at === null ? 0 : 1 }} />
          <span
            aria-hidden
            className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgb(59_130_246/0.35),0_0_14px_rgb(59_130_246/0.8)]"
            style={{ left: `${Math.min(98.5, Math.max(1.5, (xs[i] / W) * 100))}%`, top: `${(ys[i] / H) * 100}%` }}
          />
        </div>
      )}
    </section>
  );
}
