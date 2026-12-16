"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { facts } from "@/content/facts";
import { getAttribution } from "@/lib/attribution";
import {
  addMonths,
  allZones,
  dayKey,
  dayOf,
  daysIn,
  detect12h,
  detectZone,
  fmtDay,
  fmtTime,
  leadingBlanks,
  monthIndex,
  plusMinutes,
  todayIn,
  zoneName,
  zoneOffset,
  type BookingField,
  type CalEvent,
  type Month,
} from "@/lib/booking";
import { useGlowPointer } from "./ui/glow-pointer";
import { ShinyButton } from "./ui/shiny-button";

// The NovaEyes booking calendar. Cal.com runs underneath (availability, invites, the Meet link),
// through our own API routes; what people see is ours: the month first, the hours once a day is
// picked, then a short form. Bookings land in Cal and in the admin's Leads as call booked.

type Prefill = { email?: string; company?: string; estimate?: string };
type Slots = Record<string, string[]>;
type Step = "pick" | "details" | "verify";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS_AHEAD = 3;
const EASE = [0.16, 1, 0.3, 1] as const;
const noop = () => () => {};

// $5000 - $10,000 reads as $5,000 to $10,000. Only the label changes; Cal gets its own value back.
const optionLabel = (o: string) => o.replace(/\d{4,}/g, (n) => Number(n).toLocaleString("en-US")).replace(/\s+-\s+/g, " to ");
const monthName = ({ y, m }: Month) => new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));

const INPUT =
  "w-full border-b border-white/10 bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted/50 focus:border-accent";

export function BookingCalendar({ event = null, prefill = {} }: { event?: CalEvent | null; prefill?: Prefill }) {
  useGlowPointer();
  // Time zone and clock format come from the visitor's browser, so the calendar renders on the client.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return (
    <div className="glow-tile rounded-[2rem] bg-white/[0.025] ring-1 ring-white/[0.06] ring-inset">
      <div className="@container relative p-5 sm:p-8 lg:p-10">
        {ready ? <Booking initialEvent={event} prefill={prefill} /> : <div className="h-[27rem]" aria-busy="true" />}
      </div>
    </div>
  );
}

