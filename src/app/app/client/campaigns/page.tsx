import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CampaignCard } from "@/components/dashboard/campaign-card";
import { Empty, PageTitle } from "@/components/dashboard/ui";
import { getCurrencySymbols, getRollup } from "@/lib/dashboard/data";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Campaigns" };
export const instant = false;

export default async function PortalCampaigns() {
  await connection();
  const { session } = await requireClient();
  const [campaigns, symbolFor] = await Promise.all([getRollup({ clientId: session.id }), getCurrencySymbols()]);
  const sym = symbolFor(session.id);
  const sorted = [...campaigns].sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.created_at.localeCompare(a.created_at));
  const live = sorted.filter((c) => c.is_active).length;

  return (
    <div className="space-y-8">
      <PageTitle title="Campaigns" muted={`${sorted.length} campaign${sorted.length === 1 ? "" : "s"}, ${live} live. Numbers are all time.`} />
      {sorted.length === 0 ? (
        <Empty>Your first campaign shows up here as soon as it starts.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((c) => (
            <Link
              key={c.campaign_id}
              href={`/app/client/campaigns/${c.campaign_id}`}
              aria-label={`Open ${c.name}`}
              className="block min-w-0 rounded-[1.75rem] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <CampaignCard c={c} symbol={sym} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
