"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { slug: "", label: "Overview" },
  { slug: "campaigns", label: "Campaigns" },
  { slug: "submissions", label: "Submissions" },
  { slug: "analytics", label: "Analytics" },
  { slug: "documents", label: "Documents" },
  { slug: "reports", label: "Reports" },
  { slug: "team", label: "Team" },
  { slug: "feedback", label: "Feedback" },
  { slug: "settings", label: "Settings" },
];

/** The sections of one client's workspace, as underlined tabs that scroll sideways on a phone. */
export function ClientTabs({ clientId }: { clientId: string }) {
  const path = usePathname();
  const base = `/app/admin/client/${clientId}`;
  return (
    <nav aria-label="Client sections" className="-mx-6 overflow-x-auto border-b border-line px-6 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-6">
        {TABS.map((t) => {
          const href = t.slug ? `${base}/${t.slug}` : base;
          const active = t.slug ? path.startsWith(href) : path === base;
          return (
            <li key={t.slug || "overview"}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative block py-3 font-display text-sm font-semibold transition-colors ${active ? "text-fg" : "text-muted hover:text-fg"}`}
              >
                {t.label}
                {active && <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-accent shadow-[0_0_10px_rgb(var(--glow)/0.8)]" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
