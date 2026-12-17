"use client";

import { useEffect, useState } from "react";
import { MARKETING_OFFER, type MarketingMode } from "@/lib/consent";

// The marketing line under every form that takes an email (estimator, question form, booking).
// In countries that require consent it is an unticked box; elsewhere it is a one-line notice.
// Until the country is known it shows the box, the safe side.

let cached: MarketingMode | null = null;

export function useMarketingMode(): MarketingMode {
  const [mode, setMode] = useState<MarketingMode>(cached ?? "opt-in");
  useEffect(() => {
    if (cached) return;
    let alive = true;
    fetch("/api/geo")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { mode?: MarketingMode } | null) => {
        if (d?.mode === "notice" || d?.mode === "opt-in") {
          cached = d.mode;
          if (alive) setMode(d.mode);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return mode;
}

export function MarketingConsent({ checked, onChange, className = "" }: { checked: boolean; onChange: (v: boolean) => void; className?: string }) {
  const mode = useMarketingMode();
  if (mode === "notice") {
    return <p className={`text-xs leading-relaxed text-muted ${className}`}>You&apos;ll also get {MARKETING_OFFER}. Unsubscribe anytime.</p>;
  }
  return (
    <label className={`flex cursor-pointer items-start gap-3 text-sm text-muted ${className}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 accent-[var(--accent)]" />
      <span>
        Send me {MARKETING_OFFER}. Unsubscribe anytime.
      </span>
    </label>
  );
}
