import "server-only";
import { backend } from "./backend";
import { read } from "./session";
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
  /** The client's CPM goal, used when the campaign has no target of its own. */
  goal_cpm: number;
  /** What the client paid for this campaign. Only master admins ever get it; null when not entered. */
  client_paid?: number | null;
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

export function normalizeRollup(r: CampaignRollup): CampaignRollup {
  return {
    ...r,
    budget: num(r.budget),
    goal_views: num(r.goal_views),
    goal_clips: num(r.goal_clips),
    target_cpm: num(r.target_cpm),
    goal_cpm: num(r.goal_cpm),
    client_paid: r.client_paid === null || r.client_paid === undefined ? null : num(r.client_paid),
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
  return read<Client[]>("api/clients");
}

export async function getClient(id: string) {
  return read<Client>(`api/clients/${encodeURIComponent(id)}`);
}

export async function getRollup(opts: { clientId?: string; from?: string | null } = {}) {
  const rows = await read<CampaignRollup[]>("api/dash-rollup", { client_id: opts.clientId, from: opts.from ?? undefined });
  return rows.map(normalizeRollup);
}

export async function getDaily(clientId: string, from: string | null) {
  const rows = await read<DailyRow[]>("api/dash-daily", { client_id: clientId, from: from ?? undefined });
  return rows.map((r) => ({ ...r, submissions: num(r.submissions), clips: num(r.clips), views: num(r.views), verified_views: num(r.verified_views), spend: num(r.spend) }));
}

// The app settings (currency per client) change rarely, so each server instance keeps them for a
// minute instead of asking on every page. Changing a currency clears this right away.
const SETTINGS_TTL = 60_000;
let settingsCache: { at: number; value: Record<string, unknown> } | null = null;
export function forgetSettings() {
  settingsCache = null;
}

/** Currency symbol a client's numbers are shown in (no conversion: the setting only picks the symbol). */
export async function getCurrencySymbols(): Promise<(clientId?: string) => string> {
  let settings: Record<string, unknown> = {};
  const now = Date.now();
  if (settingsCache && now - settingsCache.at < SETTINGS_TTL) {
    settings = settingsCache.value;
  } else {
    try {
      settings = await backend<Record<string, unknown>>("api/settings");
      settingsCache = { at: now, value: settings };
    } catch {
      settings = settingsCache?.value ?? {};
    }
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
