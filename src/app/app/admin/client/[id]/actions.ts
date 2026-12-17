"use server";

import { refresh } from "next/cache";
import { backend, backendForm, BackendError } from "@/lib/dashboard/backend";
import { forgetSettings } from "@/lib/dashboard/data";
import { requireAdmin } from "@/lib/dashboard/session";
import { siteOrigin, type ShareLink } from "@/lib/dashboard/share";
import { settingsFromForm } from "@/lib/dashboard/share-form";
import { facts } from "@/content/facts";
import { emailConfigured, sendEmail } from "@/lib/email";
import { clientWelcome, tempPasswordEmail } from "@/lib/email-templates";

// Every write in a client's workspace. Each one re-checks the session; the api function then checks
// that this admin may touch this client. After a change the page re-renders with fresh numbers.

export type ActionState = { ok?: boolean; error?: string; message?: string; secret?: string };

function fail(e: unknown): ActionState {
  if (e instanceof BackendError) return { error: e.message };
  return { error: "Something went wrong. Try again." };
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const n = Number(str(f, k).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

// Campaigns

export async function saveCampaign(clientId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!name) return { error: "Give the campaign a name." };
  try {
    const body: Record<string, unknown> = {
      name,
      budget: num(form, "budget"),
      goal_views: Math.round(num(form, "goal_views")),
      goal_clips: Math.round(num(form, "goal_clips")),
      target_cpm: num(form, "target_cpm"),
      is_active: form.get("is_active") === "on",
    };
    const cover = form.get("cover");
    if (cover instanceof File && cover.size > 0) {
      if (cover.size > 3.5 * 1024 * 1024) return { error: "Cover image is too big. Keep it under 3.5MB." };
      const fd = new FormData();
      fd.append("file", cover);
      const up = await backendForm<{ url: string }>("api/blog-upload", token, fd);
      body.thumbnail_url = up.url;
    }
    if (id) await backend(`api/campaigns/${id}`, { token, method: "PATCH", body });
    else await backend("api/campaigns", { token, method: "POST", body: { ...body, client_id: clientId } });
    refresh();
    return { ok: true, message: id ? "Campaign saved." : "Campaign created." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCampaign(campaignId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/campaigns/${campaignId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true, message: "Campaign deleted." };
  } catch (e) {
    return fail(e);
  }
}

export async function uploadCsv(clientId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
  const campaignId = str(form, "campaign_id");
  const file = form.get("file");
  if (!campaignId) return { error: "Pick the campaign this export belongs to." };
  if (!(file instanceof File) || file.size === 0) return { error: "Choose the CSV export to upload." };
  try {
    const csvContent = await file.text();
    const res = await backend<{ count?: number; warnings?: string[] }>("api/upload-csv", { token, method: "POST", body: { csvContent, campaignId, clientId } });
    refresh();
    const warn = res.warnings?.length ? ` ${res.warnings.length} rows were skipped.` : "";
    return { ok: true, message: `Imported ${res.count ?? 0} submissions.${warn}` };
  } catch (e) {
    return fail(e);
  }
}

export async function requestOnboarding(clientId: string, campaignId: string | null): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    const questions = await backend<{ is_active: boolean }[]>("api/onboarding-questions", { token });
    const active = questions.filter((q) => q.is_active !== false);
    if (!active.length) return { error: "There are no onboarding questions set up yet." };
    await backend("api/onboarding-requests", { token, method: "POST", body: { client_id: clientId, campaign_id: campaignId, questions: active } });
    refresh();
    return { ok: true, message: "Onboarding form sent. The client sees it next time they sign in." };
  } catch (e) {
    return fail(e);
  }
}

export async function cancelOnboarding(requestId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/onboarding-requests/${requestId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Videos

export async function retryVideo(videoKey: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend("api/video-media-retry", { token, method: "POST", body: { video_key: videoKey } });
    refresh();
    return { ok: true, message: "Queued. The video downloads within a few minutes." };
  } catch (e) {
    return fail(e);
  }
}

export async function retryAllVideos(): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend("api/video-media-retry-all", { token, method: "POST", body: {} });
    refresh();
    return { ok: true, message: "All unavailable videos queued again." };
  } catch (e) {
    return fail(e);
  }
}

// Documents (the file itself goes straight from the browser to storage)

export async function documentUploadUrl(clientId: string, fileName: string, fileSize: number) {
  const { token } = await requireAdmin();
  try {
    const r = await backend<{ path: string; signed_url: string }>("api/document-upload-url", { token, method: "POST", body: { client_id: clientId, file_name: fileName, file_size: fileSize } });
    return { ok: true as const, path: r.path, url: r.signed_url };
  } catch (e) {
    return { ok: false as const, error: fail(e).error };
  }
}

export async function registerDocument(clientId: string, doc: { path: string; name: string; size: number; type: string }): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend("api/document-register", { token, method: "POST", body: { client_id: clientId, path: doc.path, name: doc.name, file_size: doc.size, mime_type: doc.type } });
    refresh();
    return { ok: true, message: `${doc.name} uploaded.` };
  } catch (e) {
    return fail(e);
  }
}

