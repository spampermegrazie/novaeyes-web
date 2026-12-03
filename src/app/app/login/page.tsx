import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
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
          <p className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">Dashboard</p>
          <h1 className="mt-4 text-4xl tracking-tight">
            Sign in. <span className="text-muted">Admin access.</span>
          </h1>
          <LoginForm />
          <p className="mt-10 text-xs leading-relaxed text-muted">
            Client? Your portal moves here next. Until then, sign in where you always do.
          </p>
        </div>
      </main>
    </div>
  );
}
