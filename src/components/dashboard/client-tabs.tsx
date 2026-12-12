"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { slug: "", label: "Overview" },
  { slug: "campaigns", label: "Campaigns" },
  { slug: "submissions", label: "Submissions" },
  { slug: "analytics", label: "Analytics" },
  { slug: "creators", label: "Creators" },
  { slug: "documents", label: "Documents" },
  { slug: "reports", label: "Reports" },
  { slug: "team", label: "Team" },
  { slug: "feedback", label: "Feedback" },
  { slug: "settings", label: "Settings" },
];

/** The sections of one client's workspace, as a row of soft pills that scrolls sideways on a phone. */
export function ClientTabs({ clientId }: { clientId: string }) {
  const path = usePathname();
  const base = `/app/admin/client/${clientId}`;
  return (
    <nav aria-label="Client sections" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1 rounded-full bg-white/[0.035] p-1 ring-1 ring-inset ring-white/[0.05] sm:w-fit">
        {TABS.map((t) => {
          const href = t.slug ? `${base}/${t.slug}` : base;
          const active = t.slug ? path.startsWith(href) : path === base;
          return (
            <li key={t.slug || "overview"}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full px-4 py-1.5 font-display text-[13px] font-semibold transition-colors ${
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
