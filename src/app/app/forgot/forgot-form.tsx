"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ShinyButton } from "@/components/ui/shiny-button";
import { facts } from "@/content/facts";
import { AUTH_INPUT, AUTH_LABEL } from "../login/auth-shell";
import { requestReset, type ForgotState } from "./actions";

export function ForgotForm() {
  const [state, action, pending] = useActionState<ForgotState, FormData>(requestReset, {});

  if (state.sent) {
    return (
      <div role="status" className="mt-10 space-y-6">
        <p className="rounded-2xl bg-accent/10 px-4 py-3 text-[14px] leading-relaxed text-fg/90">
          If there is a login for {state.identifier} with an email on it, a reset link is on its way. It works for one hour.
        </p>
        <p className="text-[14px] leading-relaxed text-muted">
          Nothing after a few minutes? Check spam, or write to{" "}
          <a href={`mailto:${facts.email}`} className="text-fg underline underline-offset-4">
            {facts.email}
          </a>
          .
        </p>
        <Link href="/app/login" className="inline-block font-display text-[14px] font-semibold text-accent hover:text-fg">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-10 space-y-7">
      <label className="block">
        <span className={AUTH_LABEL}>Username or email</span>
        <input name="identifier" autoComplete="username" required defaultValue={state.identifier} className={AUTH_INPUT} />
      </label>
      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
          {state.error}
        </p>
      )}
      <ShinyButton type="submit" disabled={pending} className="w-full justify-center px-5 py-3 text-sm">
        {pending ? "Sending" : "Email me a reset link"}
      </ShinyButton>
      <p className="text-center text-[14px] text-muted">
        <Link href="/app/login" className="font-display font-semibold text-fg transition-colors hover:text-accent">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
