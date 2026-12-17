"use client";

import { useState, useTransition } from "react";
import { sendTestEmail } from "@/app/app/admin/actions";
import { BTN } from "./styles";

export function TestEmailButton({ id, disabled }: { id: string; disabled?: boolean }) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <span className="inline-flex flex-col items-start gap-1.5 sm:items-end">
      <button
        type="button"
        disabled={disabled || pending}
        onClick={() =>
          start(async () => {
            const r = await sendTestEmail(id);
            setStatus(r.error ? { ok: false, text: r.error } : { ok: true, text: r.message ?? "Sent." });
          })
        }
        className={BTN}
      >
        {pending ? "Sending" : "Send me a test"}
      </button>
      {status && (
        <span role="status" className={`max-w-[16rem] text-[12px] ${status.ok ? "text-accent" : "text-red-300"}`}>
          {status.text}
        </span>
      )}
    </span>
  );
}
