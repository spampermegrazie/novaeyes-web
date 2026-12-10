"use client";

import { useState, useTransition } from "react";
import { saveOnboarding, type PortalState } from "@/app/app/client/actions";
import { BTN, BTN_PRIMARY, INPUT } from "@/components/dashboard/styles";
import { Notice } from "@/components/dashboard/forms";

// One onboarding form to fill in. Answers save as a draft any time; Send checks the required ones.

type Q = { id?: string; label: string; type?: string; help?: string | null; options?: string[]; required?: boolean };
type Answer = string | string[];

const CHOICE = "flex cursor-pointer items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 text-[15px] ring-1 ring-inset ring-white/[0.05] transition-colors has-[:checked]:bg-accent/10 has-[:checked]:ring-accent/40";

function Question({ q, value, onChange }: { q: Q; value: Answer | undefined; onChange: (v: Answer) => void }) {
  const id = q.id ?? q.label;
  const text = typeof value === "string" ? value : "";
  const many = Array.isArray(value) ? value : [];
  switch (q.type) {
    case "long_text":
      return <textarea id={id} rows={4} value={text} onChange={(e) => onChange(e.target.value)} className={`${INPUT} resize-y`} />;
    case "multiple_choice":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          {(q.options ?? []).map((o) => (
            <label key={o} className={CHOICE}>
              <input type="radio" name={id} checked={text === o} onChange={() => onChange(o)} className="accent-[#3b82f6]" />
              {o}
            </label>
          ))}
        </div>
      );
    case "checkboxes":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          {(q.options ?? []).map((o) => (
            <label key={o} className={CHOICE}>
              <input type="checkbox" checked={many.includes(o)} onChange={(e) => onChange(e.target.checked ? [...many, o] : many.filter((x) => x !== o))} className="accent-[#3b82f6]" />
              {o}
            </label>
          ))}
        </div>
      );
    case "dropdown":
      return (
        <select id={id} value={text} onChange={(e) => onChange(e.target.value)} className={`${INPUT} bg-transparent`}>
          <option value="">Pick one</option>
          {(q.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    case "link":
      return <input id={id} type="url" inputMode="url" placeholder="https://" value={text} onChange={(e) => onChange(e.target.value)} className={INPUT} />;
    case "date":
      return <input id={id} type="date" value={text} onChange={(e) => onChange(e.target.value)} className={`${INPUT} [color-scheme:dark]`} />;
    default:
      return <input id={id} value={text} onChange={(e) => onChange(e.target.value)} className={INPUT} />;
  }
}

export function OnboardingForm({ id, questions, initial }: { id: string; questions: Q[]; initial: Record<string, unknown> }) {
  const [answers, setAnswers] = useState<Record<string, Answer>>(() => {
    const a: Record<string, Answer> = {};
    for (const [k, v] of Object.entries(initial ?? {})) a[k] = Array.isArray(v) ? v.map(String) : String(v ?? "");
    return a;
  });
  const [state, setState] = useState<PortalState | null>(null);
  const [pending, start] = useTransition();
  const run = (submit: boolean) => start(async () => setState(await saveOnboarding(id, answers, submit)));

  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        run(true);
      }}
    >
      <ol className="space-y-8">
        {questions.map((q, i) => {
          const key = q.id ?? String(i);
          return (
            <li key={key}>
              <label htmlFor={q.type === "multiple_choice" || q.type === "checkboxes" ? undefined : (q.id ?? q.label)} className="block">
                <span className="font-display text-[15px] font-semibold">
                  {q.label}
                  {q.required && <span className="text-muted"> (required)</span>}
                </span>
                {q.help && <span className="mt-1 block text-[14px] text-muted">{q.help}</span>}
              </label>
              <div className="mt-3">
                <Question q={q} value={answers[key]} onChange={(v) => setAnswers((a) => ({ ...a, [key]: v }))} />
              </div>
            </li>
          );
        })}
      </ol>
      <Notice state={state} />
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" disabled={pending} onClick={() => run(false)} className={BTN}>
          Save for later
        </button>
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Sending" : "Send answers"}
        </button>
      </div>
    </form>
  );
}
