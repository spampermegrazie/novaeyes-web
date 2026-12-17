"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { backend, backendForm, BackendError } from "@/lib/dashboard/backend";
import { addCalTimeOff, calSyncConfigured, removeCalTimeOff } from "@/lib/cal-admin";
import { getAccess, requireAdmin } from "@/lib/dashboard/session";
import type { Lead } from "@/lib/dashboard/admin-data";
import { facts } from "@/content/facts";
import { cancelEmail, claimOnce, emailConfigured, sendEmail } from "@/lib/email";
import { noShowEmail, notifyAddress, siteUrl } from "@/lib/email-templates";
import { render, sampleVars } from "@/lib/workflow";
import { AUTOMATIONS } from "@/lib/email-automations";

// Writes for the master-admin areas: clients, finance, admins, onboarding questions.
// The api function enforces super-admin rights again on every call.

export type ActionState = { ok?: boolean; error?: string; message?: string; secret?: string };

const fail = (e: unknown): ActionState => ({ error: e instanceof BackendError ? e.message : "Something went wrong. Try again." });
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const money = (f: FormData, k: string) => {
  const n = Number(str(f, k).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

async function master() {
  const [{ token }, access] = await Promise.all([requireAdmin(), getAccess()]);
  if (!access.master) throw new BackendError(403, "Only the master admin can do this.");
  return token;
}

function tempPassword() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(14));
  return Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

// Clients

export async function createClient(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const token = await master();
    const name = str(form, "name");
    if (!name) return { error: "Give the client a name." };
    const r = await backend<{ client: { id: string }; accessCode: string }>("api/clients", { token, method: "POST", body: { name, email: str(form, "email") || null } });
    refresh();
    return { ok: true, message: `${name} added. They create their login with this access code, shown once:`, secret: r.accessCode };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteClient(clientId: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/clients/${clientId}`, { token, method: "DELETE" });
  } catch (e) {
    return fail(e);
  }
  redirect("/app/admin");
}

// Finance

export async function saveFinance(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const token = await master();
    const period = str(form, "period");
    if (!str(form, "client_id")) return { error: "Pick a client." };
    if (!/^\d{4}-\d{2}$/.test(period)) return { error: "Pick the month." };
    await backend("api/finances", {
      token,
      method: "POST",
      body: { id: str(form, "id") || undefined, client_id: str(form, "client_id"), period, revenue: money(form, "revenue"), cost: money(form, "cost"), notes: str(form, "notes") || null },
    });
    refresh();
    return { ok: true, message: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteFinance(id: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/finances/${id}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Admins

export async function saveAdmin(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const token = await master();
    const id = str(form, "id");
    const role = str(form, "role") === "super_admin" ? "super_admin" : "admin";
    const client_ids = form.getAll("client_ids").map(String);
    const name = str(form, "name");
    const email = str(form, "email");
    if (!name || !email) return { error: "Name and email are required." };
    if (id) {
      await backend(`api/admin-users/${id}`, { token, method: "PUT", body: { name, email, role, client_ids } });
      refresh();
      return { ok: true, message: "Saved. If their access changed, they are signed out and sign in again." };
    }
    const password = tempPassword();
    await backend("api/admin-users", { token, method: "POST", body: { name, email, role, password, client_ids } });
    refresh();
    return { ok: true, message: `${name} can now sign in with ${email} and this temporary password, shown once:`, secret: password };
  } catch (e) {
    return fail(e);
  }
}

export async function resetAdminPassword(id: string): Promise<ActionState> {
  try {
    const token = await master();
    const password = tempPassword();
    await backend(`api/admin-users/${id}`, { token, method: "PUT", body: { password } });
    refresh();
    return { ok: true, message: "New temporary password, shown once:", secret: password };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteAdmin(id: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/admin-users/${id}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Onboarding questions (shared by every client's onboarding form)

export async function saveQuestion(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const token = await master();
    const id = str(form, "id");
    const body = {
      label: str(form, "label"),
      help: str(form, "help") || null,
      type: str(form, "type") || "short_text",
      options: str(form, "options").split("\n").map((s) => s.trim()).filter(Boolean),
      required: form.get("required") === "on",
      is_active: form.get("is_active") === "on",
      sort_order: Number(str(form, "sort_order")) || 0,
    };
    if (!body.label) return { error: "Write the question." };
    if (id) await backend(`api/onboarding-questions/${id}`, { token, method: "PUT", body });
    else await backend("api/onboarding-questions", { token, method: "POST", body });
    refresh();
    return { ok: true, message: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function moveQuestion(q: { id: string; label: string; help: string | null; type: string; options: string[]; required: boolean; is_active: boolean }, sortOrder: number): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/onboarding-questions/${q.id}`, { token, method: "PUT", body: { ...q, sort_order: sortOrder } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteQuestion(id: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/onboarding-questions/${id}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// What a client paid for a campaign (margin, Finance). Empty clears it.

export async function saveClientPaid(campaignId: string, value: string): Promise<ActionState> {
  try {
    const token = await master();
    const clean = value.replace(/[^0-9.]/g, "");
    const amount = clean === "" ? null : Number(clean);
    if (amount !== null && !Number.isFinite(amount)) return { error: "Enter an amount, like 4900." };
    await backend(`api/campaigns/${campaignId}`, { token, method: "PATCH", body: { client_paid: amount } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Leads

export async function saveLeadStage(id: string, stage: string): Promise<ActionState> {
  try {
    const token = await master();
    const lead = await backend<Lead>(`api/leads/${id}`, { token, method: "PATCH", body: { stage } });
    // Any stage past New means a person is handling it: the automatic 3-day follow-up stays unsent.
    if (stage !== "estimate_requested" && lead?.followup_email_id) {
      await cancelEmail(lead.followup_email_id);
      await backend(`api/leads/${id}`, { token, method: "PATCH", body: { followup_email_id: null } });
    }
    // No-show: one email with a rebook link, only ever once per lead.
    let message: string | undefined;
    if (stage === "no_show" && lead?.email && emailConfigured() && (await claimOnce(`noshow:${id}`))) {
      const sent = await sendEmail({ to: lead.email, replyTo: facts.email, ...noShowEmail({ name: lead.name }) });
      message = sent.ok ? `Rebook email sent to ${lead.email}.` : undefined;
    }
    refresh();
    return { ok: true, message };
  } catch (e) {
    return fail(e);
  }
}

// Emails: send any automatic email, with example data, to the alert address.
export async function sendTestEmail(id: string): Promise<ActionState> {
  try {
    await master();
    const a = AUTOMATIONS.find((x) => x.id === id);
    if (!a) return { error: "Unknown email." };
    if (!emailConfigured()) return { error: "Sending is off: RESEND_API_KEY or LEADS_FROM_EMAIL is missing in Vercel." };
    const mail = a.sample();
    const to = notifyAddress();
    const r = await sendEmail({ to, replyTo: facts.email, subject: `[Test] ${mail.subject}`, text: mail.text });
    return r.ok ? { ok: true, message: `Sent to ${to}.` } : { error: "Resend refused it. Check the Resend dashboard, Emails." };
  } catch (e) {
    return fail(e);
  }
}

// Emails: the booking workflow (the emails between a call booking and the call)

export async function addWorkflowStep(): Promise<ActionState & { id?: string }> {
  try {
    const token = await master();
    const r = await backend<{ id: string }>("api/email-workflow", { token, method: "POST", body: {} });
    refresh();
    return { ok: true, id: r.id };
  } catch (e) {
    return fail(e);
  }
}

export async function saveWorkflowStep(
  id: string,
  step: { anchor: "after_booking" | "before_call"; offset_minutes: number; subject: string; body: string; active: boolean },
): Promise<ActionState> {
  try {
    const token = await master();
    if (!step.subject.trim()) return { error: "Add a subject." };
    if (!step.body.trim()) return { error: "Write the email." };
    if (!Number.isInteger(step.offset_minutes) || step.offset_minutes < 0 || step.offset_minutes > 43200) return { error: "Timing must be between 0 minutes and 30 days." };
    await backend(`api/email-workflow/${id}`, { token, method: "PATCH", body: step });
    refresh();
    return { ok: true, message: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function setWorkflowStepActive(id: string, active: boolean): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/email-workflow/${id}`, { token, method: "PATCH", body: { active } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteWorkflowStep(id: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/email-workflow/${id}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Sends a step as it would reach a lead, with example details, to the alert address. */
export async function sendWorkflowTest(subject: string, body: string): Promise<ActionState> {
  try {
    await master();
    if (!emailConfigured()) return { error: "Sending is off: RESEND_API_KEY or LEADS_FROM_EMAIL is missing in Vercel." };
    const vars = { ...sampleVars(), video_link: `${siteUrl()}/thank-you`, book_link: `${siteUrl()}/book`, site_link: siteUrl() };
    const to = notifyAddress();
    const r = await sendEmail({ to, replyTo: facts.email, subject: `[Test] ${render(subject, vars)}`, text: render(body, vars) });
    return r.ok ? { ok: true, message: `Sent to ${to}.` } : { error: "Resend refused it. Check the Resend dashboard, Emails." };
  } catch (e) {
    return fail(e);
  }
}

export async function saveLeadNotes(id: string, notes: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/leads/${id}`, { token, method: "PATCH", body: { notes: notes.slice(0, 4000) } });
    refresh();
    return { ok: true, message: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

// Booking: closed days on the website calendar, copied to Cal as time off when CAL_API_KEY is set

export async function addBlackout(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    const token = await master();
    const start = str(form, "start_date");
    const end = str(form, "end_date") || start;
    const label = str(form, "label");
    if (!start) return { error: "Pick the first closed day." };
    if (end < start) return { error: "The last day can't be before the first." };
    const cal = calSyncConfigured() ? await addCalTimeOff(start, end, label || null) : null;
    await backend("api/booking-blackouts", {
      token,
      method: "POST",
      body: { start_date: start, end_date: end, label, cal_ooo_id: cal?.ok ? cal.id : null },
    });
    updateTag("booking-blackouts");
    refresh();
    if (cal && !cal.ok) return { ok: true, message: `Closed on the website. Cal did not take it: ${cal.message}` };
    return { ok: true, message: cal ? "Closed on the website and in Cal." : "Closed on the website." };
  } catch (e) {
    return fail(e);
  }
}

export async function removeBlackout(id: string, calOooId: number | null): Promise<ActionState> {
  try {
    const token = await master();
    if (calOooId && calSyncConfigured()) {
      const cal = await removeCalTimeOff(calOooId);
      if (!cal.ok) return { error: `Cal did not remove it: ${cal.message} Nothing changed.` };
    }
    await backend(`api/booking-blackouts/${id}`, { token, method: "DELETE" });
    updateTag("booking-blackouts");
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Copies a closed day made before Cal sync was on. */
export async function copyBlackoutToCal(id: string, start: string, end: string, label: string | null): Promise<ActionState> {
  try {
    const token = await master();
    const cal = await addCalTimeOff(start, end, label);
    if (!cal.ok) return { error: `Cal did not take it: ${cal.message}` };
    await backend(`api/booking-blackouts/${id}`, { token, method: "PATCH", body: { cal_ooo_id: cal.id } });
    updateTag("booking-blackouts");
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Blog

export async function saveBlogPost(_prev: ActionState, form: FormData): Promise<ActionState> {
  let createdId: string | null = null;
  try {
    const token = await master();
    const id = str(form, "id");
    const title = str(form, "title");
    const slug = str(form, "slug");
    if (!title) return { error: "Give the post a title." };
    if (!slug) return { error: "Give the post a URL slug." };
    const body = {
      title,
      seo_title: str(form, "seo_title"),
      slug,
      excerpt: str(form, "excerpt"),
      body: String(form.get("body") ?? ""),
      cover_image_url: str(form, "cover_image_url") || null,
      author_id: str(form, "author_id") || null,
      tags: str(form, "tags")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      cta_id: str(form, "cta_id") || null,
      cta_hidden: form.get("cta_hidden") === "on",
      status: str(form, "status") === "published" ? "published" : "draft",
    };
    if (id) await backend(`api/blog-posts/${id}`, { token, method: "PUT", body });
    else createdId = (await backend<{ id: string }>("api/blog-posts", { token, method: "POST", body })).id;
    // The public blog is cached; refresh it now so the change shows on the site straight away.
    updateTag("blog");
    if (!createdId) {
      refresh();
      return { ok: true, message: body.status === "published" ? "Saved. It's live on the blog." : "Saved as a draft." };
    }
  } catch (e) {
    return fail(e);
  }
  redirect(`/app/admin/blog/${createdId}?created=1`);
}

export async function deleteBlogPost(id: string): Promise<ActionState> {
  try {
    const token = await master();
    await backend(`api/blog-posts/${id}`, { token, method: "DELETE" });
    updateTag("blog");
  } catch (e) {
    return fail(e);
  }
  redirect("/app/admin/blog");
}

export async function uploadBlogImage(form: FormData): Promise<{ url?: string; error?: string }> {
  try {
    const token = await master();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { error: "Pick an image first." };
    if (!file.type.startsWith("image/")) return { error: "That file is not an image." };
    if (file.size > 3.5 * 1024 * 1024) return { error: "Images can be up to 3.5MB." };
    const out = new FormData();
    out.set("file", file);
    const r = await backendForm<{ url: string }>("api/blog-upload", token, out);
    return { url: r.url };
  } catch (e) {
    return { error: e instanceof BackendError ? e.message : "The upload failed. Try again." };
  }
}
