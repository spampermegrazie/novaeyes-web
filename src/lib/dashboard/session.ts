import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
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

/**
 * Reads skip the separate admin check and go straight to the api with the session token: the api checks
 * the session on every call anyway (and scopes what it returns), so a page's data starts loading at once,
 * alongside the check the layout does, instead of after it. No token, or a session the api turns down,
 * sends to the login page.
 */
export async function read<T>(path: string, query?: Record<string, string | undefined | null>): Promise<T> {
  // Under /app/client the proxy marks the request as the client portal: read with the client's own
  // session, which the api limits to that client. Everywhere else, the admin session.
  // A shared view (/app/share/<token>): the proxy passes the link's token, which the api only lets read.
  const h = await headers();
  const shared = h.get("x-ne-share");
  if (shared) {
    try {
      return await backend<T>(path, { token: shared, query });
    } catch (e) {
      if (e instanceof BackendError && (e.status === 401 || e.status === 404)) redirect("/app/share");
      throw e;
    }
  }
  const portal = h.get("x-ne-portal") === "client";
  const jar = await cookies();
  const token = jar.get(portal ? "ne_client" : ADMIN_COOKIE)?.value;
  if (!token) redirect("/app/login");
  try {
    return await backend<T>(path, { token, query });
  } catch (e) {
    if (e instanceof BackendError && e.status === 401) redirect("/app/login");
    throw e;
  }
}

/** Master admins see everything. Limited admins only the clients ticked for them. */
export const getAccess = cache(async (): Promise<Access> => {
  const { admin, token } = await requireAdmin();
  if (admin.role === "super_admin") return { master: true, clientIds: null };
  const res = await backend<{ scoped: boolean; client_ids: string[] }>("api/my-access", { token });
  return { master: false, clientIds: res.scoped ? res.client_ids : null };
});
