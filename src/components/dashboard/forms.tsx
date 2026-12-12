"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

// Form pieces for the dashboard: underline inputs like the website's forms, quiet buttons,
// a modal built on <dialog>, and a button that runs a server action and shows the outcome.

import { BTN, BTN_DANGER, BTN_PRIMARY, INPUT } from "./styles";

export { BTN, BTN_DANGER, BTN_PRIMARY, INPUT };

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="font-display text-[12px] font-semibold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[13px] text-muted">{hint}</span>}
    </label>
  );
}

export function Toggle({ name, defaultChecked, label }: { name: string; defaultChecked?: boolean; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[14px] select-none">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-[1.375rem] w-[2.375rem] shrink-0 rounded-full bg-white/[0.14] transition-colors peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg after:absolute after:top-0.5 after:left-0.5 after:h-[1.125rem] after:w-[1.125rem] after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgb(0_0_0/0.4)] after:transition-[translate] peer-checked:after:translate-x-4"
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
      className={`rounded-2xl px-4 py-3 text-[14px] ${state.error ? "bg-red-500/10 text-red-300" : "bg-accent/10 text-fg"}`}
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
      <code className="rounded-lg bg-black/40 px-3 py-1.5 font-mono text-sm select-all">{value}</code>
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
  wide = false,
  children,
}: {
  trigger: ReactNode;
  triggerClass?: string;
  title: string;
  /** A wider sheet, for long forms. */
  wide?: boolean;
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
        className={`m-auto ${wide ? "w-[min(46rem,calc(100vw-2rem))]" : "w-[min(34rem,calc(100vw-2rem))]"} max-w-none rounded-[1.75rem] bg-[#17171e] p-0 text-fg ring-1 ring-white/[0.08] shadow-[0_30px_80px_rgb(0_0_0/0.6)] backdrop:bg-black/60 backdrop:backdrop-blur-md`}
      >
        {open && (
          <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-[1.375rem] tracking-[-0.02em]">{title}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mt-1 -mr-1 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-muted transition-colors hover:text-fg">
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