export async function documentLink(documentId: string): Promise<{ url?: string; error?: string }> {
  const { token } = await requireAdmin();
  try {
    const r = await backend<{ url?: string; signedUrl?: string }>(`api/document-url/${documentId}`, { token });
    return { url: r.url ?? r.signedUrl };
  } catch (e) {
    return { error: fail(e).error };
  }
}

export async function deleteDocument(documentId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/documents/${documentId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true, message: "Document deleted." };
  } catch (e) {
    return fail(e);
  }
}

// Reports

export async function saveReport(clientId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
  const id = str(form, "id");
  const body = { title: str(form, "title"), content: str(form, "content"), period_start: str(form, "period_start"), period_end: str(form, "period_end") };
  if (!body.title || !body.period_start || !body.period_end) return { error: "Add a title and the period it covers." };
  if (body.period_end < body.period_start) return { error: "The period ends before it starts." };
  try {
    if (id) await backend(`api/reports/${id}`, { token, method: "PUT", body });
    else await backend("api/reports", { token, method: "POST", body: { ...body, client_id: clientId } });
    refresh();
    return { ok: true, message: id ? "Report saved." : "Report published to the client." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteReport(reportId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/reports/${reportId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Team

export async function addTeamUser(clientId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
  const email = str(form, "email");
  if (!email) return { error: "An email address is required." };
  try {
    const r = await backend<{ temp_password: string; email: string; username?: string; display_name?: string }>("api/client-users", {
      token,
      method: "POST",
      body: { client_id: clientId, email, display_name: str(form, "display_name") || undefined, username: str(form, "username") || undefined },
    });
    refresh();
    const to = r.email ?? email;
    const mailed = await mailLogin(to, clientWelcome({ name: r.display_name, login: r.username || to, tempPassword: r.temp_password }));
    return {
      ok: true,
      message: mailed
        ? `Login created. We emailed ${to} their login and temporary password. In case it doesn't arrive, here it is (shown once):`
        : `Login created for ${to}. Send them this temporary password, it is shown once:`,
      secret: r.temp_password,
    };
  } catch (e) {
    return fail(e);
  }
}

export async function resetTeamUser(userId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    const r = await backend<{ temp_password: string; email: string }>(`api/client-users/${userId}`, { token, method: "PATCH", body: { action: "reset_password" } });
    refresh();
    const mailed = r.email?.includes("@") ? await mailLogin(r.email, tempPasswordEmail({ login: r.email, tempPassword: r.temp_password })) : false;
    return {
      ok: true,
      message: mailed
        ? `New temporary password emailed to ${r.email}. They are signed out everywhere. Shown once here too:`
        : "New temporary password (they are signed out everywhere):",
      secret: r.temp_password,
    };
  } catch (e) {
    return fail(e);
  }
}

export async function removeTeamUser(userId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/client-users/${userId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Settings

export async function setClientFlag(clientId: string, flag: "is_active" | "fetch_videos", value: boolean): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/clients/${clientId}`, { token, method: "PATCH", body: { [flag]: value } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function setCurrency(clientId: string, currency: "USD" | "EUR"): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend("api/settings", { token, method: "PUT", body: { key: `display_currency:${clientId}`, value: currency } });
    forgetSettings();
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Content formats (the clip styles a campaign asks clippers for, shown to the client with examples)

export async function saveFormat(campaignId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
  const id = str(form, "id");
  const body: Record<string, unknown> = {
    title: str(form, "title"),
    description: str(form, "description") || null,
    example_url: str(form, "example_url") || null,
    sort_order: Math.round(num(form, "sort_order")),
  };
  if (!body.title) return { error: "Give the format a name." };
  try {
    const image = form.get("image");
    if (image instanceof File && image.size > 0) {
      if (image.size > 3.5 * 1024 * 1024) return { error: "Image is too big. Keep it under 3.5MB." };
      const fd = new FormData();
      fd.append("file", image);
      body.image_url = (await backendForm<{ url: string }>("api/blog-upload", token, fd)).url;
    } else if (form.get("remove_image") === "on") {
      body.image_url = null;
    }
    if (id) await backend(`api/campaign-formats/${id}`, { token, method: "PATCH", body });
    else await backend("api/campaign-formats", { token, method: "POST", body: { ...body, campaign_id: campaignId } });
    refresh();
    return { ok: true, message: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteFormat(formatId: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/campaign-formats/${formatId}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Share links: read-only views of this client's dashboard

export async function createShareLink(clientId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    const f = settingsFromForm(form);
    if (f.error) return { error: f.error };
    const r = await backend<ShareLink>("api/share-links", { token, method: "POST", body: { client_id: clientId, label: f.label, days: f.days ?? 30, settings: f.settings } });
    refresh();
    return { ok: true, message: "Link ready. Anyone with it sees this client's dashboard, read only, without signing in:", secret: `${await siteOrigin()}/app/share/${r.token}` };
  } catch (e) {
    return fail(e);
  }
}

export async function revokeShareLink(id: string): Promise<ActionState> {
  const { token } = await requireAdmin();
  try {
    await backend(`api/share-links/${id}`, { token, method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function updateShareLink(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const { token } = await requireAdmin();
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

/** Login emails to clients, from Andrea. False when email is not set up or the send failed. */
async function mailLogin(to: string, mail: { subject: string; text: string }) {
  if (!emailConfigured()) return false;
  return (await sendEmail({ to, replyTo: facts.email, ...mail })).ok;
}
