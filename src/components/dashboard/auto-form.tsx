"use client";

import { useRef, type ReactNode } from "react";

/** A GET form that submits itself when any field changes, so filters apply as soon as they're picked. */
export function AutoForm({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} method="get" className={className} onChange={() => ref.current?.requestSubmit()}>
      {children}
      <noscript>
        <button type="submit">Apply</button>
      </noscript>
    </form>
  );
}
