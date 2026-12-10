"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, BackendError } from "@/lib/dashboard/backend";
import { ADMIN_COOKIE, getAdminToken } from "@/lib/dashboard/session";
import { CLIENT_COOKIE, getClientToken } from "@/lib/portal/session";
import { flagCookie, SIGNED_IN_FLAG } from "@/lib/signed-in-flag";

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
  (await cookies()).set(flagCookie(remember ? new Date(res.expiresAt) : undefined));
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
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: "/app" });
  if (!jar.has(CLIENT_COOKIE)) jar.delete({ name: SIGNED_IN_FLAG, path: "/" });
  redirect("/app/login?as=team");
}

// Client portal

type ClientLoginResponse = { token: string; expiresAt: string; mustChangePassword?: boolean };

export async function clientLogin(_prev: LoginState, form: FormData): Promise<LoginState> {
  const identifier = String(form.get("identifier") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const remember = form.get("remember") === "on";
  if (!identifier || !password) return { error: "Enter your username or email and your password.", identifier };

  let res: ClientLoginResponse;
  try {
    res = await backend<ClientLoginResponse>("auth/client-login", { method: "POST", body: { username: identifier, password, rememberMe: remember } });
  } catch (e) {
    if (e instanceof BackendError && e.status === 403) return { error: e.message, identifier };
    if (e instanceof BackendError && (e.status === 401 || e.status === 400)) return { error: "Wrong username, email or password.", identifier };
    return { error: "Sign-in is unavailable right now. Try again in a minute.", identifier };
  }

  (await cookies()).set(CLIENT_COOKIE, res.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/app",
    ...(remember ? { expires: new Date(res.expiresAt) } : {}),
  });
  (await cookies()).set(flagCookie(remember ? new Date(res.expiresAt) : undefined));
  redirect(res.mustChangePassword ? "/app/client/account?first=1" : "/app/client");
}

export async function clientLogout() {
  const token = await getClientToken();
  if (token) {
    try {
      await backend("auth/client-logout", { method: "POST", token, body: {} });
    } catch {
      // The session is dropped on our side either way.
    }
  }
  const jar = await cookies();
  jar.delete({ name: CLIENT_COOKIE, path: "/app" });
  if (!jar.has(ADMIN_COOKIE)) jar.delete({ name: SIGNED_IN_FLAG, path: "/" });
  redirect("/app/login");
}

// First-time setup with the access code NovaEyes sends

export type SignupState = { error?: string; code?: string; username?: string; step?: "code" | "account" };

export async function clientSignup(_prev: SignupState, form: FormData): Promise<SignupState> {
  const code = String(form.get("code") ?? "").trim();
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const step = form.get("step") === "account" ? "account" : "code";

  if (step === "code") {
    if (code.length < 16) return { error: "The access code has 16 characters.", code, step };
    try {
      await backend("api/verify-access-code", { method: "POST", body: { code } });
    } catch (e) {
      return { error: e instanceof BackendError && e.status < 500 ? "That access code isn't valid. Check it, or ask your account manager for a new one." : "Sign-up is unavailable right now. Try again in a minute.", code, step };
    }
    return { code, step: "account" };
  }

  if (username.length < 4) return { error: "Usernames have at least 4 characters.", code, username, step };
  if (password.length < 8) return { error: "Passwords have at least 8 characters.", code, username, step };
  try {
    await backend("api/client-signup", { method: "POST", body: { accessCode: code, username, password, displayName: username } });
  } catch (e) {
    return { error: e instanceof BackendError && e.status < 500 ? e.message : "Sign-up is unavailable right now. Try again in a minute.", code, username, step };
  }

  let res: ClientLoginResponse;
  try {
    res = await backend<ClientLoginResponse>("auth/client-login", { method: "POST", body: { username, password, rememberMe: true } });
  } catch {
    redirect("/app/login");
  }
  (await cookies()).set(CLIENT_COOKIE, res.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/app",
    expires: new Date(res.expiresAt),
  });
  (await cookies()).set(flagCookie(new Date(res.expiresAt)));
  redirect("/app/client");
}
