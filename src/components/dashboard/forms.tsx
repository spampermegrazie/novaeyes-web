"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

// Form pieces for the dashboard: underline inputs like the website's forms, quiet buttons,
// a modal built on <dialog>, and a button that runs a server action and shows the outcome.

export const INPUT =
  "w-full border-b border-line bg-transparent py-2.5 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent disabled:opacity-50";

export const BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2 font-display text-xs font-semibold text-fg transition-[border-color,background-color,color] hover:border-muted/60 hover:bg-white/[0.03] disabled:cursor-wait disabled:opacity-60";
export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full border border-accent/60 bg-accent/15 px-4 py-2 font-display text-xs font-semibold text-fg shadow-[0_0_20px_rgb(var(--glow)/0.2)] transition-[background-color,box-shadow] hover:bg-accent/25 hover:shadow-[0_0_26px_rgb(var(--glow)/0.35)] disabled:cursor-wait disabled:opacity-60";
export const BTN_DANGER =
  "inline-flex items-center justify-center gap-2 rounded-full border border-red-500/30 px-4 py-2 font-display text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/10 disabled:cursor-wait disabled:opacity-60";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Toggle({ name, defaultChecked, label }: { name: string; defaultChecked?: boolean; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm select-none">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-5 w-9 shrink-0 rounded-full border border-line bg-bg transition-colors peer-checked:border-accent/60 peer-checked:bg-accent/30 peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 after:absolute after:top-0.5 after:left-0.5 after:h-3.5 after:w-3.5 after:rounded-full after:bg-muted after:transition-[translate,background-color] peer-checked:after:translate-x-4 peer-checked:after:bg-fg"
      />
      {label}
    </label>
  );
}

export function Notice({ state }: { state: { ok?: boolean; error?: string; message?: string; secret?: string } | null | undefined }) {
  if (!state || (!state.error && !state.message)) return null;
  return (
    <div
      role={state.error ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm ${state.error ? "border-red-500/30 bg-red-500/10 text-red-300" : "border-accent/30 bg-accent/10 text-fg"}`}
    >
      {state.error ?? state.message}
      {state.secret && <SecretValue value={state.secret} />}
    </div>
  );
}

function SecretValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="mt-2 flex items-center gap-3">
      <code className="rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-sm select-all">{value}</code>
      <button
        type="button"
        onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}
        className="font-display text-xs font-semibold text-accent hover:text-fg"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}

/** A centered modal. The trigger is any button content; children get a close() callback. */
export function Modal({
  trigger,
  triggerClass = BTN,
  title,
  children,
}: {
  trigger: ReactNode;
  triggerClass?: string;
  title: string;
  children: (close: () => void) => ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <>
      <button type="button" className={triggerClass} onClick={() => setOpen(true)}>
        {trigger}
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === ref.current && setOpen(false)}
        className="m-auto w-[min(34rem,calc(100vw-2rem))] max-w-none rounded-2xl border border-line bg-bg-raised p-0 text-fg shadow-[0_30px_80px_rgb(0_0_0/0.6)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl tracking-tight">{title}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted transition-colors hover:text-fg">
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>
            <div className="mt-6">{children(() => setOpen(false))}</div>
          </div>
        )}
      </dialog>
    </>
  );
}

/** Runs a server action on click (optionally after a confirm step) and shows what happened. */
export function ActionButton({
  action,
  children,
  className = BTN,
  confirm,
  pendingLabel,
  showResult = true,
}: {
  action: () => Promise<{ ok?: boolean; error?: string; message?: string; secret?: string }>;
  children: ReactNode;
  className?: string;
  confirm?: string;
  pendingLabel?: string;
  showResult?: boolean;
}) {
  const [pending, start] = useTransition();
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState<{ ok?: boolean; error?: string; message?: string; secret?: string } | null>(null);
  const run = () => start(async () => setResult(await action()));

  if (confirm && asking) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">{confirm}</span>
        <button
          type="button"
          className={BTN_DANGER}
          disabled={pending}
          onClick={() => {
            setAsking(false);
            run();
          }}
        >
          Yes
        </button>
        <button type="button" className={BTN} onClick={() => setAsking(false)}>
          No
        </button>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-start gap-2">
      <button type="button" className={className} disabled={pending} onClick={() => (confirm ? setAsking(true) : run())}>
        {pending ? (pendingLabel ?? "Working") : children}
      </button>
      {showResult && <Notice state={result} />}
    </span>
  );
}
