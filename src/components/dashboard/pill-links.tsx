"use client";

import { useState } from "react";
import { useSoftNav } from "./soft-nav";

/**
 * A row of filter pills that live in the address (?param=value), in the range switch's style.
 * Picking one swaps the page in place; the choice survives a refresh or a shared link.
 */
export function PillLinks({
  label,
  param,
  value,
  options,
  basePath,
  query = {},
}: {
  label: string;
  param: string;
  value: string;
  options: { id: string; label: string; count?: number }[];
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  const href = (id: string) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v && k !== param) u.set(k, v);
    if (id) u.set(param, id);
    const q = u.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const { pending, go } = useSoftNav();
  const [target, setTarget] = useState(value);
  const shown = pending ? target : value;
  return (
    <nav aria-label={label} aria-busy={pending || undefined} className="inline-flex max-w-full flex-wrap gap-1 rounded-[1.25rem] bg-white/[0.035] p-1 ring-1 ring-inset ring-white/[0.05]">
      {options.map((o) => {
        const active = shown === o.id;
        return (
          <a
            key={o.id || "all"}
            href={href(o.id)}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              if (o.id === value && !pending) return;
              setTarget(o.id);
              go(href(o.id));
            }}
            aria-current={o.id === value ? "true" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold whitespace-nowrap transition-colors ${
              active ? "bg-white/[0.11] text-fg shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "text-muted hover:text-fg"
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className={`tabular-nums ${active ? "text-muted" : "text-muted/70"}`}>{o.count}</span>}
          </a>
        );
      })}
    </nav>
  );
}
