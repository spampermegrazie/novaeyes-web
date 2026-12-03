"use client";

import { useActionState, useState } from "react";
import { ShinyButton } from "@/components/ui/shiny-button";
import { adminLogin, type LoginState } from "./actions";

const INPUT = "w-full border-b border-line bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted/60 focus:border-accent";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(adminLogin, {});
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-10 space-y-7">
      <label className="block">
        <span className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">Email or username</span>
        <input name="identifier" autoComplete="username" required defaultValue={state.identifier} className={INPUT} />
      </label>

      <label className="block">
        <span className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">Password</span>
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${INPUT} pr-14`} />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute top-1/2 right-0 -translate-y-1/2 font-display text-xs font-semibold text-muted transition-colors hover:text-fg"
          >
            {show ? "Hide" : "Show"}
          </button>
        </span>
      </label>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-muted select-none">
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
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <ShinyButton type="submit" disabled={pending} className="w-full justify-center px-5 py-3 text-sm">
        {pending ? "Signing in" : "Sign in"}
      </ShinyButton>
    </form>
  );
}
