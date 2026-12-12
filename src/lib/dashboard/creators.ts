import "server-only";
import { read } from "./session";

// Creators (the clippers behind each clip) and review times, from submission exports that carry them.
// Admin only: the api refuses these to client sessions and share links.

export type CreatorRow = {
  creator: string;
  clips: number;
  approved: number;
  rejected: number;
  pending: number;
  deleted: number;
  views: number;
  approved_views: number;
  paid: number;
  hold: number;
  engagement: number;
  first_at: string | null;
  last_at: string | null;
  review_hours: number | null;
  platforms: string[];
  campaigns: number;
  clients: number;
  best_link: string | null;
  best_views: number;
};

export type ReviewStats = {
  has_review_times: boolean;
  reviewed: number;
  approved: number;
  rejected: number;
  median_hours: number | null;
  p90_hours: number | null;
  within_day: number;
  waiting: number;
  waiting_views: number;
  oldest_waiting_at: string | null;
  waiting_by_age: { day: number; days3: number; week: number; older: number };
  weekly: { week: string; reviewed: number; approved: number; median_hours: number }[];
};

export type CreatorClip = {
  id: string;
  link: string;
  title: string | null;
  platform: string;
  status: string;
  deleted: boolean;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  paid: number;
  payout_hold: number;
  posted_at: string;
  reviewed_at: string | null;
  campaign_id: string;
  campaign_name: string;
  client_id: string;
  client_name: string;
};

export type CreatorCampaign = {
  campaign_id: string;
  campaign_name: string;
  client_id: string;
  client_name: string;
  clips: number;
  approved: number;
  views: number;
  approved_views: number;
  paid: number;
  first_at: string;
  last_at: string;
};

export type CreatorDetail = {
  summary: CreatorRow | null;
  campaigns: CreatorCampaign[];
  daily: { day: string; clips: number; approved: number; views: number }[];
  clips: CreatorClip[];
};

const n = (v: unknown) => Number(v) || 0;
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));

function row(r: CreatorRow): CreatorRow {
  return {
    ...r,
    clips: n(r.clips),
    approved: n(r.approved),
    rejected: n(r.rejected),
    pending: n(r.pending),
    deleted: n(r.deleted),
    views: n(r.views),
    approved_views: n(r.approved_views),
    paid: n(r.paid),
    hold: n(r.hold),
    engagement: n(r.engagement),
    review_hours: nn(r.review_hours),
    campaigns: n(r.campaigns),
    clients: n(r.clients),
    best_views: n(r.best_views),
    platforms: r.platforms ?? [],
  };
}

type Scope = { clientId?: string; campaignId?: string; from?: string | null };
const q = (s: Scope) => ({ client_id: s.clientId, campaign_id: s.campaignId, from: s.from ?? undefined });

export async function getCreators(s: Scope) {
  return (await read<CreatorRow[]>("api/dash-creators", q(s))).map(row);
}

export async function getReview(s: Scope) {
  const r = await read<ReviewStats>("api/dash-review", q(s));
  return {
    ...r,
    reviewed: n(r.reviewed),
    approved: n(r.approved),
    rejected: n(r.rejected),
    median_hours: nn(r.median_hours),
    p90_hours: nn(r.p90_hours),
    within_day: n(r.within_day),
    waiting: n(r.waiting),
    waiting_views: n(r.waiting_views),
    waiting_by_age: { day: n(r.waiting_by_age?.day), days3: n(r.waiting_by_age?.days3), week: n(r.waiting_by_age?.week), older: n(r.waiting_by_age?.older) },
    weekly: (r.weekly ?? []).map((w) => ({ week: w.week, reviewed: n(w.reviewed), approved: n(w.approved), median_hours: n(w.median_hours) })),
  } satisfies ReviewStats;
}

export async function getCreator(creator: string, clientId?: string) {
  const d = await read<CreatorDetail>("api/dash-creator", { creator, client_id: clientId });
  return {
    summary: d.summary ? row(d.summary) : null,
    campaigns: (d.campaigns ?? []).map((c) => ({ ...c, clips: n(c.clips), approved: n(c.approved), views: n(c.views), approved_views: n(c.approved_views), paid: n(c.paid) })),
    daily: (d.daily ?? []).map((x) => ({ day: String(x.day).slice(0, 10), clips: n(x.clips), approved: n(x.approved), views: n(x.views) })),
    clips: (d.clips ?? []).map((c) => ({ ...c, views: n(c.views), likes: n(c.likes), comments: n(c.comments), shares: n(c.shares), paid: n(c.paid), payout_hold: n(c.payout_hold) })),
  } satisfies CreatorDetail;
}
