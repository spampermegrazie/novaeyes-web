"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** prefixes: other paths that count as this item (plain strings, so the list can come from the server). */
export type NavItem = { href: string; label: string; icon: ReactNode; prefixes?: string[] };

function isActive(item: NavItem, path: string) {
  return path === item.href || (item.prefixes ?? []).some((p) => path.startsWith(p));
}

/** Sidebar links. The active one gets the glass pill with the blue glow. */
export function SideNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = isActive(item, path);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 font-display text-sm font-semibold transition-[background-color,border-color,color,box-shadow] duration-300 ${
                active
                  ? "border-accent/40 bg-accent/12 text-fg shadow-[0_0_24px_rgb(var(--glow)/0.18),inset_0_1px_0_rgb(255_255_255/0.08)]"
                  : "border-transparent text-muted hover:bg-white/[0.03] hover:text-fg"
              }`}
            >
              <span className={`h-4 w-4 shrink-0 ${active ? "text-accent" : ""}`}>{item.icon}</span>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Phone: the same links as a scrollable row under the top bar. */
export function TopNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <ul className="flex gap-2 overflow-x-auto px-6 pb-3 [scrollbar-width:none]">
      {items.map((item) => {
        const active = isActive(item, path);
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-display text-xs font-semibold ${
                active ? "border-accent/50 bg-accent/12 text-fg" : "border-line text-muted"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Good morning / afternoon / evening, by the viewer's own clock. */
export function Greeting({ name }: { name: string }) {
  const h = new Date().getHours();
  const part = h < 5 ? "evening" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
  return (
    <span suppressHydrationWarning>
      Good {part}, {name}.
    </span>
  );
}
