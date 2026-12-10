"use client";

import { useEffect, useId, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { compact, full } from "@/lib/dashboard/format";
import type { Unit } from "@/lib/dashboard/series";

// The overview's lead tile, in the spirit of the old market card: a dark card lit from the left by
// a blue glow that lives behind the past part of the line, so the light travels with the marker.
// The line is white up to the marker and a quiet grey after it; a ring rides the line with a small
// change chip above it and a dashed guide below it. Digits roll like an odometer. It keeps the grid's
// tile shape, and under the figure shows what the views are made of: approved, in review, rejected.
// Hover or drag along the line (or use the arrow keys) to read any day.

type Point = { label: string; value: number; add: number };
type Mix = { approved: number; review: number; rejected: number };

const W = 600;
const H = 200;
/** The line ends here; the rest is a flat lead-out, so the latest point sits inside the card. */
const END = 0.92;
const UP = "#7cb3ff";
const DOWN = "#f87171";

/** Monotone cubic through the points: smooth, never overshoots, so a running total never seems to dip. */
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

/** Digits on little reels: they roll up from zero when the card opens and roll to each new value. */
function Rolling({ text }: { text: string }) {
  const chars = text.split("");
  return (
    <span aria-hidden className="inline-flex">
      {chars.map((ch, i) => {
        const fromRight = chars.length - i;
        if (!/\d/.test(ch)) {
          return (
            <span key={`c${fromRight}${ch}`} className="inline-block">
              {ch}
            </span>
          );
        }
        return (
          <span key={`d${fromRight}`} className="relative inline-block h-[1em] overflow-hidden">
            <span className="invisible">0</span>
            <span
              className="vh-reel absolute top-0 left-0 flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateY(${-Number(ch)}em)`, animationDelay: `${0.2 + fromRight * 0.06}s` }}
            >
              {"0123456789".split("").map((n) => (
                <span key={n} className="block h-[1em]">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Change of point i against the one before, in percent. null when there is nothing to compare. */
function change(points: Point[], i: number) {
  if (i < 1) return null;
  const prev = points[i - 1].value;
  if (prev <= 0) return null;
  return ((points[i].value - prev) / prev) * 100;
}

const pctText = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v) >= 100 ? Math.round(Math.abs(v)) : Math.abs(v).toFixed(1)}%`;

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
  // The opening moment (digits roll up from zero, the glow rises, the chip pops) plays once.
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 2200);
    return () => clearTimeout(t);
  }, []);
  const last = points.length - 1;
  const empty = points.length < 2 || (points[last]?.value ?? 0) <= 0;

  const max = Math.max(1, ...points.map((p) => p.value));
  const xs = points.map((_, i) => (last > 0 ? (i / last) * W * END : 0));
  const ys = points.map((p) => H - 6 - (p.value / max) * (H - 34));
  const line = empty ? "" : `${smooth(xs, ys)} L${W},${ys[last]}`;
  const area = `${line} L${W},${H} L0,${H} Z`;

  const i = at ?? last;
  const shown = points[i];
  const mx = empty ? 100 : (xs[i] / W) * 100; // marker x, % of the card width
  const my = empty ? 100 : (ys[i] / H) * 100; // marker y, % of the chart height
  const delta = empty ? null : change(points, i);
  const down = delta !== null && delta < 0;
  const ring = down ? DOWN : UP;
  const before = unit === "day" ? "the day before" : unit === "week" ? "the week before" : "the month before";

  const figure = compact(at === null ? total : shown.value);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width / END;
    setAt(Math.max(0, Math.min(last, Math.round(f * last))));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setAt((v) => Math.max(0, Math.min(last, (v ?? last) + (e.key === "ArrowLeft" ? -1 : 1))));
  };

  const mixTotal = mix.approved + mix.review + mix.rejected;
  const parts = [
    { label: "Approved", value: mix.approved, cls: "bg-[#7cb3ff]" },
    { label: "In review", value: mix.review, cls: "bg-white/45" },
    { label: "Rejected", value: mix.rejected, cls: "bg-white/[0.16]" },
  ];

  let caption: ReactNode;
  if (total <= 0 && at === null) caption = "No views in this range yet.";
  else if (empty) caption = "Entered by hand, so there is no day-by-day line.";
  else if (delta !== null)
    caption = (
      <>
        {shown.label}:{" "}
        <span className="font-semibold text-fg">
          {pctText(delta)} {Math.round(delta * 10) === 0 ? "no change" : down ? "decrease" : "increase"}
        </span>{" "}
        on {before}
        {at === null && handEntered > 0 ? `, plus ${compact(handEntered)} entered by hand` : ""}.
      </>
    );
  else caption = `${compact(shown.add)} views on ${shown.label}.`;

  return (
    <section aria-label="Views" className={`relative isolate flex min-h-[23rem] min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-[#101017] ${intro ? "vh-intro" : ""} ${className}`}>
      {/* light: the glow behind the past part of the line, a rim on the left edge, sheen, corner grid and grain */}
      <div
        aria-hidden
        className="vh-glow pointer-events-none absolute inset-y-0 left-0 -z-10 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [mask-image:linear-gradient(90deg,#000_calc(100%-3rem),transparent)]"
        style={{
          width: `${Math.max(mx, 18)}%`,
          background:
            "radial-gradient(60% 80% at 100% 100%, rgb(59 130 246 / 0.4), rgb(37 99 235 / 0.12) 45%, transparent 75%), radial-gradient(110% 85% at 0% 100%, rgb(59 130 246 / 0.6), rgb(37 99 235 / 0.26) 42%, rgb(30 64 175 / 0) 78%), radial-gradient(70% 60% at 10% 35%, rgb(124 179 255 / 0.18), transparent 70%), linear-gradient(90deg, rgb(160 196 255 / 0.22), transparent 7%)",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45%_35%_at_100%_0%,rgb(255_255_255/0.08),rgb(255_255_255/0.015)_55%,transparent)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(180deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(40%_32%_at_100%_0%,#000,rgb(0_0_0/0.35)_45%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />

      <div className="relative px-6 pt-6 sm:px-7 sm:pt-7">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-fg/80">Views</h2>
          <p className="text-[13px] text-fg/55">{rangeLabel}</p>
        </div>
        <p className="mt-3 font-display text-[3.5rem] leading-none font-semibold tracking-[-0.045em] tabular-nums sm:text-[4.25rem]" title={full(at === null ? total : shown.value)}>
          <Rolling text={figure} />
          <span className="sr-only" aria-live="polite">
            {figure} views
          </span>
        </p>
        <p className="mt-3 min-h-5 max-w-sm text-[14px] leading-snug text-fg/60">{caption}</p>

        {mixTotal > 0 && (
          <div className="mt-5 max-w-sm">
            <div className="flex h-1 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.label} ${full(p.value)}`).join(", ")}>
              {parts.map((p) => (p.value > 0 ? <span key={p.label} className={`h-full ${p.cls}`} style={{ width: `${(p.value / mixTotal) * 100}%` }} /> : null))}
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
              {parts.map((p) => (
                <li key={p.label} className="flex items-center gap-1.5">
                  <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${p.cls}`} />
                  <span className="text-fg/55">{p.label}</span>
                  <span className="font-display font-semibold tabular-nums">{compact(p.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {empty ? (
        <div aria-hidden className="mx-6 mt-auto mb-10 h-px bg-white/[0.1] sm:mx-7" />
      ) : (
        <div
          tabIndex={0}
          aria-label={`Views over time. ${shown.label}: ${full(shown.value)}. Use the left and right arrow keys to move along the line.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
          onKeyDown={key}
          className="vh-reveal relative mt-3 min-h-44 flex-1 cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-inset"
        >
          {/* the future: a quiet grey line past the marker */}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d={line} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          {/* the past: white line with its shadow and a darkened under-fill, cut at the marker */}
          <div
            aria-hidden
            className="absolute inset-0 transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [filter:drop-shadow(0_7px_9px_rgb(2_4_14/0.95))]"
            style={{ clipPath: `inset(-20% ${100 - mx}% 0 0)` }}
          >
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#05060c" stopOpacity="0.15" />
                  <stop offset="1" stopColor="#05060c" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <path d={area} fill={`url(#${gid})`} />
              <path d={line} fill="none" stroke="#ffffff" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </div>

          {/* dashed guide from the ring to the bottom */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 w-0 border-l border-dashed border-white/30 transition-[left,top] duration-300 ease-out"
            style={{ left: `${mx}%`, top: `calc(${my}% + 10px)` }}
          />

          {/* the ring */}
          <span
            aria-hidden
            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-[#101017] transition-[left,top,border-color,box-shadow] duration-300 ease-out"
            style={{ left: `${mx}%`, top: `${my}%`, borderColor: ring, boxShadow: `0 0 0 5px ${ring}26, 0 0 18px ${ring}99` }}
          />

          {/* the change chip: above the ring, or to its left when the ring is near the top */}
          {delta !== null && (
            <span
              aria-hidden
              className="vh-chip pointer-events-none absolute rounded-[6px] px-2 py-1 font-display text-[12px] leading-none font-semibold whitespace-nowrap tabular-nums transition-[left,top] duration-300 ease-out"
              style={{
                left: `${mx}%`,
                top: `${my}%`,
                color: ring,
                background: down ? "#2a1418" : "#14213a",
                boxShadow: `inset 0 0 0 1px ${ring}40`,
                transform: my < 32 ? "translate(calc(-100% - 16px), -50%)" : "translate(-50%, calc(-100% - 16px))",
              }}
            >
              {pctText(delta)}
            </span>
          )}
        </div>
      )}

      {/* the tile edge, drawn over the light */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-white/[0.07] ring-inset" />
    </section>
  );
}
