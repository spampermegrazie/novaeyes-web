"use client";

import { useState, useTransition } from "react";
import { saveLeadStage } from "@/app/app/admin/actions";
import { LEAD_STAGES } from "@/lib/dashboard/leads";

// The pipeline stage of one lead. Saves the moment it changes. Moving past New cancels the automatic
// follow-up; No-show also emails the lead a rebook link (once).
export function LeadStage({ id, stage, label }: { id: string; stage: string; label: string }) {
  const [value, setValue] = useState(stage);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col">
      <select
        aria-label={label}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          const prev = value;
          setValue(next);
          setError(null);
          setNote(null);
          start(async () => {
            const r = await saveLeadStage(id, next);
            if (r.error) {
              setValue(prev);
              setError(r.error);
            } else if (r.message) setNote(r.message);
          });
        }}
        className={`rounded-full bg-white/[0.06] px-3 py-1.5 text-[13px] text-fg ring-1 ring-inset ring-white/[0.06] outline-none focus-visible:ring-accent disabled:opacity-60 ${
          value === "won" ? "text-accent" : value === "lost" ? "text-muted" : ""
        }`}
      >
        {LEAD_STAGES.map((s) => (
          <option key={s.id} value={s.id} className="bg-bg">
            {s.label}
          </option>
        ))}
      </select>
      {error && <span className="mt-1 text-xs text-red-300">{error}</span>}
      {note && (
        <span role="status" className="mt-1 max-w-[12rem] text-xs text-accent">
          {note}
        </span>
      )}
    </span>
  );
}
