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

// Leads from the website's reach estimator, newest first.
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
};
export async function listLeads() {
  return masterRead<Lead[]>("api/leads");
}
