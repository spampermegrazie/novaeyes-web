"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, useTransition, type ReactNode } from "react";

// Filters (range, platform, status, campaign) change the address without reloading the page: the new
// numbers are fetched in the background while the current ones stay on screen, slightly dimmed, and
// the switch shows the picked option at once. Links keep their href, so opening in a new tab works.

let busy = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** go(href) navigates in place; pending is true until the new page is on screen. */
export function useSoftNav() {
  const router = useRouter();
  const [pending, start] = useTransition();
  useEffect(() => {
    if (!pending) return;
    busy += 1;
    notify();
    return () => {
      busy -= 1;
      notify();
    };
  }, [pending]);
  return { pending, go: (href: string) => start(() => router.push(href, { scroll: false })) };
}

/** Dims what it wraps while any filter is loading, so the numbers on screen read as about to change. */
export function PendingVeil({ children }: { children: ReactNode }) {
  const loading = useSyncExternalStore(subscribe, () => busy > 0, () => false);
  return (
    <div aria-busy={loading || undefined} className={`transition-opacity duration-200 ${loading ? "opacity-55 delay-100" : ""}`}>
      {children}
    </div>
  );
}
