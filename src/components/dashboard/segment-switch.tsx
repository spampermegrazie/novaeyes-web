"use client";

import { useState, type ReactNode } from "react";
import { useSoftNav } from "./soft-nav";

// An icon toggle in the range switch's style: a soft pill of segments, each an icon. The picked one
// also shows its name, sliding open; the rest keep theirs for screen readers and as a tooltip. Picking
// swaps the numbers in place without reloading the page; the choice is in the address, so it survives
// a refresh or a shared link.

export type Segment = {
  /** The query value; "" for the default (no parameter). */
  id: string;
  label: string;
  icon: ReactNode;
  /** Icon colour when picked, for example the status colour. */
  tone?: string;
};

export function SegmentSwitch({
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
  options: Segment[];
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  const { pending, go } = useSoftNav();
  const [target, setTarget] = useState(value);
  const shown = pending ? target : value;
  const href = (id: string) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v && k !== param) u.set(k, v);
    if (id) u.set(param, id);
    const s = u.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <nav aria-label={label} aria-busy={pending || undefined} className="inline-flex rounded-full bg-white/[0.035] p-1 ring-1 ring-inset ring-white/[0.05]">
      {options.map((o) => {
        const active = shown === o.id;
        return (
          <a
            key={o.id || "all"}
            href={href(o.id)}
            title={o.label}
            aria-current={o.id === value ? "true" : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              if (o.id === value && !pending) return;
              setTarget(o.id);
              go(href(o.id));
            }}
            className={`flex h-8 items-center rounded-full px-2.5 font-display text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
              active ? "bg-white/[0.11] text-fg shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "text-muted hover:text-fg"
            }`}
          >
            <span aria-hidden className={`flex h-4 w-4 shrink-0 items-center justify-center ${active && o.tone ? o.tone : ""}`}>
              {o.icon}
            </span>
            <span className={`grid transition-[grid-template-columns] duration-300 ease-out ${active ? "grid-cols-[1fr]" : "grid-cols-[0fr]"}`}>
              <span className={`overflow-hidden whitespace-nowrap ${active ? "pl-1.5" : "sr-only"}`}>{o.label}</span>
            </span>
          </a>
        );
      })}
    </nav>
  );
}
