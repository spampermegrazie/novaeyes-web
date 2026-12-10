import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Set up your account" };

export default function SignupPage() {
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
          <h1 className="text-[2.5rem] leading-tight tracking-[-0.03em]">Set up your account</h1>
          <p className="mt-2 text-[15px] text-muted">Enter the access code from your account manager, then pick a username and password.</p>
          <SignupForm />
          <p className="mt-8 text-center text-[14px] text-muted">
            Already set up?{" "}
            <Link href="/app/login" className="font-display font-semibold text-fg transition-colors hover:text-accent">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
