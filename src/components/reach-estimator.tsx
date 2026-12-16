"use client";

import Link from "next/link";
// Reach estimator as a short process: 1 start from budget or views, 2 set the
// amount, 3 pick the niche, 4 leave an email and see the estimate.
// Desktop: the steps on the left, and on the right a mini engine plus a summary
// that fills in as you go. The estimate is not in the page until the email is in;
// after that the numbers follow any change live.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { siInstagram, siTiktok, siX, siYoutubeshorts } from "simple-icons";
import { estimatorConfig } from "@/content/estimator-config";
import { estimate, formatCompact, formatRange, formatUsd, type Estimate } from "@/lib/estimator";
import { BUDGET_SCALE, VIEWS_SCALE, parseAmount, positionOf, stepFrom, valueAt } from "@/lib/scale";
import { getAttribution } from "@/lib/attribution";
import { BookingCalendar } from "./booking-calendar";
import { EstimatorPhone } from "./estimator-phone";
import { ShinyButton } from "./ui/shiny-button";
import { CountUp } from "./ui/count-up";

type Mode = "budget" | "views";
const STEP_NAMES = ["Start", "Amount", "Niche", "Estimate"];
const DEFAULTS = { budget: 10_000, views: 10_000_000 };
const PLATFORM_ICONS = [
  { name: "TikTok", path: siTiktok.path },
  { name: "Instagram Reels", path: siInstagram.path },
  { name: "YouTube Shorts", path: siYoutubeshorts.path },
  { name: "X", path: siX.path },
];

const fmt = (mode: Mode, n: number) => (mode === "budget" ? formatUsd(n) : formatCompact(n));

