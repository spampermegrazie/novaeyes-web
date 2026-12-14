"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore, useTransition, type ReactNode } from "react";
import CommandMenu, { type CommandMenuSection } from "@/components/ui/command-menu";
import { OutIcon, SiteIcon } from "./icons";

// The signed-in person's menu, top right of every dashboard page: who you are, where you can go,
// the website and sign out. Opens on hover, tap or ⌘K. Built for both dashboards: the admin side
// passes its pages and its sign-out, the client portal will pass its own.

export type AccountLink = { href: string; label: string; icon: ReactNode };

function Icon({ children }: { children: ReactNode }) {
  return <span className="flex h-4 w-4 shrink-0 text-muted">{children}</span>;
}

export function AccountMenu({
  name,
  email,
  role,
  links,
  signOut,
  id = "account-menu",
  className = "w-full max-w-xs",
  media,
  compact = false,
}: {
  name: string;
  email: string;
  role: string;
  links: AccountLink[];
  signOut: () => Promise<void>;
  /** Each placement needs its own id (the menu closes on clicks outside it). */
  id?: string;
  className?: string;
  /** The screen sizes this copy is shown at; only that copy answers ⌘K. */
  media?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const shown = useSyncExternalStore(
    (onChange) => {
      if (!media) return () => {};
      const q = window.matchMedia(media);
      q.addEventListener("change", onChange);
      return () => q.removeEventListener("change", onChange);
    },
    () => !media || window.matchMedia(media).matches,
    () => false,
  );
  const [leaving, start] = useTransition();

  const sections: CommandMenuSection[] = [
    {
      label: "Go to",
      items: links.map((l) => ({ name: l.label, icon: <Icon>{l.icon}</Icon>, onSelect: () => router.push(l.href) })),
    },
    {
      label: "Account",
      items: [
        { name: "Website", icon: <Icon><SiteIcon /></Icon>, onSelect: () => router.push("/") },
        { name: leaving ? "Signing out" : "Sign out", icon: <Icon><OutIcon /></Icon>, danger: true, onSelect: () => start(() => signOut()) },
      ],
    },
  ];

  return (
    // The pill keeps its place in the page; the open panel floats over the content below it.
    <div className={`relative h-[3.25rem] ${className}`}>
      <div className="absolute top-0 right-0 z-50 flex w-[min(400px,calc(100vw-3rem))] justify-end">
        <CommandMenu
          id={id}
          className="ml-auto"
          title={name}
          avatar={
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6aa5ff] to-[#2563eb] font-display text-[15px] font-bold text-white">
              {name.trim().charAt(0).toUpperCase() || "N"}
            </span>
          }
          status={[role && role !== name ? role : null, email].filter(Boolean)}
          sections={sections}
          shortcuts={shown}
          compact={compact}
        />
      </div>
    </div>
  );
}
