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
        className={`relative mt-1 h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-60 ${on ? "border-accent/60 bg-accent/30" : "border-line bg-bg"}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full transition-[translate,background-color] ${on ? "translate-x-5 bg-fg" : "bg-muted"}`} />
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
    <div className="divide-y divide-line rounded-2xl border border-line px-5 sm:px-6">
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
        <div className="inline-flex shrink-0 rounded-full border border-line p-1 text-xs">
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
