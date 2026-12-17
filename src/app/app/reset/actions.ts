"use server";

import { redirect } from "next/navigation";
import { backend, BackendError } from "@/lib/dashboard/backend";

export type ResetState = { error?: string };

export async function setNewPassword(token: string, _prev: ResetState, form: FormData): Promise<ResetState> {
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.length < 8) return { error: "Use at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords don't match." };
  let username = "";
  try {
    const r = await backend<{ ok: boolean; username?: string }>("auth/client-reset-password", { method: "POST", body: { token, password } });
    username = r.username ?? "";
  } catch (e) {
    return { error: e instanceof BackendError ? e.message : "This is unavailable right now. Try again in a minute." };
  }
  redirect(`/app/login?reset=1${username ? `&u=${encodeURIComponent(username)}` : ""}`);
}
