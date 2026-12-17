"use client";

import { useState, useTransition } from "react";
import { saveLeadNotes } from "@/app/app/admin/actions";
import { BTN, INPUT } from "./styles";

// Free notes on a lead: what they said on the call, why they were lost, what to send next.
export function LeadNotes({ id, notes }: { id: string; notes: string }) {
  const [value, setValue] = useState(notes);
  const [saved, setSaved] = useState(notes);
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const dirty = value !== saved;
  return (
    <div>
      <textarea
        aria-label="Notes"
        rows={5}
        value={value}
        maxLength={4000}
        onChange={(e) => {
          setValue(e.target.value);
          setStatus(null);
        }}
        placeholder="What they said on the call, what they need, why they were lost."
        className={`${INPUT} mt-3 resize-y`}
      />
      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={() =>
            start(async () => {
              const r = await saveLeadNotes(id, value);
              if (r.error) setStatus(r.error);
              else {
                setSaved(value);
                setStatus("Saved.");
              }
            })
          }
          className={BTN}
        >
          {pending ? "Saving" : "Save notes"}
        </button>
        {status && (
          <span role="status" className="text-[13px] text-muted">
            {status}
          </span>
        )}
      </div>
    </div>
  );
}
