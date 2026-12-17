"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { addWorkflowStep, deleteWorkflowStep, saveWorkflowStep, sendWorkflowTest, setWorkflowStepActive } from "@/app/app/admin/actions";
import { MIN, ordered, render, sampleVars, sendTime, timingLabel, VARIABLES, type WorkflowStep } from "@/lib/workflow";
import { BTN, BTN_DANGER, BTN_PRIMARY, INPUT, TILE } from "./styles";

type Step = WorkflowStep & { active: boolean };
// The underline input, without the full width, for the When row.
const INLINE = INPUT.replace("w-full ", "");
const UNITS = [
  { id: "m", label: "minutes", min: 1 },
  { id: "h", label: "hours", min: 60 },
  { id: "d", label: "days", min: 1440 },
] as const;
type Unit = (typeof UNITS)[number]["id"];

const split = (min: number): { amount: number; unit: Unit } =>
  min > 0 && min % 1440 === 0 ? { amount: min / 1440, unit: "d" } : min > 0 && min % 60 === 0 ? { amount: min / 60, unit: "h" } : { amount: min, unit: "m" };

/** How many of the active steps reach someone who books this far ahead. */
function reach(steps: Step[], hoursAhead: number) {
  const callAt = hoursAhead * 60 * MIN;
  return steps.filter((s) => s.active && sendTime(s, 0, callAt) !== null).length;
}

