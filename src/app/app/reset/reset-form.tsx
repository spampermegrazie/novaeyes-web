"use client";

import { useActionState, useState } from "react";
import { ShinyButton } from "@/components/ui/shiny-button";
import { AUTH_INPUT, AUTH_LABEL } from "../login/auth-shell";
import { setNewPassword, type ResetState } from "./actions";

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<ResetState, FormData>(setNewPassword.bind(null, token), {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-10 space-y-7">
      <label className="block">
        <span className={AUTH_LABEL}>New password</span>
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} required className={`${AUTH_INPUT} pr-14`} />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute top-1/2 right-0 -translate-y-1/2 font-display text-[13px] font-semibold text-muted transition-colors hover:text-fg"
          >
            {show ? "Hide" : "Show"}
          </button>
        </span>
      </label>
      <label className="block">
        <span className={AUTH_LABEL}>Type it again</span>
        <input name="confirm" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} required className={AUTH_INPUT} />
      </label>
      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
          {state.error}
        </p>
      )}
      <ShinyButton type="submit" disabled={pending} className="w-full justify-center px-5 py-3 text-sm">
        {pending ? "Saving" : "Set new password"}
      </ShinyButton>
    </form>
  );
}
