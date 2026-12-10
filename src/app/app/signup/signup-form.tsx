"use client";

import { useActionState } from "react";
import { ShinyButton } from "@/components/ui/shiny-button";
import { clientSignup, type SignupState } from "../login/actions";

const INPUT = "w-full border-b border-white/10 bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted/60 focus:border-accent";
const LABEL = "font-display text-[13px] font-semibold text-muted";

export function SignupForm() {
  const [state, action, pending] = useActionState<SignupState, FormData>(clientSignup, { step: "code" });
  const account = state.step === "account";

  return (
    <form action={action} className="mt-10 space-y-7">
      <input type="hidden" name="step" value={account ? "account" : "code"} />
      <label className="block">
        <span className={LABEL}>Access code</span>
        <input
          name="code"
          required
          defaultValue={state.code}
          readOnly={account}
          autoComplete="one-time-code"
          spellCheck={false}
          className={`${INPUT} font-mono tracking-[0.08em] ${account ? "text-muted" : ""}`}
        />
      </label>

      {account && (
        <>
          <label className="block">
            <span className={LABEL}>Username</span>
            <input name="username" required minLength={4} autoComplete="username" defaultValue={state.username} className={INPUT} />
          </label>
          <label className="block">
            <span className={LABEL}>Password</span>
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className={INPUT} />
            <span className="mt-1.5 block text-[13px] text-muted">At least 8 characters.</span>
          </label>
        </>
      )}

      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
          {state.error}
        </p>
      )}

      <ShinyButton type="submit" disabled={pending} className="w-full justify-center px-5 py-3 text-sm">
        {pending ? "Checking" : account ? "Create my account" : "Continue"}
      </ShinyButton>
    </form>
  );
}
