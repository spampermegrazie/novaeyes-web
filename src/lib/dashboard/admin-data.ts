import "server-only";
import { redirect } from "next/navigation";
import { backend } from "./backend";
import { getAccess, requireAdmin } from "./session";

// Data for the master-admin areas: finance, admins and the shared onboarding questions.

/** Master-only pages send everyone else back to the client list. */
export async function requireMaster() {
  const [{ token }, access] = await Promise.all([requireAdmin(), getAccess()]);
  if (!access.master) redirect("/app/admin");
  return { token };
}

export type FinanceRow = { id: string; client_id: string; period: string; revenue: number; cost: number; notes: string | null; created_at: string };
export async function listFinances() {
  const { token } = await requireMaster();
  return backend<FinanceRow[]>("api/finances", { token });
}

export type AdminUser = { id: string; email: string; name: string; role: "super_admin" | "admin"; created_at: string; client_ids: string[] };
export async function listAdmins() {
  const { token } = await requireMaster();
  return backend<AdminUser[]>("api/admin-users", { token });
}

export type Question = { id: string; label: string; help: string | null; type: string; options: string[]; required: boolean; sort_order: number; is_active: boolean };
export async function listQuestions() {
  const { token } = await requireMaster();
  return backend<Question[]>("api/onboarding-questions", { token });
}
