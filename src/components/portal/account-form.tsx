"use client";

import { useActionState } from "react";
import { changeLogin, type PortalState } from "@/app/app/client/actions";
import { Field, Notice } from "@/components/dashboard/forms";
import { BTN_PRIMARY, INPUT } from "@/components/dashboard/styles";

export function AccountForm({ username }: { username: string }) {
  const [state, run, pending] = useActionState<PortalState, FormData>(changeLogin, {});
  return (
    <form action={run} className="max-w-md space-y-6">
      <Field label="Username" hint="At least 4 characters.">
        <input name="username" required minLength={4} defaultValue={username} autoComplete="username" className={INPUT} />
      </Field>
      <Field label="New password" hint="At least 8 characters.">
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className={INPUT} />
      </Field>
      <Field label="New password again">
        <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={INPUT} />
      </Field>
      <Notice state={state} />
      <button type="submit" disabled={pending} className={BTN_PRIMARY}>
        {pending ? "Saving" : "Save"}
      </button>
    </form>
  );
}
