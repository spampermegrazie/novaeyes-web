"use client";

import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { useSoftNav } from "./soft-nav";

/**
 * A filter form that applies itself when any field changes, in place, without reloading the page.
 * It builds the same address a GET submit would, so the filters stay in the URL.
 */
export function AutoForm({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const path = usePathname();
  const { go } = useSoftNav();
  const apply = () => {
    const form = ref.current;
    if (!form) return;
    const u = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (typeof v === "string" && v !== "") u.append(k, v);
    const s = u.toString();
    go(s ? `${path}?${s}` : path);
  };
  return (
    <form
      ref={ref}
      method="get"
      className={className}
      onChange={apply}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      {children}
      <noscript>
        <button type="submit">Apply</button>
      </noscript>
    </form>
  );
}
