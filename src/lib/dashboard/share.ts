import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { read } from "./session";
import { normalizeRollup, type CampaignRollup, type DailyRow } from "./data";
import type { Submission } from "./client-data";
import type { Analytics } from "./client-data";
import type { ShareSection, ShareSettings } from "./share-sections";

// Read-only share links to one client's dashboard. The link's token rides in the path; the proxy hands
// it to the page as a header, and every read on the shared page goes out with it (see session.ts).

export type ShareLink = {
  id: string;
  client_id: string;
  token: string;
  label: string | null;
  show_money: boolean;
  settings: ShareSettings | null;
  created_by: string | null;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
  last_viewed_at: string | null;
  view_count: number;
};

export type ShareInfo = { client: { id: string; name: string }; label: string | null; expires_at: string; show_money: boolean };

/** What the open share link shows. A missing, expired or turned-off link goes to the expired page. */
export async function getShareInfo() {
  if (!(await headers()).get("x-ne-share")) redirect("/app/share");
  return read<ShareInfo>("api/share-info");
}

/** Everything the shared page draws, already cut by the api to what the link allows. */
export type ShareData = {
  info: {
    client: { id: string; name: string };
    title: string | null;
    note: string | null;
    expires_at: string;
    sections: ShareSection[];
    range: "today" | "7d" | "30d" | "all";
    allow_range: boolean;
    campaigns: number;
  };
  totals: {
    views: number;
    verified: number;
    pending: number;
    rejected: number;
    clips: number;
    submissions: number;
    hand_entered: number;
    live_campaigns: number;
    campaigns: number;
    spend?: number;
    budget?: number;
    budget_spend?: number;
    target?: number | null;
  };
  campaigns: CampaignRollup[];
  daily: DailyRow[];
  week: DailyRow[] | null;
  trend: Analytics["daily"];
  top: Submission[];
};

export async function getShareData(range?: string) {
  if (!(await headers()).get("x-ne-share")) redirect("/app/share");
  const d = await read<ShareData>("api/share-data", { range });
  const num = (v: unknown) => Number(v) || 0;
  const day = (r: DailyRow) => ({ ...r, submissions: num(r.submissions), clips: num(r.clips), views: num(r.views), verified_views: num(r.verified_views), spend: num(r.spend) });
  return { ...d, campaigns: d.campaigns.map(normalizeRollup), daily: d.daily.map(day), week: d.week ? d.week.map(day) : null };
}

/** The client's live and expired links (turned-off ones are gone). Admins pass the client; a client gets its own. */
export const listShareLinks = (clientId: string) => read<ShareLink[]>("api/share-links", { client_id: clientId });

/** This site's origin, for building links to copy. */
export async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "nova-eyes.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
