import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };
export const instant = false;

const MODES = [
  { id: "client", label: "Client", href: "/app/login" },
  { id: "team", label: "NovaEyes team", href: "/app/login?as=team" },
] as const;

export default async function LoginPage({ searchParams }: PageProps<"/app/login">) {
  const sp = await searchParams;
  const mode = sp.as === "team" ? "team" : "client";
  const justReset = sp.reset === "1";
  const resetUser = typeof sp.u === "string" ? sp.u.slice(0, 80) : undefined;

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
          <nav aria-label="Who is signing in" className="inline-flex rounded-full bg-white/[0.035] p-1 ring-1 ring-inset ring-white/[0.05]">
            {MODES.map((m) => (
              <Link
                key={m.id}
                href={m.href}
                replace
                aria-current={mode === m.id ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 font-display text-[13px] font-semibold transition-colors ${
                  mode === m.id ? "bg-white/[0.11] text-fg shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "text-muted hover:text-fg"
                }`}
              >
                {m.label}
              </Link>
            ))}
          </nav>
          <h1 className="mt-8 text-[2.5rem] leading-tight tracking-[-0.03em]">Sign in</h1>
          <p className="mt-2 text-[15px] text-muted">{mode === "team" ? "The NovaEyes admin dashboard." : "Your campaigns, clips and results."}</p>
          {justReset && mode === "client" && (
            <p role="status" className="mt-6 rounded-2xl bg-accent/10 px-4 py-3 text-[14px] text-fg/90">
              Password changed. Sign in with your new one.
            </p>
          )}
          <LoginForm key={mode} mode={mode} defaultIdentifier={justReset ? resetUser : undefined} />
        </div>
      </main>
    </div>
  );
}
