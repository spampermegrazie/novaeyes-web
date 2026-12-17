"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ShinyButton } from "@/components/ui/shiny-button";
import { adminLogin, clientLogin, type LoginState } from "./actions";

const INPUT = "w-full border-b border-white/10 bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted/60 focus:border-accent";
const LABEL = "font-display text-[13px] font-semibold text-muted";

export function LoginForm({ mode, defaultIdentifier }: { mode: "client" | "team"; defaultIdentifier?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(mode === "team" ? adminLogin : clientLogin, {});
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-10 space-y-7">
      <label className="block">
        <span className={LABEL}>{mode === "team" ? "Email or username" : "Username or email"}</span>
        <input name="identifier" autoComplete="username" required defaultValue={state.identifier ?? defaultIdentifier} className={INPUT} />
      </label>

      <label className="block">
        <span className="flex items-baseline justify-between">
          <span className={LABEL}>Password</span>
          {mode === "client" && (
            <Link href="/app/forgot" className="font-display text-[13px] font-semibold text-muted transition-colors hover:text-fg">
              Forgot password?
            </Link>
          )}
        </span>
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${INPUT} pr-14`} />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute top-1/2 right-0 -translate-y-1/2 font-display text-[13px] font-semibold text-muted transition-colors hover:text-fg"
          >
            {show ? "Hide" : "Show"}
          </button>
        </span>
      </label>

      <label className="flex cursor-pointer items-center gap-3 text-[14px] text-muted select-none">
        <input type="checkbox" name="remember" defaultChecked className="peer sr-only" />
        <span
          aria-hidden
          className="flex h-4 w-4 items-center justify-center rounded-[5px] border border-muted/50 transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
        >
          <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 text-accent-ink" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3.5 8.5 3 3 6-7" />
          </svg>
        </span>
        Stay signed in for 14 days
      </label>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
          {state.error}
        </p>
      )}

      <ShinyButton type="submit" disabled={pending} className="w-full justify-center px-5 py-3 text-sm">
        {pending ? "Signing in" : "Sign in"}
      </ShinyButton>

      {mode === "client" && (
        <p className="text-center text-[14px] text-muted">
          First time here?{" "}
          <Link href="/app/signup" className="font-display font-semibold text-fg transition-colors hover:text-accent">
            Set up your account
          </Link>
        </p>
      )}
    </form>
  );
}
