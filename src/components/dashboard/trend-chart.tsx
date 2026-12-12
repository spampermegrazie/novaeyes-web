"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Odometer } from "@/components/ui/odometer";
import { compact, cpmLabel, full, money } from "@/lib/dashboard/format";
import { smoothPath } from "@/lib/dashboard/smooth";
import { TILE } from "./styles";

// One analytics chart with its own Cumulative / Daily switch. Daily shows a bar per day (stacked by
// segment, for example approved and other views); Cumulative shows the running total as a filled
// line over faint bars. Switching morphs one into the other: every bar grows or shrinks to its new
// height while the line fades in or out, and the scale glides to fit. New filters or ranges animate
// the same way. Hover, drag or use the arrow keys to read any day; every number rolls.

export type Fmt = "compact" | "int" | "money" | "cpm" | "pct";
export type Mode = "cumulative" | "daily";
type Detail = [label: string, value: number | null, fmt?: Fmt];
export type ChartPoint = {
  label: string;
  daily: (number | null)[];
  cumulative: (number | null)[];
  details: Record<Mode, Detail[]>;
};
export type Headline = { label: string; value: number | null };

const W = 600;
const H = 200;
const DURATION = 650;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function fmtValue(v: number | null, f: Fmt, symbol: string) {
  if (v === null || !Number.isFinite(v)) return "n/a";
  if (f === "money") return money(v, symbol);
  if (f === "cpm") return cpmLabel(v, symbol);
  if (f === "int") return full(v);
  if (f === "pct") return `${v.toFixed(1)}%`;
  return compact(v);
}

/** A round top for the scale, a little above the highest value so the line never touches the top. */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const t = v * 1.04;
  const p = Math.pow(10, Math.floor(Math.log10(t)));
  for (const s of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (s * p >= t) return s * p;
  return 10 * p;
}

/** Scale labels: short money and whole percentages, so they stay narrow. */
function axisValue(v: number, f: Fmt, symbol: string) {
  if (f === "money") return `${symbol}${compact(v)}`;
  if (f === "pct") return `${Math.round(v * 10) / 10}%`;
  if (f === "cpm") return cpmLabel(v, symbol);
  return compact(v);
}

/** What is on screen: each day's values (keyed by its label, so a new range grows from the days both share), the scale, and how much of the running-total area shows. */
type Frame = { keys: string[]; vals: number[][]; max: number; area: number };

function targetFrame(points: ChartPoint[], mode: Mode, stacked: boolean): Frame {
  const vals = points.map((p) => (mode === "daily" ? p.daily : p.cumulative).map((v) => (v === null || !Number.isFinite(v) ? 0 : v)));
  const top = Math.max(0, ...vals.map((v) => (stacked ? v.reduce((s, x) => s + x, 0) : Math.max(0, ...v))));
  return { keys: points.map((p) => p.label), vals, max: niceMax(top), area: mode === "cumulative" ? 1 : 0 };
}

