import "server-only";
import { backend } from "./backend";
import { requireAdmin } from "./session";
export { RANGES, parseRange, rangeStart, type RangeId } from "./range";

// Read-side data for the admin dashboard. Every call goes through the api function with the admin's
// session, so limited admins only ever get the clients they were given.

export type Client = {
  id: string;
  name: string;
  email: string | null;
  username: string;
  created_at: string;
  is_active: boolean;
  fetch_videos?: boolean;
};

export type CampaignRollup = {
  campaign_id: string;
  client_id: string;
  name: string;
  is_active: boolean;
  thumbnail_url: string | null;
  budget: number;
  goal_views: number;
  goal_clips: number;
  target_cpm: number;
  created_at: string;
  submissions: number;
  clips: number;
  views: number;
  verified_views: number;
  pending_views: number;
  rejected_views: number;
  spend: number;
  last_posted_at: string | null;
  /** Totals were entered by hand (no clip-level data), so they only exist for all time. */
  manual: boolean;
};

export type DailyRow = {
  day: string;
  platform: "tiktok" | "instagram" | "youtube";
  submissions: number;
  clips: number;
  views: number;
  verified_views: number;
  spend: number;
};

const num = (v: unknown) => (typeof v === "number" ? v : Number(v ?? 0)) || 0;

function normalizeRollup(r: CampaignRollup): CampaignRollup {
  return {
    ...r,
    budget: num(r.budget),
    goal_views: num(r.goal_views),
    goal_clips: num(r.goal_clips),
    target_cpm: num(r.target_cpm),
    submissions: num(r.submissions),
    clips: num(r.clips),
    views: num(r.views),
    verified_views: num(r.verified_views),
    pending_views: num(r.pending_views),
    rejected_views: num(r.rejected_views),
    spend: num(r.spend),
  };
}

export async function listClients() {
  const { token } = await requireAdmin();
  return backend<Client[]>("api/clients", { token });
}

export async function getClient(id: string) {
  const { token } = await requireAdmin();
  return backend<Client>(`api/clients/${encodeURIComponent(id)}`, { token });
}

export async function getRollup(opts: { clientId?: string; from?: string | null } = {}) {
  const { token } = await requireAdmin();
  const rows = await backend<CampaignRollup[]>("api/dash-rollup", { token, query: { client_id: opts.clientId, from: opts.from ?? undefined } });
  return rows.map(normalizeRollup);
}

export async function getDaily(clientId: string, from: string | null) {
  const { token } = await requireAdmin();
  const rows = await backend<DailyRow[]>("api/dash-daily", { token, query: { client_id: clientId, from: from ?? undefined } });
  return rows.map((r) => ({ ...r, submissions: num(r.submissions), clips: num(r.clips), views: num(r.views), verified_views: num(r.verified_views), spend: num(r.spend) }));
}

/** Currency symbol a client's numbers are shown in (no conversion: the setting only picks the symbol). */
export async function getCurrencySymbols(): Promise<(clientId?: string) => string> {
  let settings: Record<string, unknown> = {};
  try {
    settings = await backend<Record<string, unknown>>("api/settings");
  } catch {
    settings = {};
  }
  return (clientId) => {
    const raw = (clientId && settings[`display_currency:${clientId}`]) || settings.display_currency;
    return raw === "EUR" ? "€" : "$";
  };
}

export type Totals = { verified: number; views: number; pending: number; rejected: number; clips: number; submissions: number; spend: number };

export function sumRollups(rows: CampaignRollup[]): Totals {
  return rows.reduce<Totals>(
    (t, r) => ({
      verified: t.verified + r.verified_views,
      views: t.views + r.views,
      pending: t.pending + r.pending_views,
      rejected: t.rejected + r.rejected_views,
      clips: t.clips + r.clips,
      submissions: t.submissions + r.submissions,
      spend: t.spend + r.spend,
    }),
    { verified: 0, views: 0, pending: 0, rejected: 0, clips: 0, submissions: 0, spend: 0 },
  );
}

export { cpm } from "./cpm";
