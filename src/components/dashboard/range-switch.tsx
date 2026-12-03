"use client";

import { useState } from "react";
import { RANGES, type RangeId } from "@/lib/dashboard/range";

/**
 * Today / 7D / 30D / All. Plain links with a full page load, so every switch is fetched fresh
 * from the server (no stale client cache), and the picked range survives a refresh or a shared link.
 * The tapped option pulses until the new numbers arrive.
 */
export function RangeSwitch({ value, basePath, query = {} }: { value: RangeId; basePath: string; query?: Record<string, string | undefined> }) {
  const href = (range: string) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) u.set(k, v);
    u.set("range", range);
    return `${basePath}?${u}`;
  };
  const [pending, setPending] = useState<RangeId | null>(null);
  return (
    <nav aria-label="Time range" aria-busy={pending ? true : undefined} className="inline-flex rounded-full border border-line bg-bg-raised/40 p-1">
      {RANGES.map((r) => {
        const active = (pending ?? value) === r.id;
        return (
          <a
            key={r.id}
            href={href(r.id)}
            onClick={() => r.id !== value && setPending(r.id)}
            aria-current={r.id === value ? "true" : undefined}
            className={`rounded-full px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
              active ? "bg-accent/15 text-fg shadow-[inset_0_0_0_1px_rgb(var(--glow)/0.45)]" : "text-muted hover:text-fg"
            } ${pending === r.id ? "animate-pulse" : ""}`}
          >
            {r.label}
          </a>
        );
      })}
    </nav>
  );
}
