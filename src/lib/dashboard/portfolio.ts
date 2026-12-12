import type { CampaignRollup } from "./data";

// The admin home's portfolio: what needs attention across every client. Budgets close to running out
// (the renewal pipeline), clients whose clipping has gone quiet, and margin where the client's payment
// is known. Pure functions of the rollups, so the page stays a plain read.

const DAY = 864e5;
/** Spend pace is measured over this many days. */
export const PACE_DAYS = 14;

export type RunningOut = {
  campaign: CampaignRollup;
  left: number;
  /** Spend per day over the last two weeks (or since the campaign started, if newer). */
  pace: number;
  /** Days until the budget is gone at that pace; 0 when it already is; null when nothing is being spent. */
  daysLeft: number | null;
};

/**
 * Live campaigns with a budget that will run out within `within` days at the current pace, or are
 * already at or past it. Soonest first.
 */
export function runningOut(allTime: CampaignRollup[], recent: CampaignRollup[], now: number, within = 21): RunningOut[] {
  const spentRecently = new Map(recent.map((r) => [r.campaign_id, r.spend]));
  const out: RunningOut[] = [];
  for (const c of allTime) {
    if (!c.is_active || c.budget <= 0) continue;
    const age = Math.max(1, Math.min(PACE_DAYS, Math.ceil((now - new Date(c.created_at).getTime()) / DAY)));
    const pace = (spentRecently.get(c.campaign_id) ?? 0) / age;
    const left = c.budget - c.spend;
    const daysLeft = left <= 0 ? 0 : pace > 0 ? left / pace : null;
    if (daysLeft !== null && daysLeft <= within) out.push({ campaign: c, left, pace, daysLeft });
  }
  return out.sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0));
}

export type Quiet = { clientId: string; live: number; last: string | null; days: number | null };

/** Clients with live campaigns and no clip posted for `after` days or more (or never). Quietest first. */
export function goneQuiet(allTime: CampaignRollup[], now: number, after = 3): Quiet[] {
  const by = new Map<string, Quiet>();
  for (const c of allTime) {
    if (!c.is_active || c.manual) continue;
    const q = by.get(c.client_id) ?? { clientId: c.client_id, live: 0, last: null, days: null };
    q.live += 1;
    if (c.last_posted_at && (!q.last || c.last_posted_at > q.last)) q.last = c.last_posted_at;
    by.set(c.client_id, q);
  }
  const list = [...by.values()].map((q) => ({ ...q, days: q.last ? Math.floor((now - new Date(q.last).getTime()) / DAY) : null }));
  return list.filter((q) => q.days === null || q.days >= after).sort((a, b) => (b.days ?? Infinity) - (a.days ?? Infinity));
}

export type Margin = { paid: number; spend: number; margin: number; counted: number; missing: number };

/** Margin on the campaigns where what the client paid is entered; the rest are counted as missing. */
export function marginOf(rows: CampaignRollup[]): Margin {
  const known = rows.filter((r) => r.client_paid !== null && r.client_paid !== undefined);
  const paid = known.reduce((s, r) => s + (r.client_paid ?? 0), 0);
  const spend = known.reduce((s, r) => s + r.spend, 0);
  return { paid, spend, margin: paid - spend, counted: known.length, missing: rows.length - known.length };
}

/** First moment of the current month, UTC. */
export function monthStart(now: number) {
  const d = new Date(now);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
}
