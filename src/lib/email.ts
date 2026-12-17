import "server-only";
import { backend } from "@/lib/dashboard/backend";

// Sending email through Resend, from LEADS_FROM_EMAIL (Andrea from NovaEyes, on mail.nova-eyes.com).
// Plain text on purpose: these read as a person writing, land in the main inbox more often than
// designed HTML, and look the same in every mail app.

// RESEND_API_URL only for local testing against a stand-in.
const RESEND_API = (process.env.RESEND_API_URL || "https://api.resend.com").replace(/\/$/, "");

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.LEADS_FROM_EMAIL);

export type Email = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  /** ISO time: Resend holds the email and sends it then (up to 30 days ahead). */
  scheduledAt?: string;
  /** Resend refuses a second send with the same key for 24 hours. */
  idempotencyKey?: string;
};

export async function sendEmail(e: Email): Promise<{ ok: boolean; id?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.LEADS_FROM_EMAIL;
  if (!key || !from) return { ok: false };
  try {
    const res = await fetch(`${RESEND_API}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(e.idempotencyKey ? { "Idempotency-Key": e.idempotencyKey.slice(0, 256) } : {}),
      },
      body: JSON.stringify({
        from,
        to: e.to,
        subject: e.subject,
        text: e.text,
        ...(e.replyTo ? { reply_to: e.replyTo } : {}),
        ...(e.scheduledAt ? { scheduled_at: e.scheduledAt } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[email] send failed", res.status, (await res.text()).slice(0, 300));
      return { ok: false };
    }
    const d = (await res.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: d.id };
  } catch (err) {
    console.error("[email] send failed", err);
    return { ok: false };
  }
}

/** Cancels an email Resend is holding for later. Already sent or already cancelled is fine. */
export async function cancelEmail(id: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !id) return false;
  try {
    const res = await fetch(`${RESEND_API}/emails/${encodeURIComponent(id)}/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok && res.status !== 404 && res.status !== 422) console.error("[email] cancel failed", res.status);
    return res.ok;
  } catch {
    return false;
  }
}

export async function cancelEmails(ids: unknown) {
  if (!Array.isArray(ids)) return;
  await Promise.all(ids.filter((x): x is string => typeof x === "string").map(cancelEmail));
}

/**
 * Claims a once-only email (a reminder, the no-show email) in the backend's email log.
 * True means this caller is the one that sends it; false means it already went out.
 */
export async function claimOnce(key: string): Promise<boolean> {
  try {
    const r = await backend<{ claimed: boolean }>("api/email-log", { method: "POST", body: { key } });
    return r.claimed === true;
  } catch (e) {
    console.error("[email] claim failed", key, e instanceof Error ? e.message : e);
    return false;
  }
}
