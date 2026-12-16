import type { CSSProperties, JSX } from "react";
import { Frame, Stat, fmt, fmtM } from "./kit";

// One animated graphic per case study, each a different form, each built around the one thing
// that defined that campaign. Numbers: the NovaEyes campaign dashboard (checked December 2026)
// or, for BRAVE CF, Alex Schor and Rob The Bank, the final campaign tracking.

const DASH = "Source: NovaEyes campaign dashboard, checked December 2026.";
const FINAL = "Source: final NovaEyes campaign tracking.";
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/* Oktagon MMA: daily views, and the day the fight footage was released. */
const OKTAGON: [string, number][] = [
  ["Sep 24", 122_066], ["Sep 25", 333_836], ["Sep 26", 959_363], ["Sep 27", 1_408_765], ["Sep 28", 1_040_604],
  ["Sep 29", 1_554_618], ["Sep 30", 1_300_349], ["Oct 1", 1_806_946], ["Oct 2", 431_592], ["Oct 3", 6_489_516],
  ["Oct 4", 676_724], ["Oct 5", 1_174_190], ["Oct 6", 1_148_077], ["Oct 7", 648_973], ["Oct 8", 806_186],
  ["Oct 9", 501_752], ["Oct 10", 240_414], ["Oct 11", 128_743], ["Oct 12", 61_245],
];