export function WorkflowEditor({ steps, sent }: { steps: Step[]; sent: Record<string, number> }) {
  const list = ordered(steps);
  const [open, setOpen] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const active = steps.filter((s) => s.active).length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-semibold">Call booking sequence</h2>
          <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-muted">
            Every call booked through the site gets these, from the moment they book to the moment you talk. Cancelled calls stop getting them, moved calls follow the new
            time. Emails whose time has already passed when someone books are skipped.
          </p>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const r = await addWorkflowStep();
              if (r.error) setError(r.error);
              else if (r.id) setOpen(r.id);
            })
          }
          className={BTN_PRIMARY}
        >
          Add an email
        </button>
      </div>
      {error && <p className="text-[13px] text-red-300">{error}</p>}

      <div className={`${TILE} p-6 sm:p-7`}>
        <p className="text-[14px] text-muted">
          {active} active. Someone who books 3 days out gets <strong className="font-display text-fg">{reach(steps, 72)}</strong>, a week out{" "}
          <strong className="font-display text-fg">{reach(steps, 168)}</strong>, the day before <strong className="font-display text-fg">{reach(steps, 24)}</strong>.
        </p>
        <ol className="relative mt-6 space-y-3 before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-px before:bg-white/[0.08]">
          <Milestone label="They book" detail="The pre-call video page opens right away." />
          {list.map((s) => (
            <StepCard key={s.id} step={s} sent={sent[s.id] ?? 0} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} />
          ))}
          <Milestone label="The call" detail="Google Meet, from the calendar invite." end />
        </ol>
      </div>

      <details className={`${TILE} group p-6 sm:p-7`}>
        <summary className="cursor-pointer list-none font-display text-[14px] font-semibold [&::-webkit-details-marker]:hidden">
          Things you can put in an email <span className="text-muted">({VARIABLES.length})</span>
        </summary>
        <dl className="mt-4 grid gap-x-8 gap-y-2 text-[13px] sm:grid-cols-2">
          {VARIABLES.map((v) => (
            <div key={v.key} className="flex gap-3">
              <dt className="font-mono text-accent">{`{${v.key}}`}</dt>
              <dd className="text-muted">{v.about}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

function Milestone({ label, detail, end }: { label: string; detail: string; end?: boolean }) {
  return (
    <li className="relative flex items-center gap-4 py-1 pl-0">
      <span aria-hidden className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${end ? "bg-accent shadow-[0_0_14px_rgb(var(--glow)/0.6)]" : "bg-white/[0.12]"}`}>
        <span className={`h-2 w-2 rounded-full ${end ? "bg-white" : "bg-fg/70"}`} />
      </span>
      <span className="font-display text-[14px] font-semibold">{label}</span>
      <span className="text-[13px] text-muted">{detail}</span>
    </li>
  );
}

function StepCard({ step, sent, open, onToggle }: { step: Step; sent: number; open: boolean; onToggle: () => void }) {
  const [pending, start] = useTransition();
  const [active, setActive] = useState(step.active);
  return (
    <li className="relative flex gap-4">
      <span aria-hidden className={`relative z-10 mt-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-1 ${active ? "bg-bg ring-accent/60" : "bg-bg ring-white/15"}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-accent" : "bg-white/30"}`} />
      </span>
      <div className={`min-w-0 flex-1 rounded-2xl ring-1 ring-inset transition-colors ${open ? "bg-white/[0.04] ring-white/[0.08]" : "ring-white/[0.05] hover:bg-white/[0.025]"} ${active ? "" : "opacity-70"}`}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
          <button type="button" onClick={onToggle} aria-expanded={open} className="min-w-0 flex-1 text-left">
            <span className="block text-[13px] text-muted">{timingLabel(step)}</span>
            <span className="block truncate font-display text-[15px] font-semibold">{step.subject}</span>
          </button>
          <span className="text-[12px] text-muted tabular-nums">{sent} sent, 30 days</span>
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted">
            <input
              type="checkbox"
              checked={active}
              disabled={pending}
              onChange={(e) => {
                const next = e.target.checked;
                setActive(next);
                start(async () => {
                  const r = await setWorkflowStepActive(step.id, next);
                  if (r.error) setActive(!next);
                });
              }}
              className="accent-[var(--accent)]"
            />
            On
          </label>
          <button type="button" onClick={onToggle} className="font-display text-[13px] font-semibold text-accent hover:text-fg">
            {open ? "Close" : "Edit"}
          </button>
        </div>
        {open && <StepForm step={{ ...step, active }} />}
      </div>
    </li>
  );
}

function StepForm({ step }: { step: Step }) {
  const init = split(step.offset_minutes);
  const [anchor, setAnchor] = useState(step.anchor);
  const [amount, setAmount] = useState(String(init.amount));
  const [unit, setUnit] = useState<Unit>(init.unit);
  const [subject, setSubject] = useState(step.subject);
  const [body, setBody] = useState(step.body);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const area = useRef<HTMLTextAreaElement>(null);
  const vars = useMemo(() => sampleVars(), []);
  const minutes = Math.round((Number(amount) || 0) * (UNITS.find((u) => u.id === unit)?.min ?? 1));

  const insert = (key: string) => {
    const el = area.current;
    const token = `{${key}}`;
    if (!el) return setBody((b) => b + token);
    const s = el.selectionStart ?? body.length;
    const e = el.selectionEnd ?? body.length;
    setBody(body.slice(0, s) + token + body.slice(e));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + token.length, s + token.length);
    });
  };

  const run = (fn: () => Promise<{ ok?: boolean; error?: string; message?: string }>) =>
    start(async () => {
      setStatus(null);
      const r = await fn();
      setStatus(r.error ? { ok: false, text: r.error } : { ok: true, text: r.message ?? "Done." });
    });

  return (
    <div className="grid gap-6 border-t border-white/[0.06] px-4 pt-5 pb-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <div>
          <span className="font-display text-[13px] font-semibold text-muted">When</span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              aria-label="How long"
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${INLINE} w-20 tabular-nums`}
            />
            <select aria-label="Unit" value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className={`${INLINE} bg-bg`}>
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
            <select aria-label="Counted from" value={anchor} onChange={(e) => setAnchor(e.target.value as Step["anchor"])} className={`${INLINE} bg-bg`}>
              <option value="after_booking">after they book</option>
              <option value="before_call">before the call</option>
            </select>
          </div>
        </div>
        <label className="block">
          <span className="font-display text-[13px] font-semibold text-muted">Subject</span>
          <input value={subject} maxLength={200} onChange={(e) => setSubject(e.target.value)} className={INPUT} />
        </label>
        <label className="block">
          <span className="font-display text-[13px] font-semibold text-muted">Email</span>
          <textarea ref={area} rows={11} value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} className={`${INPUT} resize-y font-sans leading-relaxed`} />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {VARIABLES.map((v) => (
            <button
              key={v.key}
              type="button"
              title={v.about}
              onClick={() => insert(v.key)}
              className="rounded-full bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-fg/80 transition-colors hover:bg-white/[0.11] hover:text-fg"
            >
              {`{${v.key}}`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => saveWorkflowStep(step.id, { anchor, offset_minutes: minutes, subject, body, active: step.active }))}
            className={BTN_PRIMARY}
          >
            Save
          </button>
          <button type="button" disabled={pending} onClick={() => run(() => sendWorkflowTest(subject, body))} className={BTN}>
            Send me a test
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (window.confirm("Delete this email from the sequence?")) run(() => deleteWorkflowStep(step.id));
            }}
            className={BTN_DANGER}
          >
            Delete
          </button>
          {status && (
            <span role="status" className={`text-[13px] ${status.ok ? "text-accent" : "text-red-300"}`}>
              {status.text}
            </span>
          )}
        </div>
      </div>
      <div className="min-w-0">
        <span className="font-display text-[13px] font-semibold text-muted">Preview, {timingLabel({ anchor, offset_minutes: minutes }).toLowerCase()}</span>
        <div className="mt-2 rounded-2xl bg-black/25 p-5 ring-1 ring-inset ring-white/[0.05]">
          <p className="font-display text-[14px] font-semibold">{render(subject, vars)}</p>
          <pre className="mt-3 font-sans text-[14px] leading-relaxed whitespace-pre-wrap text-fg/85">{render(body, vars)}</pre>
        </div>
      </div>
    </div>
  );
}