// lg and up, where the phone panel shows. Server render assumes mobile.
const desktopQuery = "(min-width: 1024px)";
const subscribeDesktop = (cb: () => void) => {
  const mq = window.matchMedia(desktopQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );

export function ReachEstimator() {
  const reduced = useReducedMotion() ?? false;
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<Mode | null>(null);
  const [value, setValue] = useState(DEFAULTS.budget);
  const [nicheId, setNicheId] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [emailed, setEmailed] = useState(false);

  const m: Mode = mode ?? "budget";
  const niche = estimatorConfig.niches.find((n) => n.id === nicheId) ?? null;
  const result = niche
    ? m === "budget"
      ? estimate({ mode: m, budgetUsd: value, nicheId: niche.id })
      : estimate({ mode: m, targetViews: value, nicheId: niche.id })
    : null;
  const headline = result ? (m === "budget" ? formatRange(result.views, formatCompact) : formatRange(result.budgetUsd, formatUsd)) : "";
  const summary = result
    ? m === "budget"
      ? `${formatUsd(value)} budget, ${result.niche.label}: ${headline} views`
      : `${formatCompact(value)} views, ${result.niche.label}: ${headline}`
    : "";

  const go = (s: number) => setStage(Math.max(0, Math.min(3, s)));
  const isDesktop = useIsDesktop();
  // Desktop, once the estimate is unlocked: the steps step aside and the phone takes the stage.
  const showcase = unlocked && stage === 3;
  const aside = useRef<HTMLElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const wasShowcase = useRef(false);
  // Follow the switch on desktop: down to the phone when it takes the stage, back up to the steps
  // when they return (the page gets much shorter, so the view would otherwise be left near the end).
  useEffect(() => {
    const was = wasShowcase.current;
    wasShowcase.current = showcase;
    if (!isDesktop || showcase === was) return;
    const el = showcase ? aside.current : root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [showcase, isDesktop, reduced]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!niche) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          newsletter,
          website: honeypot,
          source: "reach-estimator",
          input: m === "budget" ? { mode: m, budgetUsd: value, nicheId: niche.id } : { mode: m, targetViews: value, nicheId: niche.id },
          attribution: getAttribution(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(body.error ?? "Something went wrong. Try again.");
      setEmailed(body.emailed === true);
      setRevealedFor(summary);
      setUnlocked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const slide = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, x: 28, filter: "blur(6px)" },
        animate: { opacity: 1, x: 0, filter: "blur(0px)" },
        exit: { opacity: 0, x: -28, filter: "blur(6px)" },
        transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div ref={root} className={`grid gap-16 lg:gap-20 ${showcase ? "lg:grid-cols-1" : "lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"}`}>
      <div className={showcase ? "lg:hidden" : ""}>
        <Progress stage={stage} reached={unlocked ? 3 : furthest(mode, nicheId)} onJump={go} />

        <div className="relative mt-12 min-h-[440px]">
          <AnimatePresence mode="wait" initial={false}>
            {stage === 0 && (
              <motion.div key="start" {...slide}>
                <StepHead n={1} title="What are you starting from?" hint="Pick the number you already have in mind." />
                <div
                  role="radiogroup"
                  aria-label="Start from a budget or a view target"
                  className="mt-8 grid items-stretch gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-0"
                >
                  {(["budget", "views"] as const).map((opt, i) => (
                    <ModeChoice
                      key={opt}
                      opt={opt}
                      selected={mode === opt}
                      withOr={i === 1}
                      onPick={() => {
                        if (opt !== mode) setValue(DEFAULTS[opt]);
                        setMode(opt);
                        go(1);
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {stage === 1 && (
              <motion.div key="amount" {...slide}>
                <StepHead
                  n={2}
                  title={m === "budget" ? "What is your budget?" : "How many views do you want?"}
                  hint="Drag the slider or type an exact number."
                />
                <AmountPicker key={m} mode={m} value={value} onChange={setValue} reduced={reduced} />
                <Nav onBack={() => go(0)} onNext={() => go(2)} />
              </motion.div>
            )}

            {stage === 2 && (
              <motion.div key="niche" {...slide}>
                <StepHead n={3} title="What are you promoting?" hint="Costs per view differ by niche, so this shapes the estimate." />
                <div role="radiogroup" aria-label="Niche" className="mt-8 grid gap-2 sm:grid-cols-2">
                  {estimatorConfig.niches.map((n) => {
                    const on = n.id === nicheId;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          setNicheId(n.id);
                          window.setTimeout(() => go(3), reduced ? 0 : 280);
                        }}
                        className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left font-display font-semibold transition-all ${
                          on ? "border-accent/70 text-fg shadow-[0_0_22px_rgb(var(--glow)/0.3)]" : "border-line text-muted hover:border-muted/50 hover:text-fg"
                        }`}
                      >
                        {n.label}
                        <span aria-hidden className={`h-2 w-2 rounded-full transition-colors ${on ? "bg-accent shadow-[0_0_8px_rgb(var(--glow))]" : "bg-line"}`} />
                      </button>
                    );
                  })}
                </div>
                <Nav onBack={() => go(1)} onNext={nicheId ? () => go(3) : undefined} />
              </motion.div>
            )}

            {stage === 3 && (
              <motion.div key="estimate" {...slide}>
                {!unlocked ? (
                  <>
                    <StepHead n={4} title="Where should we send it?" hint="Your estimate is ready. We show it here and email you a copy." />
                    <form onSubmit={submit} className="mt-8 max-w-md space-y-5">
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="Work email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border-b border-line bg-transparent py-3 text-lg outline-none placeholder:text-muted/70 focus:border-accent"
                      />
                      <input
                        type="text"
                        required
                        autoComplete="organization"
                        placeholder="Company or artist name"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full border-b border-line bg-transparent py-3 text-lg outline-none placeholder:text-muted/70 focus:border-accent"
                      />
                      {/* Honeypot: hidden from people, filled by bots. */}
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        className="hidden"
                        aria-hidden
                      />
                      <label className="flex items-start gap-3 text-sm text-muted">
                        <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} className="mt-1 accent-[var(--accent)]" />
                        Send me campaign results and clipping insights every two weeks. Unsubscribe anytime.
                      </label>
                      <p className="text-xs leading-relaxed text-muted">
                        We use your details to send your estimate and follow up on it. See the{" "}
                        <Link href="/privacy" className="text-fg/80 underline underline-offset-4 hover:text-fg">
                          privacy policy
                        </Link>
                        .
                      </p>
                      {error && <p className="text-sm text-red-400">{error}</p>}
                      <div className="flex items-center gap-6 pt-2">
                        <button type="button" onClick={() => go(2)} className="font-display text-sm font-semibold text-muted hover:text-fg">
                          ← Back
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-xl bg-accent px-6 py-3 font-display text-sm font-semibold text-accent-ink shadow-[0_0_32px_rgb(var(--glow)/0.35)] hover:opacity-90 disabled:opacity-50"
                        >
                          {submitting ? "Calculating" : "Show my estimate"}
                        </button>
                      </div>
                    </form>
                  </>
                ) : (
                  result && (
                    <>
                      <p className="font-label text-[10px] tracking-[0.14em] text-accent uppercase">
                        {m === "budget" ? "Estimated views" : "Estimated budget"} · {result.niche.label}
                      </p>
                      <p className="mt-4 font-display text-5xl leading-none font-bold tracking-tight tabular-nums sm:text-7xl">
                        {revealedFor === summary ? <CountUpRange text={headline} /> : headline}
                      </p>
                      <p className="mt-3 text-muted">{m === "budget" ? `for a ${formatUsd(value)} budget` : `to reach ${formatCompact(value)} views`}</p>
                      <ResultStats result={result} className="mt-10" />
                      <div className="mt-4 flex items-center gap-3">
                        <span className="font-label text-[9px] tracking-[0.12em] text-muted uppercase">Posted on</span>
                        {PLATFORM_ICONS.map((p) => (
                          <svg key={p.name} viewBox="0 0 24 24" className="h-4 w-4 fill-fg" role="img" aria-label={p.name}>
                            <path d={p.path} />
                          </svg>
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-muted">Based on past campaign ranges, not a guarantee.{emailed && ` A copy is on its way to ${email}.`}</p>
                      <div className="mt-8 flex flex-wrap items-center gap-6">
                        {!showBooking && (
                          <button
                            type="button"
                            onClick={() => setShowBooking(true)}
                            className="rounded-xl bg-accent px-6 py-3 font-display text-sm font-semibold text-accent-ink shadow-[0_0_32px_rgb(var(--glow)/0.35)] hover:opacity-90"
                          >
                            Book a 30-minute reach audit
                          </button>
                        )}
                        <button type="button" onClick={() => go(1)} className="font-display text-sm font-semibold text-muted hover:text-fg">
                          Try other numbers
                        </button>
                      </div>
                      {showBooking && !isDesktop && (
                        <div className="mt-8">
                          <BookingCalendar prefill={{ email, company, estimate: summary }} />
                        </div>
                      )}
                    </>
                  )
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: a phone playing a clip, with the estimate laid over it. While you go through the
          steps it spans their height. Once the estimate unlocks, the steps step aside and the phone
          swings into the centre, bigger, with the next steps under it. */}
      <aside ref={aside} aria-label="Your campaign" className={`relative isolate hidden ${showcase ? "lg:flex lg:flex-col lg:items-center" : "lg:block"}`}>
        <div className={showcase ? "flex w-full flex-col items-center" : "sticky top-28 flex min-h-[min(100%,calc(100vh-9rem))] flex-col"}>
          <EstimatorPhone
            mode={mode}
            value={value}
            nicheId={nicheId}
            estimate={result}
            unlocked={unlocked}
            company={company}
            reduced={reduced}
            stage={showcase ? "center" : "side"}
          />
        </div>
        {showcase && result && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduced ? 0 : 0.7, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 flex w-full max-w-3xl flex-col items-center text-center"
          >
            <p className="font-label text-[10px] tracking-[0.14em] text-accent uppercase">
              {m === "budget" ? "Estimated views" : "Estimated budget"} · {result.niche.label}
            </p>
            <ResultStats result={result} className="mt-8 w-full text-left" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">Based on past campaign ranges, not a guarantee.{emailed && ` A copy is on its way to ${email}.`}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
              {!showBooking && <ShinyButton onClick={() => setShowBooking(true)}>Book a 30-minute reach audit</ShinyButton>}
              <button type="button" onClick={() => go(1)} className="font-display text-sm font-semibold text-muted hover:text-fg">
                Try other numbers
              </button>
            </div>
            {showBooking && isDesktop && (
              <div className="mt-10 w-full text-left">
                <BookingCalendar prefill={{ email, company, estimate: summary }} />
              </div>
            )}
          </motion.div>
        )}
      </aside>
    </div>
  );
}

// The estimate report: cost, clips and the engagement a campaign like this usually gets.
function ResultStats({ result, className = "" }: { result: Estimate; className?: string }) {
  const items = [
    { label: "Per 1,000 views", value: formatRange(result.cpmUsd, formatUsd) },
    { label: "Clips", value: formatRange(result.clips, (n) => n.toLocaleString("en-US")) },
    { label: "Engagement rate", value: `${result.engagementPct}%` },
    { label: "Likes", value: formatRange(result.likes, formatCompact) },
    { label: "Comments", value: formatRange(result.comments, formatCompact) },
    { label: "Shares", value: formatRange(result.shares, formatCompact) },
  ];
  return (
    <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 ${className}`}>
      {items.map((it) => (
        <div key={it.label} className="flex flex-col-reverse justify-end bg-bg px-4 py-4 sm:px-5">
          <dt className="mt-1.5 font-label text-[9px] tracking-[0.12em] text-muted uppercase">{it.label}</dt>
          <dd className="font-display text-base leading-tight font-bold tabular-nums sm:text-lg">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Step 1: budget or views. A radio circle and an "or" between the two make it read as pick one.
function ModeChoice({ opt, selected, withOr, onPick }: { opt: Mode; selected: boolean; withOr: boolean; onPick: () => void }) {
  return (
    <>
      {withOr && (
        <div aria-hidden className="flex items-center gap-3 sm:flex-col sm:justify-center sm:px-3">
          <span className="h-px flex-1 bg-line sm:h-auto sm:w-px" />
          <span className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">or</span>
          <span className="h-px flex-1 bg-line sm:h-auto sm:w-px" />
        </div>
      )}
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onPick}
        className={`group relative cursor-pointer rounded-2xl border p-6 text-left transition-all ${
          selected ? "border-accent/70 shadow-[0_0_28px_rgb(var(--glow)/0.3)]" : "border-line hover:border-accent/50"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-6 right-6 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors ${
            selected ? "border-accent" : "border-muted/50 group-hover:border-accent/70"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full bg-accent transition-opacity ${selected ? "opacity-100" : "opacity-0"}`} />
        </span>
        <span className="block font-label text-[9px] tracking-[0.14em] text-accent uppercase">{opt === "budget" ? "Budget" : "Views"}</span>
        <span className="mt-3 block font-display text-xl font-semibold">{opt === "budget" ? "I have a budget" : "I have a view target"}</span>
        <span className="mt-2 block text-sm leading-relaxed text-muted">
          {opt === "budget" ? "See how many views it can turn into." : "See what budget it takes to get there."}
        </span>
      </button>
    </>
  );
}

// Furthest step someone can jump to from the progress bar.
function furthest(mode: Mode | null, nicheId: string | null) {
  if (!mode) return 0;
  if (!nicheId) return 2;
  return 3;
}

function Progress({ stage, reached, onJump }: { stage: number; reached: number; onJump: (s: number) => void }) {
  return (
    <div>
      <p className="flex items-baseline gap-3 font-label">
        <span className="text-3xl text-accent">0{stage + 1}</span>
        <span className="text-xs text-muted">/ 04</span>
      </p>
      <ol className="mt-5 grid grid-cols-4 gap-2">
        {STEP_NAMES.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              disabled={i > reached}
              onClick={() => onJump(i)}
              aria-current={i === stage ? "step" : undefined}
              className="group w-full text-left disabled:cursor-default"
            >
              <span className="block h-0.5 overflow-hidden rounded-full bg-line">
                <span
                  className={`block h-full origin-left bg-accent transition-transform duration-500 ease-out ${i <= stage ? "scale-x-100" : "scale-x-0"} ${
                    i === stage ? "shadow-[0_0_10px_rgb(var(--glow))]" : ""
                  }`}
                />
              </span>
              <span
                className={`mt-2 block font-label text-[9px] tracking-[0.12em] uppercase transition-colors ${
                  i === stage ? "text-fg" : i <= reached ? "text-muted group-hover:text-fg" : "text-muted/50"
                }`}
              >
                {name}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function StepHead({ n, title, hint }: { n: number; title: string; hint: string }) {
  return (
    <div>
      <p className="sr-only">Step {n} of 4</p>
      <h2 className="text-3xl tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-muted">{hint}</p>
    </div>
  );
}

function Nav({ onBack, onNext }: { onBack: () => void; onNext?: () => void }) {
  return (
    <div className="mt-12 flex items-center gap-6">
      <button type="button" onClick={onBack} className="font-display text-sm font-semibold text-muted hover:text-fg">
        ← Back
      </button>
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="rounded-xl bg-accent px-6 py-3 font-display text-sm font-semibold text-accent-ink shadow-[0_0_32px_rgb(var(--glow)/0.35)] hover:opacity-90"
        >
          Continue
        </button>
      )}
    </div>
  );
}

// Slider plus typed input. The slider moves continuously; the value snaps to the
// scale's steps and the big number glides to it through a spring.
function AmountPicker({ mode, value, onChange, reduced }: { mode: Mode; value: number; onChange: (v: number) => void; reduced: boolean }) {
  const scale = mode === "budget" ? BUDGET_SCALE : VIEWS_SCALE;
  const [pos, setPos] = useState(() => positionOf(scale, value));
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState<string | null>(null);

  const target = useMotionValue(value);
  const spring = useSpring(target, { stiffness: 260, damping: 32, mass: 0.6 });
  const text = useTransform(spring, (v) => fmt(mode, Math.round(v)));
  useEffect(() => {
    if (reduced) {
      target.jump(value);
      spring.jump(value);
    } else target.set(value);
  }, [value, reduced, target, spring]);

  // Glide the thumb onto the exact spot of a value (typed amounts and arrow keys). The glide is
  // stopped the moment the slider is touched again, or it would drag the thumb back mid-slide.
  const glide = useRef<ReturnType<typeof animate> | null>(null);
  const stopGlide = () => {
    glide.current?.stop();
    glide.current = null;
  };
  const snapThumb = (v: number) => {
    const to = positionOf(scale, v);
    stopGlide();
    if (reduced) setPos(to);
    else glide.current = animate(pos, to, { duration: 0.25, ease: [0.16, 1, 0.3, 1], onUpdate: setPos });
  };
  useEffect(() => stopGlide, []);

  const commitTyped = () => {
    if (!typed.trim()) return;
    const n = parseAmount(typed);
    if (n === null) {
      setNote(mode === "budget" ? "Try a number like 15000 or 15k." : "Try a number like 25000000 or 25m.");
      return;
    }
    const clamped = Math.min(scale.max, Math.max(scale.min, n));
    const unit = mode === "views" ? " views" : "";
    setNote(
      n < scale.min
        ? `Campaigns start at ${fmt(mode, scale.min)}${unit}.`
        : n > scale.max
          ? `The estimator goes up to ${fmt(mode, scale.max)}${unit}. Book a call for more.`
          : null,
    );
    onChange(clamped);
    snapThumb(clamped);
    setTyped("");
  };

  return (
    <div className="mt-10">
      <label htmlFor="amount" className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">
        {mode === "budget" ? "Campaign budget" : "Target views"}
      </label>
      <motion.p aria-live="polite" className="mt-3 font-display text-6xl leading-none font-bold tracking-tight tabular-nums sm:text-7xl">
        {text}
      </motion.p>

      <input
        id="amount"
        type="range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(pos * 1000)}
        aria-valuetext={mode === "budget" ? formatUsd(value) : `${formatCompact(value)} views`}
        onPointerDown={stopGlide}
        onChange={(e) => {
          stopGlide();
          const p = Number(e.target.value) / 1000;
          setPos(p);
          setNote(null);
          const v = valueAt(scale, p);
          if (v !== value) onChange(v);
        }}
        onKeyDown={(e) => {
          const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          const v = stepFrom(scale, value, dir);
          onChange(v);
          snapThumb(v);
        }}
        className="ne-range mt-8 w-full"
        style={{ "--fill": `${pos * 100}%` } as React.CSSProperties}
      />
      <div aria-hidden className="mt-2 flex justify-between font-label text-[9px] tracking-[0.1em] text-muted uppercase">
        <span>{fmt(mode, scale.min)}</span>
        <span>{fmt(mode, scale.max)}</span>
      </div>

      <div className="mt-8 flex max-w-sm items-center gap-3 border-b border-line focus-within:border-accent">
        <span aria-hidden className="font-display text-muted">
          {mode === "budget" ? "$" : "#"}
        </span>
        <input
          type="text"
          inputMode="decimal"
          placeholder={mode === "budget" ? "Or type an amount, e.g. 18,000" : "Or type views, e.g. 30m"}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onBlur={commitTyped}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitTyped();
            }
          }}
          aria-label={mode === "budget" ? "Type a budget" : "Type a view target"}
          className="w-full bg-transparent py-3 outline-none placeholder:text-muted/70"
        />
      </div>
      {note && <p className="mt-3 text-sm text-muted">{note}</p>}
    </div>
  );
}

// Two numbers counting up together, e.g. 6M to 30M or $5,000 to $15,000.
function CountUpRange({ text }: { text: string }) {
  const parts = text.split(" to ");
  if (parts.length !== 2) return <CountUp value={text} />;
  return (
    <>
      <CountUp value={parts[0]} />
      <span className="text-muted"> to </span>
      <CountUp value={parts[1]} delay={0.12} />
    </>
  );
}

