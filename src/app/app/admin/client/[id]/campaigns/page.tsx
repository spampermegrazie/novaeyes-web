import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CampaignCard } from "@/components/dashboard/campaign-card";
import { NewCampaign } from "@/components/dashboard/campaign-controls";
import { Empty } from "@/components/dashboard/ui";
import { getCurrencySymbols, getRollup } from "@/lib/dashboard/data";

export const metadata: Metadata = { title: "Campaigns" };
export const instant = false;

export default async function CampaignsPage({ params }: PageProps<"/app/admin/client/[id]/campaigns">) {
  await connection();
  const { id } = await params;
  const [campaigns, symbolFor] = await Promise.all([getRollup({ clientId: id }), getCurrencySymbols()]);
  const sym = symbolFor(id);
  const sorted = [...campaigns].sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.created_at.localeCompare(a.created_at));
  const options = sorted.map((c) => ({ id: c.campaign_id, name: c.name }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {sorted.length} campaign{sorted.length === 1 ? "" : "s"}, {sorted.filter((c) => c.is_active).length} live. Numbers are all time.
        </p>
        <NewCampaign clientId={id} campaigns={options} />
      </div>
      {sorted.length === 0 ? (
        <Empty>No campaigns yet. Create the first one, then import its submissions export.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((c) => (
            <Link
              key={c.campaign_id}
              href={`/app/admin/client/${id}/campaigns/${c.campaign_id}`}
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