function Booking({ initialEvent, prefill }: { initialEvent: CalEvent | null; prefill: Prefill }) {
  const router = useRouter();
  const reduced = useReducedMotion() ?? false;
  const orbId = useId();
  const [event, setEvent] = useState<CalEvent | null>(initialEvent);
  const [eventFailed, setEventFailed] = useState(false);
  const [tz, setTz] = useState(detectZone);
  const [h12] = useState(detect12h);
  const today = useMemo(() => todayIn(tz), [tz]);
  const [month, setMonth] = useState<Month>(() => ({ y: today.y, m: today.m }));
  const [dir, setDir] = useState(1);
  const [slots, setSlots] = useState<Record<string, Slots | "error">>({});
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("pick");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);
  const hoursRef = useRef<HTMLDivElement>(null);

  const requested = useRef(new Set<string>());
  const advanced = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // The event's length and questions, when the page did not pass them in.
  useEffect(() => {
    if (event) return;
    fetch("/api/book/event")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { event: CalEvent }) => alive.current && setEvent(d.event))
      .catch(() => alive.current && setEventFailed(true));
  }, [event]);

  // Open times for the month on screen, once per month and time zone.
  const key = `${tz}|${month.y}-${month.m}`;
  useEffect(() => {
    if (requested.current.has(key)) return;
    requested.current.add(key);
    const isThisMonth = month.y === today.y && month.m === today.m;
    const start = isThisMonth ? today.key : dayKey(month.y, month.m, 1);
    const end = dayKey(month.y, month.m, daysIn(month));
    fetch(`/api/book/slots?start=${start}&end=${end}&tz=${encodeURIComponent(tz)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { slots: Slots }) => {
        if (!alive.current) return;
        setSlots((prev) => ({ ...prev, [key]: d.slots }));
        // Late in the month nothing may be left: open on the next month instead, once.
        const open = Object.values(d.slots).some((t) => t.length);
        if (!open && isThisMonth && !advanced.current) {
          advanced.current = true;
          setMonth(addMonths(month, 1));
        }
      })
      .catch(() => {
        if (!alive.current) return;
        requested.current.delete(key);
        setSlots((prev) => ({ ...prev, [key]: "error" }));
      });
  }, [key, month, today, tz, attempt]);

  const data = slots[key];
  const days = data && data !== "error" ? data : null;
  const openDays = useMemo(() => new Set(days ? Object.keys(days).filter((k) => days[k].length) : []), [days]);
  const activeDay = day && openDays.has(day) ? day : null;
  const times = activeDay && days ? days[activeDay] : [];
  const canPrev = monthIndex(month) > monthIndex(today);
  const canNext = monthIndex(month) < monthIndex(today) + MONTHS_AHEAD;
  const length = event?.length ?? 30;

  function go(n: number) {
    setDir(n);
    setMonth(addMonths(month, n));
    setDay(null);
  }

  function pickDay(k: string) {
    setDay(k);
    setNotice("");
    // On phones the hours open under the calendar: bring them into view.
    requestAnimationFrame(() => {
      const el = hoursRef.current;
      if (el && window.innerWidth < 768) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }

  function retry() {
    setSlots((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAttempt((n) => n + 1);
  }

  function slotTaken(message: string) {
    // Someone else booked it first, or the day closed: drop it and send the visitor back to the hours.
    if (slot && activeDay) {
      setSlots((prev) => {
        const cur = prev[key];
        if (!cur || cur === "error") return prev;
        return { ...prev, [key]: { ...cur, [activeDay]: (cur[activeDay] ?? []).filter((t) => t !== slot) } };
      });
    }
    setSlot(null);
    setStep("pick");
    setNotice(message);
  }

  if (eventFailed && !event) return <Unreachable />;

  const fade = reduced
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.45, ease: EASE },
      };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step !== "pick" && slot && event ? (
        <motion.div key="details" {...fade}>
          <Details
            event={event}
            slot={slot}
            tz={tz}
            h12={h12}
            prefill={prefill}
            step={step}
            setStep={setStep}
            onTaken={slotTaken}
            onBooked={(start) => router.push(`/thank-you?start=${encodeURIComponent(start)}&tz=${encodeURIComponent(tz)}`)}
          />
        </motion.div>
      ) : (
        <motion.div
          key="pick"
          {...fade}
          className="flex flex-col items-center gap-10 @3xl:flex-row @3xl:items-start @3xl:justify-center @3xl:gap-14"
        >
          {/* Month */}
          <motion.div layout={reduced ? false : "position"} transition={{ duration: 0.55, ease: EASE }} className="w-full max-w-[23rem] shrink-0">
            <div className="flex items-end justify-between">
              <h3 className="text-[1.75rem] font-semibold tracking-tight whitespace-nowrap sm:text-4xl" aria-live="polite">
                {monthName(month)} <span className="text-muted">{month.y}</span>
              </h3>
              <div className="flex gap-2">
                <RoundButton label="Previous month" disabled={!canPrev} onClick={() => go(-1)} d="m15 6-6 6 6 6" />
                <RoundButton label="Next month" disabled={!canNext} onClick={() => go(1)} d="m9 6 6 6-6 6" />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-7 text-center" aria-hidden>
              {WEEKDAYS.map((w, i) => (
                <span key={i} className="font-label text-[10px] tracking-[0.14em] text-muted/70 uppercase">
                  {w}
                </span>
              ))}
            </div>

            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={key}
                initial={reduced ? false : { opacity: 0, x: dir * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: dir * -24 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="mt-3 grid grid-cols-7 gap-y-1.5"
                role="group"
                aria-label={`Days in ${monthName(month)} ${month.y}`}
              >
                {Array.from({ length: leadingBlanks(month) }, (_, i) => (
                  <span key={`b${i}`} aria-hidden />
                ))}
                {Array.from({ length: daysIn(month) }, (_, i) => {
                  const d = i + 1;
                  const k = dayKey(month.y, month.m, d);
                  const open = openDays.has(k);
                  const selected = k === activeDay;
                  const loading = data === undefined && k >= today.key;
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={!open}
                      aria-pressed={selected}
                      aria-label={`${fmtDay(k)}${open ? "" : ", closed"}`}
                      onClick={() => pickDay(k)}
                      className={`group relative mx-auto flex h-11 w-11 items-center justify-center rounded-full font-display text-[15px] tabular-nums transition-colors sm:h-12 sm:w-12 ${
                        selected
                          ? "font-bold text-white"
                          : open
                            ? "font-semibold text-fg hover:bg-accent/15"
                            : loading
                              ? "animate-pulse text-muted/40"
                              : "text-muted/30"
                      } ${k === today.key && !selected ? "ring-1 ring-white/10 ring-inset" : ""}`}
                    >
                      {selected && (
                        <motion.span
                          layoutId={orbId}
                          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 40 }}
                          className="absolute inset-0 rounded-full bg-accent shadow-[0_0_28px_rgb(var(--glow)/0.6),inset_0_1px_0_rgb(255_255_255/0.25)]"
                        />
                      )}
                      <span className="relative">{d}</span>
                      {open && !selected && (
                        <span aria-hidden className="absolute bottom-1.5 h-1 w-1 rounded-full bg-accent/80 transition-transform group-hover:scale-125" />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {data === "error" && (
              <p className="mt-6 text-sm text-muted">
                The calendar did not load.{" "}
                <button type="button" onClick={retry} className="text-accent hover:underline">
                  Try again
                </button>{" "}
                or email{" "}
                <a href={`mailto:${facts.email}`} className="text-fg underline underline-offset-4">
                  {facts.email}
                </a>
                .
              </p>
            )}
            {days && openDays.size === 0 && (
              <p className="mt-6 text-sm text-muted">
                Nothing open in {monthName(month)}.{" "}
                {canNext && (
                  <button type="button" onClick={() => go(1)} className="text-accent hover:underline">
                    See {monthName(addMonths(month, 1))}
                  </button>
                )}
              </p>
            )}

            <ZoneSelect
              tz={tz}
              onChange={(z) => {
                setTz(z);
                setDay(null);
              }}
            />
          </motion.div>

          {/* Hours, once a day is picked */}
          <AnimatePresence mode="popLayout">
            {activeDay && (
              <motion.div
                key="hours"
                ref={hoursRef}
                initial={reduced ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 16, transition: { duration: 0.2 } }}
                transition={{ duration: 0.5, ease: EASE, delay: reduced ? 0 : 0.08 }}
                className="w-full max-w-[23rem] scroll-mt-28 @3xl:w-[17rem] @3xl:pt-1.5"
              >
                <h3 className="text-2xl font-semibold tracking-tight">
                  {fmtDay(activeDay, "short").replace(",", "")}. <span className="text-muted">Pick a time.</span>
                </h3>
                {notice && (
                  <p className="mt-3 text-sm text-amber-300" role="status">
                    {notice}
                  </p>
                )}
                <ul
                  key={activeDay}
                  className="mt-6 grid grid-cols-3 gap-2 @3xl:max-h-[22rem] @3xl:grid-cols-2 @3xl:overflow-y-auto @3xl:pr-1 @3xl:pb-8 @3xl:[mask-image:linear-gradient(to_bottom,black_calc(100%-3rem),transparent)]"
                >
                  {times.map((t, i) => (
                    <motion.li
                      key={t}
                      initial={reduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE, delay: reduced ? 0 : 0.12 + i * 0.022 }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSlot(t);
                          setNotice("");
                          setStep("details");
                        }}
                        className="h-11 w-full rounded-full border border-white/10 bg-white/[0.02] font-display text-sm font-semibold tabular-nums transition-all hover:border-accent/70 hover:bg-accent/10 hover:shadow-[0_0_24px_rgb(var(--glow)/0.25)] focus-visible:border-accent focus-visible:outline-none"
                      >
                        {fmtTime(t, tz, h12)}
                      </button>
                    </motion.li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-muted">{length} minutes on a video call. The link comes with your invite.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Details({
  event,
  slot,
  tz,
  h12,
  prefill,
  step,
  setStep,
  onTaken,
  onBooked,
}: {
  event: CalEvent;
  slot: string;
  tz: string;
  h12: boolean;
  prefill: Prefill;
  step: Step;
  setStep: (s: Step) => void;
  onTaken: (message: string) => void;
  onBooked: (start: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(prefill.email ?? "");
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [honeypot, setHoneypot] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [field, setField] = useState("");

  async function book() {
    setBusy(true);
    setError("");
    setField("");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: slot,
          timeZone: tz,
          name,
          email,
          answers,
          code: code || undefined,
          prefill: { company: prefill.company, estimate: prefill.estimate },
          attribution: getAttribution(),
          website: honeypot,
        }),
      });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; start?: string; error?: string; reason?: string; field?: string };
      if (res.ok && d.ok) {
        onBooked(d.start || slot);
        return;
      }
      if (d.reason === "taken") return onTaken(d.error || "That time was just taken. Pick another one.");
      if (d.reason === "code") {
        setStep("verify");
        setError(d.error || "That code did not work.");
      } else {
        if (d.field) {
          setField(d.field);
          setStep("details");
        }
        setError(d.error || "We could not book that time. Try again.");
      }
    } catch {
      setError(`We could not reach the calendar. Try again, or email ${facts.email}.`);
    } finally {
      setBusy(false);
    }
  }

  async function sendCode() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/book/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(d.error || "We could not send the code.");
        return;
      }
      setCode("");
      setStep("verify");
    } catch {
      setError("We could not send the code. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitDetails(e: FormEvent) {
    e.preventDefault();
    if (event.verifyEmail) await sendCode();
    else await book();
  }

  const when = (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => setStep("pick")}
        aria-label="Back to the calendar"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-fg transition-colors hover:border-white/30"
      >
        <Chevron d="m15 6-6 6 6 6" />
      </button>
      <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 font-display text-sm font-semibold tabular-nums shadow-[0_0_24px_rgb(var(--glow)/0.2)]">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
        {fmtDay(dayOf(slot, tz), "short")}, {fmtTime(slot, tz, h12)} to {fmtTime(plusMinutes(slot, event.length), tz, h12)}
      </span>
    </div>
  );

  if (step === "verify") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void book();
        }}
        className="mx-auto max-w-xl"
      >
        {when}
        <h3 className="mt-10 text-3xl font-semibold tracking-tight sm:text-4xl">
          Check your inbox. <span className="text-muted">One code and you are in.</span>
        </h3>
        <p className="mt-3 text-sm text-muted">
          We emailed a 6-digit code to <span className="text-fg">{email}</span>. It can take a minute, and it may land in spam.
        </p>
        <CodeInput value={code} onChange={setCode} />
        {error && (
          <p className="mt-5 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <ShinyButton type="submit" disabled={busy || code.length < 6}>
            {busy ? "Booking" : "Confirm the call"}
          </ShinyButton>
          <button type="button" disabled={busy} onClick={() => void sendCode()} className="text-sm text-muted hover:text-fg">
            Send a new code
          </button>
          <button type="button" onClick={() => setStep("details")} className="text-sm text-muted hover:text-fg">
            Change email
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={submitDetails} className="mx-auto max-w-2xl">
      {when}
      <h3 className="mt-10 text-3xl font-semibold tracking-tight sm:text-4xl">
        Almost booked. <span className="text-muted">Tell us what to clip.</span>
      </h3>
      <div className="mt-10 grid gap-x-8 gap-y-7 @xl:grid-cols-2">
        <Field label="Your name" error={field === "name"}>
          <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
        </Field>
        <Field label="Work email" error={field === "email"}>
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
        </Field>
        {event.fields.map((f) => (
          <div key={f.slug} className="@xl:col-span-2">
            <Question f={f} value={answers[f.slug]} error={field === f.slug} onChange={(v) => setAnswers((a) => ({ ...a, [f.slug]: v }))} />
          </div>
        ))}
      </div>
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
      {error && (
        <p className="mt-6 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <ShinyButton type="submit" disabled={busy}>
          {busy ? "One moment" : event.verifyEmail ? "Continue" : "Book the call"}
        </ShinyButton>
        <p className="text-xs text-muted">
          We use your answers to prepare the call.{" "}
          <Link href="/privacy" className="text-fg/80 underline underline-offset-4 hover:text-fg">
            Privacy
          </Link>
        </p>
      </div>
    </form>
  );
}

/** Six boxes over one real input, so paste, autofill and screen readers all work. */
function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="relative mt-8 flex w-fit gap-2 sm:gap-3">
      {Array.from({ length: 6 }, (_, i) => {
        const active = focused && i === Math.min(value.length, 5);
        return (
          <span
            key={i}
            aria-hidden
            className={`flex h-14 w-11 items-center justify-center rounded-2xl border font-display text-2xl font-semibold tabular-nums transition-all sm:h-16 sm:w-13 ${
              active ? "border-accent shadow-[0_0_24px_rgb(var(--glow)/0.35)]" : value[i] ? "border-white/25" : "border-white/10"
            }`}
          >
            {value[i] ?? ""}
          </span>
        );
      })}
      <input
        autoFocus
        aria-label="6-digit code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="absolute inset-0 h-full w-full cursor-text opacity-0"
      />
    </div>
  );
}

function Question({
  f,
  value,
  error,
  onChange,
}: {
  f: BookingField;
  value: string | boolean | undefined;
  error: boolean;
  onChange: (v: string | boolean) => void;
}) {
  const text = typeof value === "string" ? value : "";
  const label = `${f.label}${f.required ? "" : " (optional)"}`;

  if (f.type === "checkbox") {
    return (
      <label className="flex items-start gap-3 text-sm text-fg/85">
        <input
          type="checkbox"
          required={f.required}
          checked={value === true}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 accent-[var(--accent)]"
        />
        {label}
      </label>
    );
  }

  // A handful of options reads faster as chips than as a dropdown.
  if ((f.type === "select" || f.type === "radio") && f.options && f.options.length <= 6) {
    return (
      <fieldset>
        <legend className={`text-xs ${error ? "text-red-400" : "text-muted"}`}>{label}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {f.options.map((o) => (
            <label
              key={o}
              className={`cursor-pointer rounded-full border px-4 py-2.5 font-display text-sm font-semibold tabular-nums transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                text === o
                  ? "border-accent bg-accent/15 text-fg shadow-[0_0_20px_rgb(var(--glow)/0.25)]"
                  : "border-white/10 text-fg/75 hover:border-white/30 hover:text-fg"
              }`}
            >
              <input type="radio" name={f.slug} value={o} required={f.required} checked={text === o} onChange={() => onChange(o)} className="sr-only" />
              {optionLabel(o)}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <Field label={label} error={error}>
      {f.type === "textarea" ? (
        <textarea
          required={f.required}
          rows={2}
          placeholder={f.placeholder}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className={`${INPUT} resize-none`}
        />
      ) : f.type === "select" || f.type === "radio" ? (
        <select required={f.required} value={text} onChange={(e) => onChange(e.target.value)} className={`${INPUT} bg-bg`}>
          <option value="">Choose one</option>
          {f.options?.map((o) => (
            <option key={o} value={o}>
              {optionLabel(o)}
            </option>
          ))}
        </select>
      ) : (
        <input
          required={f.required}
          type={f.type === "url" ? "url" : f.type === "phone" ? "tel" : f.type === "number" ? "number" : "text"}
          placeholder={f.placeholder}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT}
        />
      )}
    </Field>
  );
}

function Field({ label, error, children }: { label: string; error?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className={`text-xs ${error ? "text-red-400" : "text-muted"}`}>{label}</span>
      {children}
    </label>
  );
}

function ZoneSelect({ tz, onChange }: { tz: string; onChange: (tz: string) => void }) {
  const zones = useMemo(() => allZones(tz), [tz]);
  // The select sits invisibly over the zone's name, so the line stays as short as the name.
  return (
    <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted @3xl:justify-start">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <span className="whitespace-nowrap">Times in</span>
      <span className="relative inline-flex min-w-0 items-center gap-1 rounded text-fg/85 underline decoration-white/20 underline-offset-4 hover:text-fg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
        <span className="truncate">{zoneName(tz)}</span>
        <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
        <select
          value={tz}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Time zone"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        >
          {zones.map((z) => (
            <option key={z} value={z} className="bg-bg">
              {zoneName(z)}
            </option>
          ))}
        </select>
      </span>
      <span className="whitespace-nowrap text-muted/70">{zoneOffset(tz)}</span>
    </div>
  );
}

function RoundButton({ label, disabled, onClick, d }: { label: string; disabled: boolean; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-fg transition-all hover:border-accent/60 hover:shadow-[0_0_20px_rgb(var(--glow)/0.25)] disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:border-white/10 disabled:hover:shadow-none"
    >
      <Chevron d={d} />
    </button>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Unreachable() {
  return (
    <div className="py-6 text-center">
      <h3 className="text-2xl font-semibold tracking-tight">
        The calendar is offline. <span className="text-muted">Email works.</span>
      </h3>
      <p className="mt-3 text-sm text-muted">
        Send two times that suit you to{" "}
        <a href={`mailto:${facts.email}`} className="text-fg underline underline-offset-4">
          {facts.email}
        </a>{" "}
        and we will send the invite.
      </p>
    </div>
  );
}
