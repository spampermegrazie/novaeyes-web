"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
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
  fmtMonth,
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

// Our own booking calendar on the Cal.com API: Cal keeps availability, invites and the Meet link,
// this draws the month, the open times and the questions in the site's design. Bookings land in
// Cal (and its emails) and in the admin's Leads as call booked.

type Prefill = { email?: string; company?: string; estimate?: string };
type Slots = Record<string, string[]>;
type Step = "pick" | "details" | "verify";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS_AHEAD = 3;
const noop = () => () => {};

// $5000 - $10,000 reads as $5,000 to $10,000. Only the label changes; Cal gets its own value back.
const optionLabel = (o: string) =>
  o.replace(/\d{4,}/g, (n) => Number(n).toLocaleString("en-US")).replace(/\s+-\s+/g, " to ");

const INPUT =
  "w-full border-b border-line bg-transparent py-2.5 text-base outline-none transition-colors placeholder:text-muted/60 focus:border-accent";

export function BookingCalendar({ event = null, prefill = {} }: { event?: CalEvent | null; prefill?: Prefill }) {
  // Time zone and clock format come from the visitor's browser, so the calendar renders on the client.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  if (!ready) return <Frame aside={<div className="h-40" />} busy />;
  return <Calendar initialEvent={event} prefill={prefill} />;
}

