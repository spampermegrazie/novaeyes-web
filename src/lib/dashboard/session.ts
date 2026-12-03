import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, BackendError } from "./backend";

export const ADMIN_COOKIE = "ne_admin";

export type Admin = { id: string; email: string; name: string; role: "super_admin" | "admin" };
export type Access = { master: boolean; clientIds: string[] | null };

export async function getAdminToken() {
  return (await cookies()).get(ADMIN_COOKIE)?.value;
}

/** The signed-in admin, checked against the backend once per request. Null when signed out or expired. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = await getAdminToken();
  if (!token) return null;
  try {
    return await backend<Admin>("auth/admin-verify", { token, method: "POST", body: {} });
  } catch (e) {
    if (e instanceof BackendError && e.status === 401) return null;
    throw e;
  }
});

/** For pages behind the login: the admin and their token, or a redirect to the login page. */
export async function requireAdmin(): Promise<{ admin: Admin; token: string }> {
  const [admin, token] = await Promise.all([getAdmin(), getAdminToken()]);
  if (!admin || !token) redirect("/app/login");
  return { admin, token };
}

/** Master admins see everything. Limited admins only the clients ticked for them. */
export const getAccess = cache(async (): Promise<Access> => {
  const { admin, token } = await requireAdmin();
  if (admin.role === "super_admin") return { master: true, clientIds: null };
  const res = await backend<{ scoped: boolean; client_ids: string[] }>("api/my-access", { token });
  return { master: false, clientIds: res.scoped ? res.client_ids : null };
});
