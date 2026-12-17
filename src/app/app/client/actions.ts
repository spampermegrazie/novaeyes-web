"use server";

import { refresh } from "next/cache";
import { backend, BackendError } from "@/lib/dashboard/backend";
import { requireClient } from "@/lib/portal/session";
import { siteOrigin, type ShareLink } from "@/lib/dashboard/share";
import { settingsFromForm } from "@/lib/dashboard/share-form";
import { facts } from "@/content/facts";
import { emailConfigured, sendEmail } from "@/lib/email";
import { clientWelcome } from "@/lib/email-templates";

// Writes from the client portal. Every call goes with the client's own session; the api only lets it
// touch that client's team, forms and feedback.

export type PortalState = { ok?: boolean; error?: string; message?: string; secret?: string };

const fail = (e: unknown): PortalState => ({ error: e instanceof BackendError ? e.message : "Something went wrong. Try again." });
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

// Team

export async function addTeammate(_prev: PortalState, form: FormData): Promise<PortalState> {
  const { token } = await requireClient();
  const email = str(form, "email");
  if (!email) return { error: "Their email address is needed." };
  try {
    const r = await backend<{ temp_password: string; email: string; username?: string; display_name?: string }>("api/client-users", {
      token,
      method: "POST",
      body: { email, display_name: str(form, "display_name") || undefined },
    });
    refresh();
    const to = r.email ?? email;
    const mailed =
      emailConfigured() &&
      (await sendEmail({ to, replyTo: facts.email, ...clientWelcome({ name: r.display_name, login: r.username || to, tempPassword: r.temp_password }) })).ok;
    return {
      ok: true,
      message: mailed
        ? `Login created. We emailed ${to} their login. In case it doesn't arrive, here is their temporary password (shown once):`
        : `Login created for ${to}. Send them this temporary password. It is shown once, and they pick their own the first time they sign in:`,
      secret: r.temp_password,
    };
  } catch (e) {
    return fail(e);
  }
}

export async function removeTeammate(userId: string): Promise<PortalState> {
  const { token, session } = await requireClient();
  if (session.user?.id === userId) return { error: "You can't remove yourself." };
  try {
    await backend(`api/client-users/${userId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Documents

export async function openDocument(documentId: string): Promise<{ url?: string; error?: string }> {
  const { token } = await requireClient();
  try {
    const r = await backend<{ url?: string; signedUrl?: string }>(`api/document-url/${documentId}`, { token });
    return { url: r.url ?? r.signedUrl };
  } catch (e) {
    return { error: fail(e).error };
  }
}

// Onboarding forms

export async function saveOnboarding(requestId: string, answers: Record<string, string | string[]>, submit: boolean): Promise<PortalState> {
  const { token } = await requireClient();
  try {
    await backend(`api/onboarding-requests/${requestId}`, { token, method: "PUT", body: { answers, submit } });
    refresh();
    return { ok: true, message: submit ? "Sent. Thank you, your account manager has it." : "Saved. You can finish it later." };
  } catch (e) {
    return fail(e);
  }
}

// Account

export async function changeLogin(_prev: PortalState, form: FormData): Promise<PortalState> {
  const { token } = await requireClient();
  const username = str(form, "username").toLowerCase();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (username.length < 4) return { error: "Usernames have at least 4 characters." };
  if (password.length < 8) return { error: "Passwords have at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords don't match." };
  try {
    await backend("auth/client-change-password", { token, method: "POST", body: { newUsername: username, newPassword: password } });
    refresh();
    return { ok: true, message: "Saved. Use your new username and password next time you sign in." };
  } catch (e) {
    return fail(e);
  }
}

// Check-in

export async function sendFeedback(score: number, comment: string | null, referral: boolean): Promise<PortalState> {
  const { token } = await requireClient();
  try {
    await backend("api/client-feedback", { token, method: "POST", body: { score, comment: comment || undefined, referral_interest: referral } });
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Share links

export async function createShareLink(_prev: PortalState, form: FormData): Promise<PortalState> {
  const { token } = await requireClient();
  try {
    const f = settingsFromForm(form);
    if (f.error) return { error: f.error };
    const r = await backend<ShareLink>("api/share-links", { token, method: "POST", body: { label: f.label, days: f.days ?? 30, settings: f.settings } });
    refresh();
    return { ok: true, message: "Link ready. Anyone with it sees your dashboard, read only, without signing in:", secret: `${await siteOrigin()}/app/share/${r.token}` };
  } catch (e) {
    return fail(e);
  }
}

export async function revokeShareLink(id: string): Promise<PortalState> {
  const { token } = await requireClient();
  try {
    await backend(`api/share-links/${id}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function updateShareLink(id: string, _prev: PortalState, form: FormData): Promise<PortalState> {
  const { token } = await requireClient();
  const f = settingsFromForm(form);
  if (f.error) return { error: f.error };
  try {
    await backend(`api/share-links/${id}`, { token, method: "PATCH", body: { label: f.label, settings: f.settings, ...(f.days ? { days: f.days } : {}) } });
    refresh();
    return { ok: true, message: "Saved. The link shows the new choices from now on." };
  } catch (e) {
    return fail(e);
  }
}
