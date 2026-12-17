import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand";

// The frame around the sign-in, forgot password and reset pages.
export function AuthShell({ title, lead, children }: { title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.22),transparent)]"
      />
      <header className="relative mx-auto flex h-16 w-full max-w-6xl items-center px-6 sm:px-10 lg:px-12">
        <Link href="/" aria-label="NovaEyes home" className="text-fg">
          <Logo />
        </Link>
      </header>
      <main className="relative flex flex-1 items-center justify-center px-6 pb-24">
        <div className="w-full max-w-sm">
          <h1 className="text-[2.5rem] leading-tight tracking-[-0.03em]">{title}</h1>
          <div className="mt-2 text-[15px] text-muted">{lead}</div>
          {children}
        </div>
      </main>
    </div>
  );
}

export const AUTH_INPUT =
  "w-full border-b border-white/10 bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted/60 focus:border-accent";
export const AUTH_LABEL = "font-display text-[13px] font-semibold text-muted";