export function TrendChart({
  title,
  format,
  symbol,
  segments,
  points,
  headline,
  empty,
  initial = "cumulative",
  className = "",
  tall = false,
}: {
  title: string;
  format: Fmt;
  symbol: string;
  segments: { label: string; color: string }[];
  points: ChartPoint[];
  headline: Record<Mode, Headline>;
  /** Shown instead of the chart, for example CPM on rejected clips. */
  empty?: string;
  initial?: Mode;
  className?: string;
  /** A taller plot, for a chart that spans the full width. */
  tall?: boolean;
}) {
  const gid = useId();
  const [mode, setMode] = useState<Mode>(initial);
  const [at, setAt] = useState<number | null>(null);
  const stacked = segments.length > 1;

  // The frame on screen, tweened toward the target whenever the mode or the data changes. It starts
  // flat, so the chart grows in when it first appears.
  const [frame, setFrame] = useState<Frame>(() => ({
    keys: points.map((p) => p.label),
    vals: points.map((p) => p.daily.map(() => 0)),
    max: 1,
    area: initial === "cumulative" ? 1 : 0,
  }));
  const shown = useRef(frame);
  useEffect(() => {
    const from = shown.current;
    const to = targetFrame(points, mode, stacked);
    let raf = 0;
    const t0 = performance.now();
    const prev = new Map(from.keys.map((key, i) => [key, from.vals[i]]));
    const start = to.keys.map((key) => prev.get(key));
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / DURATION);
      const k = ease(t);
      const next: Frame = {
        keys: to.keys,
        vals: to.vals.map((row, i) => row.map((v, s) => (start[i]?.[s] ?? 0) + (v - (start[i]?.[s] ?? 0)) * k)),
        max: from.max + (to.max - from.max) * k,
        area: from.area + (to.area - from.area) * k,
      };
      shown.current = next;
      setFrame(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [points, mode, stacked]);

  const n = points.length;
  const slot = n > 0 ? W / n : W;
  const barW = Math.max(1.5, slot * (n > 60 ? 0.8 : 0.66));
  const y = (v: number) => H - (v / (frame.max || 1)) * (H - 6);
  const cx = (i: number) => i * slot + slot / 2;
  const target = targetFrame(points, mode, stacked);

  // The running total as stacked bands, one per segment, each between the segments below it and its own
  // top. Ratios such as CPM have no value until the first approved views, so their line starts there.
  const first = points.findIndex((p) => p.cumulative.every((v) => v !== null && Number.isFinite(v)));
  const bands = segments.map((_, k) => {
    if (first < 0) return { area: "", line: "" };
    const idx = frame.vals.map((_, i) => i).slice(first);
    const xs = [first === 0 ? 0 : cx(first), ...idx.map(cx), W];
    const level = (i: number, upto: number) => frame.vals[i].slice(0, upto).reduce((s, x) => s + x, 0);
    const edge = (ys: number[]) => [ys[0], ...ys, ys[ys.length - 1]];
    const top = edge(idx.map((i) => y(level(i, k + 1))));
    const line = smoothPath(xs, top);
    const bottom =
      k === 0 ? `L${W},${H} L${xs[0]},${H} Z` : `${smoothPath([...xs].reverse(), edge(idx.map((i) => y(level(i, k)))).reverse()).replace(/^M/, "L")} Z`;
    return { area: `${line} ${bottom}`, line };
  });

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setAt((v) => Math.max(0, Math.min(n - 1, (v ?? n - 1) + (e.key === "ArrowLeft" ? -1 : 1))));
  };

  const head = headline[mode];
  const hovered = at !== null ? points[at] : null;
  const tipLeft = at !== null ? (cx(at) / W) * 100 : 0;

  return (
    <section aria-label={title} className={`${TILE} flex min-w-0 flex-col p-6 sm:p-7 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
          <p className="mt-2 font-display text-[1.75rem] leading-none font-bold tracking-[-0.035em] sm:text-[2rem]">
            <Odometer value={fmtValue(empty ? null : head.value, format, symbol)} />
          </p>
          <p className="mt-1.5 text-[13px] text-muted">{empty ? "Not paid" : head.label}</p>
        </div>
        <div role="group" aria-label={`${title}: chart mode`} className={`${empty ? "hidden" : "inline-flex"} rounded-full bg-white/[0.035] p-1 ring-1 ring-inset ring-white/[0.05]`}>
          {(["cumulative", "daily"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              disabled={!!empty}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1 font-display text-[12px] font-semibold transition-colors disabled:opacity-50 ${
                mode === m ? "bg-white/[0.11] text-fg shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "text-muted hover:text-fg"
              }`}
            >
              {m === "cumulative" ? "Cumulative" : "Daily"}
            </button>
          ))}
        </div>
      </div>

      {stacked && !empty && (
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
          {segments.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}

      {empty || n === 0 ? (
        <div className={`mt-5 flex flex-col justify-end ${tall ? "h-56 sm:h-64" : "h-44"}`}>
          <p className="flex flex-1 items-center justify-center px-6 text-center text-[13px] text-balance text-muted">{empty ?? "Nothing in this range yet."}</p>
          <div className="h-px w-full bg-white/[0.08]" />
        </div>
      ) : (
        <div className="mt-5">
          <div className={`relative ${tall ? "h-56 sm:h-64" : "h-44"}`}>
            {/* scale on the right: the target scale, so the labels roll once instead of with every frame */}
            {[1, 0.5, 0].map((f) => (
              <span
                key={f}
                className="pointer-events-none absolute right-0 -translate-y-1/2 text-[11px] text-muted"
                style={{ top: `${((H - f * (H - 6)) / H) * 100}%` }}
              >
                <Odometer value={axisValue(target.max * f, format, symbol)} intro={false} fast />
              </span>
            ))}

            <div
              tabIndex={0}
              aria-label={`${title}, ${mode === "daily" ? "daily" : "cumulative"}. Use the left and right arrow keys to read each day.`}
              onPointerMove={pick}
              onPointerDown={pick}
              onPointerLeave={() => setAt(null)}
              onBlur={() => setAt(null)}
              onKeyDown={key}
              className="absolute inset-y-0 right-12 left-0 cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                <defs>
                  {segments.map((s, k) => (
                    <linearGradient key={k} id={`${gid}-${k}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={s.color} stopOpacity="0.45" />
                      <stop offset="1" stopColor={s.color} stopOpacity="0.04" />
                    </linearGradient>
                  ))}
                </defs>
                {[0, 0.5, 1].map((f) => (
                  <line
                    key={f}
                    x1="0"
                    x2={W}
                    y1={H - f * (H - 6)}
                    y2={H - f * (H - 6)}
                    stroke="rgb(255 255 255 / 0.06)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {at !== null && <rect x={at * slot} y="0" width={slot} height={H} fill="rgb(255 255 255 / 0.04)" />}

                {/* bars: solid in Daily, faint under the line in Cumulative */}
                <g opacity={1 - 0.82 * frame.area}>
                  {frame.vals.map((v, i) => {
                    let base = H;
                    return (
                      <g key={i} opacity={at === null || at === i ? 1 : 0.55}>
                        {v.map((val, s) => {
                          const h = (val / (frame.max || 1)) * (H - 6);
                          base -= h;
                          return h > 0.01 ? <rect key={s} x={cx(i) - barW / 2} y={base} width={barW} height={h} fill={segments[s]?.color} /> : null;
                        })}
                      </g>
                    );
                  })}
                </g>

                {/* running total: stacked areas and the line on top */}
                <g opacity={frame.area}>
                  {bands.map((l, k) => (
                    <path key={k} d={l.area} fill={`url(#${gid}-${k})`} />
                  ))}
                  <path
                    d={bands[bands.length - 1]?.line}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.9"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>

              {/* hover guide and details */}
              {hovered && at !== null && (
                <>
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white/25" style={{ left: `${tipLeft}%` }} />
                  <div
                    role="status"
                    className="pointer-events-none absolute top-0 z-10 w-max max-w-[15rem] rounded-2xl bg-[#1a1a22]/95 px-3.5 py-3 text-[12px] shadow-[0_12px_30px_rgb(0_0_0/0.5)] ring-1 ring-white/[0.08] backdrop-blur-md"
                    style={{
                      left: `${tipLeft}%`,
                      transform: tipLeft > 60 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
                    }}
                  >
                    <p className="font-display text-[12px] font-semibold text-fg">{hovered.label}</p>
                    <dl className="mt-2 space-y-1">
                      {hovered.details[mode].map(([label, value, f], k) => (
                        <div key={label} className="flex items-baseline justify-between gap-5">
                          <dt className="flex items-center gap-1.5 text-muted">
                            {stacked && k < segments.length && mode === "daily" && (
                              <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: segments[k].color }} />
                            )}
                            {label}
                          </dt>
                          <dd className="font-display font-semibold">
                            <Odometer value={fmtValue(value, f ?? format, symbol)} intro={false} fast />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-2.5 mr-12 flex justify-between text-[11px] text-muted tabular-nums">
            <span>{points[0]?.label}</span>
            {n > 2 && <span>{points[Math.floor((n - 1) / 2)]?.label}</span>}
            <span>{points[n - 1]?.label}</span>
          </div>
        </div>
      )}
    </section>
  );
}
