import "server-only";

// The dashboard talks to the NovaEyes backend (Supabase edge functions api and auth), only from the
// server. The browser never sees a session token: it lives in an httpOnly cookie and is attached here.
// BACKEND_URL is the Supabase project URL, BACKEND_ANON_KEY its public anon key.

const BASE = process.env.BACKEND_URL;
const ANON = process.env.BACKEND_ANON_KEY;

export class BackendError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Options = {
  token?: string;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | undefined | null>;
};

export async function backend<T>(path: string, { token, method = "GET", body, query }: Options = {}): Promise<T> {
  if (!BASE || !ANON) throw new BackendError(503, "The dashboard backend is not configured (BACKEND_URL, BACKEND_ANON_KEY).");
  const url = new URL(`${BASE}/functions/v1/${path}`);
  for (const [k, v] of Object.entries(query ?? {})) if (v) url.searchParams.set(k, v);

  const res = await fetch(url, {
    method,
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${token ?? ANON}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = data && typeof data === "object" && "error" in data ? (data as { error: unknown }).error : null;
    const msg = typeof err === "string" && err ? err : `Request failed (${res.status})`;
    throw new BackendError(res.status, msg);
  }
  return data as T;
}

/** multipart/form-data upload (images for campaign covers). */
export async function backendForm<T>(path: string, token: string, form: FormData): Promise<T> {
  if (!BASE || !ANON) throw new BackendError(503, "The dashboard backend is not configured (BACKEND_URL, BACKEND_ANON_KEY).");
  const res = await fetch(`${BASE}/functions/v1/${path}`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${token}` },
    body: form,
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  if (!res.ok || (data && typeof data.error === "string")) throw new BackendError(res.status, data?.error || `Upload failed (${res.status})`);
  return data as T;
}

/** The public anon key and project URL, for the one thing the browser does itself: uploading a document to a signed URL. */
export function publicStorageConfig() {
  return { url: BASE ?? "", anonKey: ANON ?? "" };
}
