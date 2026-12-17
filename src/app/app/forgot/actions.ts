"use server";

import { backend } from "@/lib/dashboard/backend";

export type ForgotState = { sent?: boolean; error?: string; identifier?: string };

// Always answers the same way, so the form can't be used to find out which logins exist.
export async function requestReset(_prev: ForgotState, form: FormData): Promise<ForgotState> {
  const identifier = String(form.get("identifier") ?? "").trim();
  if (!identifier) return { error: "Enter your username or email.", identifier };
  try {
    await backend("auth/client-forgot-password", { method: "POST", body: { identifier } });
  } catch {
    return { error: "This is unavailable right now. Try again in a minute.", identifier };
  }
  return { sent: true, identifier };
}
