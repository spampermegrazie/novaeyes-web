import { backend } from "@/lib/dashboard/backend";
import { getClient } from "@/lib/dashboard/data";
import { listCampaigns } from "@/lib/dashboard/client-data";
import { requireAdmin } from "@/lib/dashboard/session";

// Every submission of one client as a CSV: campaign, platform, review status, link, numbers, payout, date.

type Item = { campaign_id: string; link: string; platform: string; status: string; views: number; likes: number; comments: number; shares: number; paid: number; posted_at: string };

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(_req: Request, ctx: RouteContext<"/app/admin/client/[id]/export">) {
  const { token } = await requireAdmin();
  const { id } = await ctx.params;
  const [client, campaigns, items] = await Promise.all([getClient(id), listCampaigns(id), backend<Item[]>("api/content-items", { token, query: { client_id: id } })]);
  const names = new Map(campaigns.map((c) => [c.id, c.name]));
  const rows = [
    ["Campaign", "Platform", "Status", "Link", "Views", "Likes", "Comments", "Shares", "Paid", "Posted"],
    ...items
      .sort((a, b) => a.posted_at.localeCompare(b.posted_at))
      .map((i) => [names.get(i.campaign_id) ?? "", i.platform, i.status, i.link, i.views, i.likes, i.comments, i.shares, i.paid, i.posted_at.slice(0, 10)]),
  ];
  const csv = rows.map((r) => r.map(cell).join(",")).join("\n");
  const file = `${client.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "client"}-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(`﻿${csv}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${file}"`,
      "cache-control": "private, no-store",
    },
  });
}