function Oktagon() {
  const max = 6_489_516;
  return (
    <Frame
      title="Day 7 changed the campaign."
      muted="57% of all views came after the fight footage was released."
      source={`${DASH} Each bar is the views of the clips posted that day.`}
    >
      <div role="img" aria-label="Views from clips posted each day, September 24 to October 12, 2026. Clips posted on October 3, day 7, brought 6.49 million views." className="relative flex h-64 items-end gap-1 sm:h-80 sm:gap-1.5">
        {OKTAGON.map(([day, views], i) => {
          const spike = i === 9;
          return (
            <div key={day} className="relative flex h-full min-w-0 flex-1 flex-col justify-end">
              {spike && (
                <div className="cg-fade absolute -top-2 left-1/2 z-10 -translate-x-1/2 text-center whitespace-nowrap" style={v({ "--d": "1.1s" })}>
                  <p className="font-display text-2xl font-bold tabular-nums sm:text-3xl">6.49M</p>
                  <p className="text-xs text-accent">Day 7, footage released</p>
                </div>
              )}
              {i === 2 && (
                <p className="cg-fade absolute bottom-[calc(15%+0.75rem)] left-1/2 -translate-x-1/2 text-xs whitespace-nowrap text-muted" style={v({ "--d": "0.6s" })}>
                  Fight night
                </p>
              )}
              <div
                className={`cg-bar rounded-t-[3px] ${spike ? "cg-loop bg-accent shadow-[0_0_28px_rgb(var(--glow)/0.7)] [animation:cg-pulse_2.6s_ease-in-out_infinite]" : i > 9 ? "bg-accent/60" : "bg-accent/25"}`}
                style={{ height: `${Math.max(1.5, (views / max) * 78)}%`, ...v({ "--d": `${i * 0.045}s` }) }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex justify-between text-xs text-muted">
        <span>Sep 24</span>
        <span>Oct 12</span>
      </div>
    </Frame>
  );
}

/* BRAVE CF: one bar of views, split across the three programs. */
const BRAVE = [
  { name: "View rewards", views: 43_463_970, cpm: "$0.14", tone: "bg-accent" },
  { name: "Creator collaborations", views: 6_699_359, cpm: "$0.43", tone: "bg-accent/50" },
  { name: "The Clip Games", views: 1_836_671, cpm: "$1.20", tone: "bg-accent/25" },
];

function Brave() {
  const total = BRAVE.reduce((s, p) => s + p.views, 0);
  return (
    <Frame title="Three programs, one fight night." muted="Each built for a different job." source={`${FINAL} Revenue impact is an estimate across BRAVE 100 and BRAVE 101.`}>
      <div className="relative h-16 overflow-hidden rounded-2xl bg-line sm:h-20">
        <div className="cg-w flex h-full" style={{ width: "100%" }}>
          {BRAVE.map((p) => (
            <div key={p.name} className={`h-full ${p.tone}`} style={{ width: `${(p.views / total) * 100}%` }} />
          ))}
        </div>
        <span
          aria-hidden
          className="cg-loop pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/25 to-transparent [animation:cg-sweep_3.5s_ease-in-out_1.4s_infinite]"
        />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto] sm:gap-8">
        {BRAVE.map((p, i) => (
          <div key={p.name} className="cg-fade" style={v({ "--d": `${0.5 + i * 0.15}s` })}>
            <p className="flex items-center gap-2 text-sm text-muted">
              <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${p.tone}`} />
              {p.name}
            </p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums">{fmtM(p.views, 1)}</p>
            <p className="mt-1 text-sm text-muted">views at {p.cpm} per 1,000</p>
          </div>
        ))}
        <div className="cg-fade sm:border-l sm:border-line sm:pl-8" style={v({ "--d": "1s" })}>
          <Stat value="$700K" label="estimated revenue impact" accent />
        </div>
      </div>
    </Frame>
  );
}

/* Alex Schor: a waveform that grows from 170K to 650K listeners. */
function Alex() {
  const N = 64;
  const bars = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    const envelope = 0.2 + 0.8 * t ** 1.25;
    const jitter = 0.5 + 0.5 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.55));
    return Math.max(0.06, envelope * jitter);
  });
  return (
    <Frame title="170K to 650K listeners." muted="The views turned into streams." source={FINAL}>
      <div role="img" aria-label="Spotify monthly listeners grew from 170,000 to 650,000 in about two months" className="flex h-44 items-center gap-[3px] sm:h-60 sm:gap-1">
        {bars.map((h, i) => (
          <div key={i} className="flex h-full min-w-0 flex-1 items-center">
            <div
              className={`cg-bar cg-loop w-full origin-center rounded-full ${i / N > 0.66 ? "bg-accent shadow-[0_0_10px_rgb(var(--glow)/0.45)]" : i / N > 0.33 ? "bg-accent/60" : "bg-accent/30"} [animation:cg-breathe_2.4s_ease-in-out_infinite]`}
              style={{ height: `${h * 100}%`, animationDelay: `${(i % 9) * 0.18}s`, ...v({ "--d": `${i * 0.018}s` }) }}
            />
          </div>
        ))}
      </div>
      <div className="mt-8 flex items-end justify-between gap-6">
        <Stat value="170K" label="Spotify monthly listeners before" />
        <p className="cg-fade hidden rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 font-display text-sm font-semibold text-accent sm:block" style={v({ "--d": "1.4s" })}>
          3.8 times in two months
        </p>
        <div className="text-right">
          <Stat value="650K" label="two months in" accent />
        </div>
      </div>
    </Frame>
  );
}

/* Rob The Bank: a path from clip to sale, with a light travelling along it. */
const ROB = [
  { value: "430", label: "hand-picked clips" },
  { value: "9M+", label: "views on fan pages we built" },
  { value: "Every page", label: "bio, caption and pinned comment link to his products" },
  { value: "$186K to $267K", label: "revenue impact" },
];

function Rob() {
  return (
    <Frame title="Every clip pointed to a sale." muted="Built for revenue, not reach." source={`${FINAL} Revenue impact from digital product sales, April to July 2025.`}>
      <div className="relative">
        {/* the track: across on desktop, down on phones */}
        <div aria-hidden className="absolute top-[7px] right-[12%] left-0 hidden h-px bg-gradient-to-r from-accent/20 via-accent/50 to-accent sm:block">
          <span className="cg-loop absolute top-1/2 h-2 w-10 -translate-y-1/2 rounded-full bg-accent blur-[3px] [animation:cg-travel-x_3.2s_ease-in-out_infinite]" />
        </div>
        <div aria-hidden className="absolute top-0 bottom-6 left-[7px] w-px bg-gradient-to-b from-accent/20 via-accent/50 to-accent sm:hidden">
          <span className="cg-loop absolute left-1/2 h-10 w-2 -translate-x-1/2 rounded-full bg-accent blur-[3px] [animation:cg-travel-y_3.2s_ease-in-out_infinite]" />
        </div>
        <ol className="relative grid grid-cols-1 gap-10 sm:grid-cols-4 sm:gap-6">
          {ROB.map((s, i) => {
            const last = i === ROB.length - 1;
            return (
              <li key={s.value} className="cg-fade flex gap-5 sm:block" style={v({ "--d": `${0.2 + i * 0.25}s` })}>
                <span
                  aria-hidden
                  className={`mt-0.5 block h-[15px] w-[15px] shrink-0 rounded-full border-2 ${last ? "border-accent bg-accent shadow-[0_0_16px_rgb(var(--glow))]" : "border-accent/60 bg-bg"}`}
                />
                <div className="sm:mt-6">
                  <p className={`font-display font-bold tracking-tight tabular-nums ${last ? "text-3xl text-accent sm:text-4xl" : "text-2xl sm:text-3xl"}`}>{s.value}</p>
                  <p className="mt-1 max-w-[15rem] text-sm leading-relaxed text-muted">{s.label}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Frame>
  );
}

/* Ahmed Amwell: his catalog runs as a film strip, and splits into three feeds. */
const AHMED_FRAMES = ["Supercar reveal", "Deal breakdown", "Dubai lifestyle", "Business take", "Walkaround", "Real estate"];
const AHMED_FEEDS = [
  { name: "YouTube Shorts", views: 5_914_112, clips: 1_087 },
  { name: "Instagram Reels", views: 1_143_189, clips: 365 },
  { name: "TikTok", views: 942_869, clips: 249 },
];

function Ahmed() {
  const frames = [...AHMED_FRAMES, ...AHMED_FRAMES, ...AHMED_FRAMES, ...AHMED_FRAMES];
  return (
    <Frame title="One catalog, three feeds." muted="8 million views without filming anything new." source={DASH}>
      <div aria-hidden className="relative overflow-hidden rounded-xl border border-line bg-bg py-3 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <div className="cg-loop flex w-max gap-3 px-3 [animation:cg-strip_36s_linear_infinite]">
          {frames.map((f, i) => (
            <span key={i} className="flex h-16 w-36 shrink-0 items-end rounded-md border border-line bg-gradient-to-br from-accent/20 to-transparent p-2 text-xs text-fg/70 sm:h-20 sm:w-44">
              {f}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">His existing YouTube videos, cut into 1,701 clips.</p>
      <div className="mt-10 space-y-6">
        {AHMED_FEEDS.map((f, i) => (
          <div key={f.name}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-display font-semibold">{f.name}</span>
              <span className="text-sm text-muted tabular-nums">
                <span className="font-display text-lg font-bold text-fg">{fmtM(f.views)}</span> views, {fmt(f.clips)} clips
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-line">
              <div
                className={`cg-w h-full rounded-full ${i === 0 ? "bg-accent shadow-[0_0_14px_rgb(var(--glow)/0.55)]" : "bg-accent/45"}`}
                style={{ width: `${(f.views / 8_000_170) * 100}%`, ...v({ "--d": `${0.3 + i * 0.2}s` }) }}
              />
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* Family Ties: every clip as a square; ten of them carry half the views. 57 x 19 = 1,083. */
function FamilyTies() {
  const COLS = 57;
  const kinds = [...Array<string>(10).fill("top"), ...Array<string>(646).fill("tiktok"), ...Array<string>(427).fill("ig")];
  const path = (kind: string) =>
    kinds.map((k, i) => (k === kind ? `M${(i % COLS) * 10} ${Math.floor(i / COLS) * 10}h8v8h-8z` : "")).join("");
  return (
    <Frame title="Five episodes, 1,083 clips." muted="Ten of them brought more than half the views." source={DASH}>
      <div className="cg-wipe">
        <svg viewBox="0 0 568 188" role="img" aria-label="1,083 clips: 654 on TikTok, 429 on Instagram Reels. The top 10 clips brought 53% of the 7.2 million views." className="w-full">
          <path d={path("tiktok")} fill="rgb(59 130 246 / 0.42)" />
          <path d={path("ig")} fill="rgb(59 130 246 / 0.15)" />
          <path d={path("top")} fill="#bfdbfe" className="cg-loop [animation:cg-pulse_2.2s_ease-in-out_infinite]" style={{ filter: "drop-shadow(0 0 4px rgb(59 130 246))" }} />
        </svg>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
        <div className="cg-fade" style={v({ "--d": "1.6s" })}>
          <Stat value="53%" label="of views from the top 10 clips" accent />
        </div>
        <div className="cg-fade" style={v({ "--d": "1.75s" })}>
          <Stat value="654" label="clips on TikTok, 5.08M views" />
        </div>
        <div className="cg-fade" style={v({ "--d": "1.9s" })}>
          <Stat value="429" label="clips on Instagram Reels, 2.16M views" />
        </div>
      </div>
    </Frame>
  );
}

/* Sparkle: her following as a dot, the campaign's reach as the circle around it. */
function Sparkle() {
  const followers = 27_000;
  const views = 5_118_917;
  const small = Math.sqrt(followers / views);
  return (
    <Frame title="27K followers. 5.1M views." muted="An audience 190 times her own." source={`${DASH} Follower count at launch from the original NovaEyes case study.`}>
      <div className="grid grid-cols-1 items-center gap-12 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-16">
        <div role="img" aria-label="A circle sized by 5.1 million views around a dot sized by 27,000 followers" className="relative mx-auto h-60 w-60 sm:h-72 sm:w-72">
          <span aria-hidden className="cg-loop absolute inset-0 rounded-full border border-accent/40 [animation:cg-ripple_3s_ease-out_1.6s_infinite]" />
          <span
            aria-hidden
            className="cg-pop absolute inset-0 origin-bottom rounded-full border border-accent/60 bg-[radial-gradient(circle_at_50%_70%,rgb(59_130_246/0.35),rgb(59_130_246/0.08))] shadow-[0_0_60px_rgb(var(--glow)/0.25)]"
            style={v({ "--from": small, "--d": "0.4s" })}
          />
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full bg-[#bfdbfe] shadow-[0_0_12px_rgb(var(--glow))]"
            style={{ width: `${small * 100}%`, height: `${small * 100}%` }}
          />
        </div>
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-full bg-[#bfdbfe]" />
            <Stat value="27K" label="Instagram followers at launch" />
          </div>
          <div className="cg-fade flex items-center gap-4" style={v({ "--d": "1.2s" })}>
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-full border border-accent bg-accent/30" />
            <Stat value="5.1M" label="views from 119 clips in five days" accent />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* Dardan: cumulative views, flat for ten days, then the climb. */
const DARDAN = [
  1_261, 4_141, 4_278, 10_533, 21_842, 16_664, 35_743, 7_520, 56_678, 9_501, 105_596, 87_561, 110_168, 147_223, 173_188, 125_913,
  67_524, 336_946, 247_587, 255_181, 392_231, 387_566, 485_480, 81_827,
];

function Dardan() {
  const W = 600;
  const H = 220;
  const cum = DARDAN.map((_, i) => DARDAN.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const sum = cum[cum.length - 1];
  const pts = cum.map((c, i) => [(i / (cum.length - 1)) * W, H - (c / sum) * (H - 12)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const [ex, ey] = pts[pts.length - 1];
  const [tx, ty] = pts[9];
  return (
    <Frame title="Slow, then all at once." muted="69% of the views came in the final week." source={DASH}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cumulative views, September 2 to 25, 2026: 168,161 after ten days, 3,172,152 by the end" className="w-full overflow-visible">
        <path d={`${line}L${W} ${H}L0 ${H}Z`} className="cg-fade" fill="rgb(59 130 246 / 0.12)" style={v({ "--d": "1.6s" })} />
        <path d={line} pathLength={1} className="cg-draw" fill="none" stroke="#3b82f6" strokeWidth={3} strokeLinejoin="round" style={v({ "--len": 1 })} />
        <circle cx={tx} cy={ty} r={5} fill="#0d0d12" stroke="#3b82f6" strokeWidth={2} />
        <circle cx={ex} cy={ey} r={6} fill="#3b82f6" className="cg-loop [animation:cg-pulse_2s_ease-in-out_infinite]" />
      </svg>
      <div className="mt-6 flex items-end justify-between gap-6">
        <Stat value="168K" label="views after ten days" />
        <div className="text-right">
          <Stat value="3.17M" label="views after 24 days" accent />
        </div>
      </div>
    </Frame>
  );
}

export const caseGraphics: Record<string, () => JSX.Element> = {
  "oktagon-mma": Oktagon,
  "brave-cf": Brave,
  "alex-schor": Alex,
  "rob-the-bank": Rob,
  "ahmed-amwell": Ahmed,
  "family-ties": FamilyTies,
  sparkle: Sparkle,
  dardan: Dardan,
};
