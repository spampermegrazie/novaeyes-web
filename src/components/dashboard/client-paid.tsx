"use client";

import { useRef, useState, useTransition } from "react";
import { saveClientPaid } from "@/app/app/admin/actions";

// What the client paid for a campaign, edited in place: saves when you leave the field or press Enter.
export function ClientPaidInput({ campaignId, value, symbol, label }: { campaignId: string; value: number | null; symbol: string; label: string }) {
  const [saved, setSaved] = useState<string>(value === null ? "" : String(value));
  const [status, setStatus] = useState<{ ok?: boolean; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLInputElement>(null);

  const save = () => {
    const next = (ref.current?.value ?? "").replace(/[^0-9.]/g, "");
    if (next === saved.replace(/[^0-9.]/g, "")) return;
    start(async () => {
      const r = await saveClientPaid(campaignId, next);
      setStatus(r);
      if (r.ok) {
        setSaved(next);
        setTimeout(() => setStatus(null), 1600);
      }
    });
  };

  return (
    <span className="inline-flex flex-col items-start gap-1 sm:items-end">
      <span className="inline-flex items-center gap-1 rounded-xl bg-white/[0.045] px-3 py-1.5 ring-1 ring-white/[0.06] ring-inset focus-within:ring-accent/60">
        <span aria-hidden className="text-muted">
          {symbol}
        </span>
        <input
          ref={ref}
          defaultValue={saved}
          inputMode="decimal"
          aria-label={label}
          placeholder="Add"
          disabled={pending}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              ref.current?.blur();
            }
          }}
          className="w-24 bg-transparent text-right font-display font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-muted/70"
        />
      </span>
      <span aria-live="polite" className="h-4 text-[11px]">
        {pending ? <span className="text-muted">Saving</span> : status?.error ? <span className="text-red-300">{status.error}</span> : status?.ok ? <span className="text-accent">Saved</span> : null}
      </span>
    </span>
  );
}
