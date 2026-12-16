import "server-only";

// Writes to Andrea's Cal account, used only from the master admin. Needs CAL_API_KEY (a Cal API
// key, created in Cal under Settings, Developer, API keys, stored only in Vercel). Without it the
// website still works: closed days then only apply to the website calendar, not to Cal's own link.
//
// A closed day becomes a Cal out-of-office entry, so Cal blocks it everywhere. Days are whole UTC
// days, as in Cal's own examples; Andrea's open hours sit well inside them, so Rome and UTC agree.

const API = (process.env.CAL_API_URL || "https://api.cal.com").replace(/\/$/, "");
const KEY = process.env.CAL_API_KEY;
const VERSION = "2024-08-13";

export const calSyncConfigured = () => Boolean(KEY);

async function calAuth<T>(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${KEY}`, "cal-api-version": VERSION, "Content-Type": "application/json", ...(init.headers || {}) },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const body = (await res.json().catch(() => ({}))) as { status?: string; data?: T; error?: { message?: string } | string; message?: string };
  const message = typeof body.error === "string" ? body.error : body.error?.message || body.message || `Cal answered ${res.status}`;
  return { ok: res.ok && body.status !== "error", status: res.status, data: body.data, message };
}

/** Who the key belongs to, to show in the admin that sync works. */
export async function calAccount(): Promise<{ ok: true; username: string } | { ok: false; message: string }> {
  if (!KEY) return { ok: false, message: "No CAL_API_KEY set in Vercel." };
  try {
    const r = await calAuth<{ username?: string; email?: string }>("/v2/me");
    if (!r.ok) return { ok: false, message: r.status === 401 ? "Cal rejected the key. Create a new one and replace CAL_API_KEY." : r.message };
    return { ok: true, username: r.data?.username || r.data?.email || "your account" };
  } catch {
    return { ok: false, message: "Cal is not reachable right now." };
  }
}

/** Copies a closed day (or range) to Cal as an out-of-office entry. Returns its id. */
export async function addCalTimeOff(startDate: string, endDate: string, label: string | null) {
  if (!KEY) return { ok: false as const, message: "Cal sync is off." };
  try {
    const r = await calAuth<{ id?: number }>("/v2/me/ooo", {
      method: "POST",
      body: JSON.stringify({
        start: `${startDate}T00:00:00.000Z`,
        end: `${endDate}T23:59:59.999Z`,
        reason: "vacation",
        ...(label ? { notes: label } : {}),
      }),
    });
    if (!r.ok || typeof r.data?.id !== "number") return { ok: false as const, message: r.message };
    return { ok: true as const, id: r.data.id };
  } catch {
    return { ok: false as const, message: "Cal is not reachable right now." };
  }
}

/** Removes the out-of-office entry. An entry already gone counts as removed. */
export async function removeCalTimeOff(id: number) {
  if (!KEY) return { ok: false as const, message: "Cal sync is off." };
  try {
    const r = await calAuth(`/v2/me/ooo/${id}`, { method: "DELETE" });
    if (r.ok || r.status === 404) return { ok: true as const };
    return { ok: false as const, message: r.message };
  } catch {
    return { ok: false as const, message: "Cal is not reachable right now." };
  }
}
