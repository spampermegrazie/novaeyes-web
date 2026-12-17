import "server-only";
import { redirect } from "next/navigation";
import { getAccess, read } from "./session";

// Data for the master-admin areas: finance, admins and the shared onboarding questions.

/** Master-only pages send everyone else back to the client list. */
export async function requireMaster() {
  const access = await getAccess();
  if (!access.master) redirect("/app/admin");
}

/** A master-only read: the data and the master check run side by side. */
async function masterRead<T>(path: string) {
  const [, data] = await Promise.all([requireMaster(), read<T>(path)]);
  return data;
}

export type FinanceRow = { id: string; client_id: string; period: string; revenue: number; cost: number; notes: string | null; created_at: string };
export async function listFinances() {
  return masterRead<FinanceRow[]>("api/finances");
}

export type AdminUser = { id: string; email: string; name: string; role: "super_admin" | "admin"; created_at: string; client_ids: string[] };
export async function listAdmins() {
  return masterRead<AdminUser[]>("api/admin-users");
}

export type Question = { id: string; label: string; help: string | null; type: string; options: string[]; required: boolean; sort_order: number; is_active: boolean };
export async function listQuestions() {
  return masterRead<Question[]>("api/onboarding-questions");
}

// Leads from the website (reach estimator, inquiry form, booking calendar), newest first.
export type LeadStage = "estimate_requested" | "call_booked" | "no_show" | "call_done" | "won" | "lost";
export type Lead = {
  id: string;
  created_at: string;
  updated_at: string;
  email: string;
  company: string;
  name: string | null;
  phone: string | null;
  newsletter_consent: boolean;
  source: string;
  stage: LeadStage;
  estimate_input: { mode?: "budget" | "views"; budgetUsd?: number; targetViews?: number; nicheId?: string } | null;
  estimate_result: {
    views?: { low: number; high: number };
    budget_usd?: { low: number; high: number };
    cpm_usd?: { low: number; high: number };
    clips?: { low: number; high: number };
    niche?: string;
  } | null;
  attribution: Record<string, string | undefined>;
  notes: string | null;
  booked_for?: string | null;
  // A question sent through the website inquiry form.
  inquiry?: { link?: string; budget?: string; message?: string; page?: string } | null;
  // The automatic 3-day follow-up held in Resend, until it goes out or is cancelled.
  followup_email_id?: string | null;
  // Marketing email permission: opt_in (ticked the box) or notice (told on the form, outside consent countries).
  marketing_basis?: "opt_in" | "notice" | null;
  country?: string | null;
  followup_at?: string | null;
  booking?: {
    uid?: string;
    start?: string;
    end?: string;
    time_zone?: string;
    location?: string;
    answers?: Record<string, string | boolean>;
    estimate?: string;
  } | null;
};
export async function listLeads() {
  return masterRead<Lead[]>("api/leads");
}

/** Every step of the booking email workflow, active or not. */
export async function listWorkflowSteps() {
  const [, data] = await Promise.all([requireMaster(), read<(import("@/lib/workflow").WorkflowStep & { active: boolean; created_at: string })[]>("api/email-workflow", { all: "1" })]);
  return data;
}

/** How many once-only automatic emails went out in the last 30 days, by kind (remind-day, noshow...). */
export async function emailLogCounts() {
  return masterRead<{ counts: Record<string, number>; last: Record<string, string> }>("api/email-log");
}

// The blog, edited in the dashboard and shown on nova-eyes.com/blog.
export type AdminBlogPost = {
  id: string;
  title: string;
  seo_title: string | null;
  slug: string;
  excerpt: string;
  body: string;
  cover_image_url: string | null;
  author_name: string;
  author_id: string | null;
  tags: string[];
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  cta_id: string | null;
  cta_hidden: boolean;
};
export type BlogAuthorRow = { id: string; name: string; role: string | null };
export type BlogCtaRow = { id: string; name: string; headline: string | null };

export async function listBlogPosts() {
  const [, data] = await Promise.all([requireMaster(), read<AdminBlogPost[]>("api/blog-posts", { admin: "1" })]);
  return data;
}
export async function getBlogPost(id: string) {
  return masterRead<AdminBlogPost>(`api/blog-posts/${encodeURIComponent(id)}`);
}
export async function listBlogAuthors() {
  return masterRead<BlogAuthorRow[]>("api/blog-authors");
}
export async function listBlogCtas() {
  return masterRead<BlogCtaRow[]>("api/blog-ctas");
}

export type BlackoutRow = { id: string; start_date: string; end_date: string; label: string | null; cal_ooo_id: number | null };
export async function listBlackouts() {
  return masterRead<BlackoutRow[]>("api/booking-blackouts?all=1");
}
