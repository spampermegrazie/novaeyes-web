"use client";

import { useSyncExternalStore } from "react";

// The header's account link: Login, or Dashboard when this browser is signed in to either dashboard.
// The session cookies are httpOnly (scripts can't see them), so sign-in also sets a harmless flag
// cookie, ne_signed_in, that only says a session exists. /app then sends people to the right place:
// their dashboard, or the sign-in page if the session has run out.

const subscribe = () => () => {};
const signedIn = () => /(?:^|;\s*)ne_signed_in=1(?:;|$)/.test(document.cookie);

export function AccountLink({ className }: { className?: string }) {
  const inside = useSyncExternalStore(subscribe, signedIn, () => false);
  return (
    // The dashboard lives in another zone, so a plain anchor, not <Link>.
    <a href="/app" className={className}>
      {inside ? "Dashboard" : "Login"}
    </a>
  );
}
