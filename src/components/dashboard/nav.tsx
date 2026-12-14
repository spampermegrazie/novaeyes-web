"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { dayPart, type DayPart } from "@/lib/dashboard/day";

/** prefixes: other paths that count as this item (plain strings, so the list can come from the server). */
export type NavItem = { href: string; label: string; icon: ReactNode; prefixes?: string[] };

function isActive(item: NavItem, path: string) {
  return path === item.href || (item.prefixes ?? []).some((p) => path.startsWith(p));
}

/** Sidebar links. The active one sits on a soft filled row, its icon in the accent. */
export function SideNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active = isActive(item, path);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-[0.7rem] px-3 py-2 font-display text-[14px] font-semibold transition-colors ${
                active ? "bg-white/[0.08] text-fg" : "text-muted hover:bg-white/[0.04] hover:text-fg"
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
    <ul className="flex gap-1.5 overflow-x-auto px-6 pb-3 [scrollbar-width:none]">
      {items.map((item) => {
        const active = isActive(item, path);
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold ${
                active ? "bg-white/[0.1] text-fg" : "text-muted"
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


const noop = () => () => {};

/**
 * Good morning / afternoon / evening, by the viewer's own clock. The server renders its best guess
 * (from the ne_tz cookie this sets, so after the first visit it is right straight away); the browser
 * corrects it on load if it differs.
 */
export function Greeting({ name, initial }: { name: string; initial: DayPart }) {
  const part = useSyncExternalStore(noop, () => dayPart(new Date().getHours()), () => initial);
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) document.cookie = `ne_tz=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`;
    } catch {}
  }, []);
  return (
    <>
      Good {part}, {name}
    </>
  );
}

type PillItem = { href: string; label: string; exact?: boolean; prefixes?: string[] };

/**
 * Sections as a row of soft pills, the active one raised. Scrolls sideways on a phone. exact: only
 * that path counts (an overview whose children are other tabs); otherwise any path under it does.
 */
export function PillNav({ items, label }: { items: PillItem[]; label: string }) {
  const path = usePathname();
  const on = (t: PillItem) => path === t.href || (!t.exact && path.startsWith(`${t.href}/`)) || (t.prefixes ?? []).some((p) => path.startsWith(p));
  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1 rounded-full bg-white/[0.035] p-1 ring-1 ring-white/[0.05] ring-inset">
        {items.map((t) => {
          const active = on(t);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full px-4 py-1.5 font-display text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  active ? "bg-white/[0.11] text-fg shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "text-muted hover:text-fg"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
