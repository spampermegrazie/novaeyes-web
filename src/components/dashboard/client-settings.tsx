"use client";

import { useOptimistic, useTransition, useState } from "react";
import { setClientFlag, setCurrency } from "@/app/app/admin/client/[id]/actions";

function Switch({ on, onChange, label, hint, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string; disabled?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-6 py-5">
      <span className="min-w-0">
        <span className="block font-display font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-muted">{hint}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!on)}
        className={`relative mt-1 h-[1.625rem] w-[2.75rem] shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 ${on ? "bg-accent" : "bg-white/[0.14]"}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-[1.375rem] w-[1.375rem] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.4)] transition-[translate] ${on ? "translate-x-[1.125rem]" : ""}`} />
      </button>
    </div>
  );
}

export function ClientSettings({ clientId, isActive, fetchVideos, currency }: { clientId: string; isActive: boolean; fetchVideos: boolean; currency: "USD" | "EUR" }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useOptimistic({ isActive, fetchVideos, currency });

  const run = (patch: Partial<typeof state>, call: () => Promise<{ error?: string }>) =>
    start(async () => {
      setError(null);
      setState({ ...state, ...patch });
      const r = await call();
      if (r.error) setError(r.error);
    });

  return (
    <div className="divide-y divide-white/[0.05] rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile px-5 sm:px-6">
      <Switch
        label="Account active"
        hint="Paused clients can't sign in to their portal. Nothing is deleted."
        on={state.isActive}
        disabled={pending}
        onChange={(v) => run({ isActive: v }, () => setClientFlag(clientId, "is_active", v))}
      />
      <Switch
        label="Download videos"
        hint="New submissions get their video saved so it plays in the dashboard. Each download costs a little. Turning it off keeps the videos already saved."
        on={state.fetchVideos}
        disabled={pending}
        onChange={(v) => run({ fetchVideos: v }, () => setClientFlag(clientId, "fetch_videos", v))}
      />
      <div className="flex items-start justify-between gap-6 py-5">
        <span className="min-w-0">
          <span className="block font-display font-semibold">Currency symbol</span>
          <span className="mt-1 block text-sm text-muted">Only changes the symbol shown to this client. Amounts are not converted.</span>
        </span>
        <div className="inline-flex shrink-0 rounded-full bg-white/[0.035] p-1 text-[13px] ring-1 ring-inset ring-white/[0.05]">
          {(["USD", "EUR"] as const).map((c) => (
            <button
              key={c}
              type="button"
              disabled={pending}
              onClick={() => c !== state.currency && run({ currency: c }, () => setCurrency(clientId, c))}
              className={`rounded-full px-3 py-1 font-display font-semibold ${state.currency === c ? "bg-accent/15 text-fg" : "text-muted hover:text-fg"}`}
            >
              {c === "USD" ? "$ USD" : "€ EUR"}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="py-3 text-sm text-red-300">{error}</p>}
    </div>
  );
}