function Calendar({ initialEvent, prefill }: { initialEvent: CalEvent | null; prefill: Prefill }) {
  const router = useRouter();
  const [event, setEvent] = useState<CalEvent | null>(initialEvent);
  const [eventFailed, setEventFailed] = useState(false);
  const [tz, setTz] = useState(detectZone);
  const [h12, setH12] = useState(detect12h);
  const today = useMemo(() => todayIn(tz), [tz]);
  const [month, setMonth] = useState<Month>(() => ({ y: today.y, m: today.m }));
  const [slots, setSlots] = useState<Record<string, Slots | "error">>({});
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("pick");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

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
  const openDays = useMemo(() => (days ? Object.keys(days).filter((k) => days[k].length).sort() : []), [days]);
  const activeDay = day && openDays.includes(day) ? day : (openDays[0] ?? null);
  const times = activeDay && days ? days[activeDay] : [];

  const canPrev = monthIndex(month) > monthIndex(today);
  const canNext = monthIndex(month) < monthIndex(today) + MONTHS_AHEAD;
  const length = event?.length ?? 30;

  function retry() {
    setSlots((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAttempt((n) => n + 1);
  }

  function pickTime(iso: string) {
    setSlot(iso);
    setNotice("");
    setStep("details");
  }

  function slotTaken() {
    // Someone else booked it first: drop it from the list and send the visitor back to the times.
    if (slot && activeDay) {
      setSlots((prev) => {
        const cur = prev[key];
        if (!cur || cur === "error") return prev;
        return { ...prev, [key]: { ...cur, [activeDay]: (cur[activeDay] ?? []).filter((t) => t !== slot) } };
      });
    }
    setSlot(null);
    setStep("pick");
    setNotice("That time was just taken. Pick another one.");
  }

  if (eventFailed && !event) return <Unreachable />;

  const summary = slot ? (
    <div className="rounded-2xl border border-accent/30 bg-accent/[0.06] p-4">
      <p className="font-display text-sm font-semibold">{fmtDay(dayOf(slot, tz))}</p>
      <p className="mt-0.5 text-sm text-fg/80 tabular-nums">
        {fmtTime(slot, tz, h12)} to {fmtTime(plusMinutes(slot, length), tz, h12)}
      </p>
      {step !== "pick" && (
        <button type="button" onClick={() => setStep("pick")} className="mt-2 text-xs text-accent hover:underline">
          Change time
        </button>
      )}
    </div>
  ) : null;

  const aside = (
    <>
      <p className="font-label text-[10px] tracking-[0.14em] text-accent uppercase">Reach audit</p>
      <h2 className="mt-3 text-xl font-semibold tracking-tight">{length}-minute call with NovaEyes</h2>
      <ul className="mt-5 space-y-3 text-sm text-fg/85">
        <li className="flex items-center gap-3">
          <Icon d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          {length} minutes
        </li>
        <li className="flex items-center gap-3">
          <Icon d="M15 10.5 20 7v10l-5-3.5M4 7h11v10H4z" />
          {event?.location ?? "Video call"}, link in your invite
        </li>
        <li className="flex items-start gap-3">
          <Icon d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          <ZoneSelect
            tz={tz}
            onChange={(z) => {
              setTz(z);
              setDay(null);
              setSlot(null);
              setStep("pick");
            }}
          />
        </li>
      </ul>
      {summary && <div className="mt-6">{summary}</div>}
    </>
  );

  if (step !== "pick" && slot && event) {
    return (
      <Frame aside={aside}>
        <Details
          event={event}
          slot={slot}
          tz={tz}
          prefill={prefill}
          step={step}
          setStep={setStep}
          onTaken={slotTaken}
          onBooked={(start) => router.push(`/thank-you?start=${encodeURIComponent(start)}&tz=${encodeURIComponent(tz)}`)}
        />
      </Frame>
    );
  }

  return (
    <Frame aside={aside}>
      <div className="grid gap-8 @2xl:grid-cols-[minmax(0,1fr)_12.5rem] @2xl:gap-10">
        {/* Month */}
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold" aria-live="polite">
              {fmtMonth(month)}
            </h3>
            <div className="flex gap-1">
              <NavButton label="Previous month" disabled={!canPrev} onClick={() => setMonth(addMonths(month, -1))} d="m15 6-6 6 6 6" />
              <NavButton label="Next month" disabled={!canNext} onClick={() => setMonth(addMonths(month, 1))} d="m9 6 6 6-6 6" />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-1 text-center" role="group" aria-label={`Days in ${fmtMonth(month)}`}>
            {WEEKDAYS.map((w) => (
              <div key={w} className="pb-2 font-label text-[9px] tracking-[0.12em] text-muted uppercase" aria-hidden>
                {w}
              </div>
            ))}
            {Array.from({ length: leadingBlanks(month) }, (_, i) => (
              <div key={`b${i}`} aria-hidden />
            ))}
            {Array.from({ length: daysIn(month) }, (_, i) => {
              const d = i + 1;
              const k = dayKey(month.y, month.m, d);
              const open = openDays.includes(k);
              const selected = k === activeDay;
              const isToday = k === today.key;
              const loading = data === undefined && k >= today.key;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={!open}
                  aria-pressed={selected}
                  aria-label={`${fmtDay(k)}${open ? `, ${days?.[k]?.length ?? 0} open times` : ", no open times"}`}
                  onClick={() => {
                    setDay(k);
                    setNotice("");
                  }}
                  className={`relative mx-auto flex aspect-square w-full max-w-12 items-center justify-center rounded-xl text-sm tabular-nums transition-colors ${
                    selected
                      ? "bg-accent font-semibold text-accent-ink shadow-[0_0_24px_rgb(var(--glow)/0.35)]"
                      : open
                        ? "bg-white/[0.05] font-medium text-fg hover:bg-accent/20 hover:text-fg"
                        : loading
                          ? "animate-pulse bg-white/[0.02] text-muted/50"
                          : "text-muted/40"
                  }`}
                >
                  {d}
                  {isToday && <span aria-hidden className={`absolute bottom-1.5 h-1 w-1 rounded-full ${selected ? "bg-accent-ink" : "bg-accent"}`} />}
                </button>
              );
            })}
          </div>
          {data === "error" && (
            <p className="mt-5 text-sm text-muted">
              The calendar did not load.{" "}
              <button type="button" onClick={retry} className="text-accent hover:underline">
                Try again
              </button>{" "}
              or email <a href={`mailto:${facts.email}`} className="text-fg underline underline-offset-4">{facts.email}</a>.
            </p>
          )}
          {days && openDays.length === 0 && (
            <p className="mt-5 text-sm text-muted">
              No open times left in {fmtMonth(month).split(" ")[0]}.{" "}
              {canNext && (
                <button type="button" onClick={() => setMonth(addMonths(month, 1))} className="text-accent hover:underline">
                  See next month
                </button>
              )}
            </p>
          )}
        </div>

        {/* Times */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold">{activeDay ? fmtDay(activeDay, "short") : "Times"}</h3>
            <div className="flex rounded-lg border border-line p-0.5 text-xs" role="group" aria-label="Clock format">
              {[
                { v: true, l: "12h" },
                { v: false, l: "24h" },
              ].map((o) => (
                <button
                  key={o.l}
                  type="button"
                  aria-pressed={h12 === o.v}
                  onClick={() => setH12(o.v)}
                  className={`rounded-md px-2 py-1 ${h12 === o.v ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg"}`}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </div>
          {notice && (
            <p className="mt-4 text-sm text-amber-300" role="status">
              {notice}
            </p>
          )}
          <div className="mt-5 grid grid-cols-3 gap-2 @2xl:max-h-[22rem] @2xl:grid-cols-1 @2xl:overflow-y-auto @2xl:pr-1 @2xl:pb-6 @2xl:[mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]">
            {data === undefined &&
              Array.from({ length: 6 }, (_, i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-white/[0.03]" />)}
            {times.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => pickTime(t)}
                className="h-11 rounded-xl border border-line text-sm font-medium tabular-nums transition-colors hover:border-accent hover:bg-accent/10"
              >
                {fmtTime(t, tz, h12)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}

function Details({
  event,
  slot,
  tz,
  prefill,
  step,
  setStep,
  onTaken,
  onBooked,
}: {
  event: CalEvent;
  slot: string;
  tz: string;
  prefill: Prefill;
  step: Step;
  setStep: (s: Step) => void;
  onTaken: () => void;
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
      if (d.reason === "taken") return onTaken();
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
        return false;
      }
      setStep("verify");
      return true;
    } catch {
      setError("We could not send the code. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submitDetails(e: FormEvent) {
    e.preventDefault();
    if (event.verifyEmail) await sendCode();
    else await book();
  }

  if (step === "verify") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void book();
        }}
        className="max-w-md"
      >
        <h3 className="text-xl font-semibold tracking-tight">Check your inbox.</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Cal.com, our booking system, sent a 6-digit code to <span className="text-fg">{email}</span>. Enter it to confirm the call.
        </p>
        <label className="mt-8 block">
          <span className="text-xs text-muted">Code</span>
          <input
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={`${INPUT} font-display text-2xl tracking-[0.4em] tabular-nums`}
          />
        </label>
        {error && (
          <p className="mt-4 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <SubmitButton busy={busy}>Confirm booking</SubmitButton>
          <button type="button" disabled={busy} onClick={() => void sendCode()} className="text-sm text-muted hover:text-fg">
            Send a new code
          </button>
          <button type="button" onClick={() => setStep("details")} className="text-sm text-muted hover:text-fg">
            Use another email
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={submitDetails} className="max-w-xl">
      <h3 className="text-xl font-semibold tracking-tight">A few details.</h3>
      <p className="mt-2 text-sm text-muted">So the call starts with your content, not with questions.</p>
      <div className="mt-8 grid gap-6 @xl:grid-cols-2">
        <Field label="Your name" error={field === "name"}>
          <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
        </Field>
        <Field label="Work email" error={field === "email"}>
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT}
          />
        </Field>
        {event.fields.map((f) => (
          <div key={f.slug} className={f.type === "text" || f.type === "url" || f.type === "phone" || f.type === "number" ? "" : "@xl:col-span-2"}>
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
      <p className="mt-6 text-xs leading-relaxed text-muted">
        Your answers go to Cal.com, which sends the invite, and to us, to prepare the call. See the{" "}
        <Link href="/privacy" className="text-fg/80 underline underline-offset-4 hover:text-fg">
          privacy policy
        </Link>
        .
      </p>
      {error && (
        <p className="mt-4 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <SubmitButton busy={busy}>{event.verifyEmail ? "Continue" : "Book the call"}</SubmitButton>
        <button type="button" onClick={() => setStep("pick")} className="text-sm text-muted hover:text-fg">
          Back to times
        </button>
      </div>
    </form>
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
        <input type="checkbox" required={f.required} checked={value === true} onChange={(e) => onChange(e.target.checked)} className="mt-1 accent-[var(--accent)]" />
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
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                text === o ? "border-accent bg-accent/15 text-fg" : "border-line text-fg/80 hover:border-muted/60"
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
          rows={3}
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

function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-display text-sm font-semibold text-accent-ink shadow-[0_0_32px_rgb(var(--glow)/0.35)] transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      {busy && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-ink/40 border-t-accent-ink" />}
      {busy ? "One moment" : children}
    </button>
  );
}

function ZoneSelect({ tz, onChange }: { tz: string; onChange: (tz: string) => void }) {
  const zones = useMemo(() => allZones(tz), [tz]);
  return (
    <label className="min-w-0">
      <span className="sr-only">Time zone</span>
      <select
        value={tz}
        onChange={(e) => onChange(e.target.value)}
        className="max-w-full cursor-pointer truncate bg-transparent text-sm text-fg/85 outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-accent"
      >
        {zones.map((z) => (
          <option key={z} value={z} className="bg-bg">
            {zoneName(z)}
          </option>
        ))}
      </select>
      <span className="block text-xs text-muted">{zoneOffset(tz)}</span>
    </label>
  );
}

function NavButton({ label, disabled, onClick, d }: { label: string; disabled: boolean; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg transition-colors hover:border-muted/60 disabled:cursor-not-allowed disabled:opacity-30"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Frame({ aside, children, busy }: { aside: ReactNode; children?: ReactNode; busy?: boolean }) {
  return (
    <div
      className="@container overflow-hidden rounded-3xl border border-line bg-bg-raised/60 shadow-[0_40px_120px_-60px_rgb(var(--glow)/0.35)]"
      aria-busy={busy || undefined}
    >
      <div className="grid @4xl:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="border-b border-line p-6 @4xl:border-r @4xl:border-b-0 @4xl:p-8">{aside}</div>
        <div className="min-h-[26rem] p-6 @4xl:p-8">{children}</div>
      </div>
    </div>
  );
}

function Unreachable() {
  return (
    <div className="rounded-3xl border border-line p-8">
      <h2 className="text-xl font-semibold tracking-tight">The calendar is not reachable right now.</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Email <a href={`mailto:${facts.email}`} className="text-fg underline underline-offset-4">{facts.email}</a> with two times that suit
        you, and we will send the invite.
      </p>
    </div>
  );
}
