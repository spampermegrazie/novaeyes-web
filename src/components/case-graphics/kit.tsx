import type { ReactNode } from "react";

// Building blocks for the case study infographics. Server components, plain HTML and CSS,
// so they stay sharp on any screen and readable to search engines and screen readers.

export const fmt = (n: number) => n.toLocaleString("en-US");
export const fmtM = (n: number, d = 2) => `${(n / 1_000_000).toFixed(d)}M`;
export const fmtK = (n: number) => (n >= 1_000_000 ? fmtM(n) : n >= 1_000 ? `${Math.round(n / 1_000)}K` : String(n));

/** The frame every infographic sits in: a title that states the finding, the graphic, the source. */
export function Graphic({
  id,
  title,
  takeaway,
  source,
  children,
}: {
  id: string;
  title: string;
  takeaway: ReactNode;
  source: string;
  children: ReactNode;
}) {
  return (
    <figure aria-labelledby={id} className="relative isolate mt-16 overflow-hidden rounded-2xl border border-line bg-bg-raised px-5 py-7 sm:px-8 sm:py-9">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-24 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.14),transparent)]"
      />
      <h2 id={id} className="max-w-2xl text-2xl tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      <div className="mt-3 max-w-2xl leading-relaxed text-muted">{takeaway}</div>
      <div className="mt-8">{children}</div>
      <figcaption className="mt-8 border-t border-line pt-4 text-xs text-muted">{source}</figcaption>
    </figure>
  );
}

export type Day = { label: string; views: number; clips: number };
export type Mark = { at: number; title: string; detail: string };
export type Phase = { from: number; to: number; label: string; hot?: boolean };

/**
 * Daily bars: one bar per posting day. `metric` decides what the bar height shows; the other
 * figure goes in the bar's tooltip and the summary. Phases label stretches of days above the bars,
 * marks call out single days (label on the bar from sm up, full note in the list underneath).
 */
export function DayBars({
  days,
  metric = "views",
  marks = [],
  phases = [],
  label,
}: {
  days: Day[];
  metric?: "views" | "clips";
  marks?: Mark[];
  phases?: Phase[];
  label: string;
}) {
  const n = days.length;
  const value = (d: Day) => (metric === "views" ? d.views : d.clips);
  const max = Math.max(...days.map(value));
  const hot = (i: number) => phases.some((p) => p.hot && i >= p.from && i <= p.to);
  const cols = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  return (
    <div>
      {phases.length > 0 && (
        <div className="grid gap-x-[3px]" style={cols}>
          {phases.map((p) => (
            <div
              key={p.label}
              style={{ gridColumn: `${p.from + 1} / ${p.to + 2}` }}
              className={`min-w-0 border-t-2 pt-2 pr-1 text-[11px] leading-tight sm:text-xs ${p.hot ? "border-accent text-fg" : "border-[var(--line-strong)] text-muted"}`}
            >
              {/* Short stretches are too narrow for a label on phones; the line alone marks them there. */}
              <span className={(p.to - p.from + 1) / n < 0.2 ? "hidden sm:inline" : undefined}>{p.label}</span>
            </div>
          ))}
        </div>
      )}
      <div role="img" aria-label={label} className="mt-8 flex h-44 items-end gap-[3px] sm:h-60">
        {days.map((d, i) => {
          const m = marks.find((x) => x.at === i);
          const h = Math.max(1.5, (value(d) / max) * 100);
          const side = i / n > 0.72 ? "right-0" : i / n < 0.18 ? "left-0" : "left-1/2 -translate-x-1/2";
          return (
            <div key={d.label} className="relative flex h-full min-w-0 flex-1 flex-col justify-end">
              <div
                title={`${d.label}: ${fmt(d.views)} views, ${fmt(d.clips)} clips`}
                style={{ height: `${h}%` }}
                className={`relative rounded-t-[3px] ${
                  m
                    ? "bg-accent shadow-[0_0_18px_rgb(var(--glow)/0.6)]"
                    : hot(i)
                      ? "bg-accent/75"
                      : "bg-accent/30"
                }`}
              >
                {m && (
                  <span className={`absolute bottom-full mb-2 hidden whitespace-nowrap rounded-md bg-bg px-2 py-1 text-xs text-fg ring-1 ring-accent/40 sm:block ${side}`}>
                    {m.title}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted tabular-nums">
        <span>{days[0].label}</span>
        <span>{metric === "views" ? "Views from clips posted each day" : "Clips posted each day"}</span>
        <span>{days[n - 1].label}</span>
      </div>
      {marks.length > 0 && (
        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {marks.map((m) => (
            <div key={m.title} className="flex gap-3">
              <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--glow))]" />
              <div>
                <dt className="font-display text-sm font-semibold">
                  {m.title}, {days[m.at].label}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted">{m.detail}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** A labelled horizontal bar with its value, for side-by-side comparisons. */
export function Bar({ label, value, share, strong = false }: { label: string; value: string; share: number; strong?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className={strong ? "text-fg" : "text-muted"}>{label}</span>
        <span className="font-display font-semibold tabular-nums">{value}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
        <div
          style={{ width: `${Math.max(1, share * 100)}%` }}
          className={`h-full rounded-full ${strong ? "bg-accent shadow-[0_0_10px_rgb(var(--glow)/0.5)]" : "bg-accent/40"}`}
        />
      </div>
    </div>
  );
}
