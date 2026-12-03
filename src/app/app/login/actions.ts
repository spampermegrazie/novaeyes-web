"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, BackendError } from "@/lib/dashboard/backend";
import { ADMIN_COOKIE, getAdminToken } from "@/lib/dashboard/session";

export type LoginState = { error?: string; identifier?: string };

type LoginResponse = { token: string; expiresAt: string; mustChangePassword?: boolean };

export async function adminLogin(_prev: LoginState, form: FormData): Promise<LoginState> {
  const identifier = String(form.get("identifier") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const remember = form.get("remember") === "on";
  if (!identifier || !password) return { error: "Enter your email or username and your password.", identifier };

  let res: LoginResponse;
  try {
    res = await backend<LoginResponse>("auth/admin-login", { method: "POST", body: { email: identifier, password, rememberMe: remember } });
  } catch (e) {
    if (e instanceof BackendError && (e.status === 401 || e.status === 400)) return { error: "Wrong email, username or password.", identifier };
    return { error: "Sign-in is unavailable right now. Try again in a minute.", identifier };
  }

  (await cookies()).set(ADMIN_COOKIE, res.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/app",
    // Without stay signed in, the cookie ends with the browser session (the server session lasts 24h).
    ...(remember ? { expires: new Date(res.expiresAt) } : {}),
  });
  redirect("/app/admin");
}

export async function logout() {
  const token = await getAdminToken();
  if (token) {
    try {
      await backend("auth/admin-logout", { method: "POST", token, body: {} });
    } catch {
      // The session is dropped on our side either way.
    }
  }
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/app" });
  redirect("/app/login");
}
