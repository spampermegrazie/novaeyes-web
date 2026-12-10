import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, BackendError } from "@/lib/dashboard/backend";

// The client portal's sign-in. Same pattern as the admin side: the session token lives in an httpOnly
// cookie, every read goes through the api from the server, and the api scopes everything to the
// client behind the token. Pages under /app/client read with this cookie (see read() in
// lib/dashboard/session.ts, switched by the x-ne-portal header the proxy sets).

export const CLIENT_COOKIE = "ne_client";

export type PortalUser = { id: string; username: string; display_name: string | null; email: string | null; must_change_password: boolean };
export type PortalSession = { id: string; name: string; username: string | null; is_active: boolean; user: PortalUser | null };

export async function getClientToken() {
  return (await cookies()).get(CLIENT_COOKIE)?.value;
}

/** The signed-in client, checked once per request. Null when signed out or expired. */
export const getClientSession = cache(async (): Promise<PortalSession | null> => {
  const token = await getClientToken();
  if (!token) return null;
  try {
    return await backend<PortalSession>("auth/client-verify", { token, method: "POST", body: {} });
  } catch (e) {
    if (e instanceof BackendError && e.status === 401) return null;
    throw e;
  }
});

/** For portal pages: the client and the token, or a redirect to the sign-in page. */
export async function requireClient(): Promise<{ session: PortalSession; token: string }> {
  const [session, token] = await Promise.all([getClientSession(), getClientToken()]);
  if (!session || !token) redirect("/app/login");
  return { session, token };
}

/** Who to greet: the team member's name, else the client's. */
export function displayName(s: PortalSession) {
  return s.user?.display_name || s.user?.username || s.name;
}
