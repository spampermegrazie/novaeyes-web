"use client";

import { useState } from "react";
import { useSoftNav } from "./soft-nav";
import { RANGES, type RangeId } from "@/lib/dashboard/range";

/**
 * Today / 7D / 30D / All. Picking one swaps the numbers in place (no page reload): the pick shows at
 * once and the current numbers stay, dimmed, until the new ones arrive. The range is in the address,
 * so it survives a refresh or a shared link.
 */
export function RangeSwitch({ value, basePath, query = {} }: { value: RangeId; basePath: string; query?: Record<string, string | undefined> }) {
  const href = (range: string) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) u.set(k, v);
    u.set("range", range);
    return `${basePath}?${u}`;
  };
  const { pending, go } = useSoftNav();
  const [target, setTarget] = useState<RangeId>(value);
  const shown = pending ? target : value;
  return (
    <nav aria-label="Time range" aria-busy={pending || undefined} className="inline-flex rounded-full bg-white/[0.035] p-1 ring-1 ring-inset ring-white/[0.05]">
      {RANGES.map((r) => {
        const active = shown === r.id;
        return (
          <a
            key={r.id}
            href={href(r.id)}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              if (r.id === value && !pending) return;
              setTarget(r.id);
              go(href(r.id));
            }}
            aria-current={r.id === value ? "true" : undefined}
            className={`rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold transition-colors ${
              active ? "bg-white/[0.11] text-fg shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "text-muted hover:text-fg"
            }`}
          >
            {r.label}
          </a>
        );
      })}
    </nav>
  );
}
