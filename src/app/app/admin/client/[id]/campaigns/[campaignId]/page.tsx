import type { Metadata } from "next";
import { CreatorTable } from "@/components/dashboard/creator-table";
import { getCreators } from "@/lib/dashboard/creators";
import { targetOf } from "@/lib/dashboard/cpm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CampaignCard } from "@/components/dashboard/campaign-card";
import { CampaignControls } from "@/components/dashboard/campaign-controls";
import { FormatControls, NewFormat } from "@/components/dashboard/formats";
import { Empty, StatGrid, TargetNote } from "@/components/dashboard/ui";
import { VideoCard } from "@/components/dashboard/video-card";
import { listFormats, topSubmissions } from "@/lib/dashboard/client-data";
import { cpm } from "@/lib/dashboard/cpm";
import { getClient, getCurrencySymbols, getRollup } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";

export const metadata: Metadata = { title: "Campaign" };
export const instant = false;

export default async function CampaignPage({ params }: PageProps<"/app/admin/client/[id]/campaigns/[campaignId]">) {
  await connection();
  const { id, campaignId } = await params;
  const [campaigns, symbolFor, client] = await Promise.all([getRollup({ clientId: id }), getCurrencySymbols(), getClient(id)]);
  const c = campaigns.find((x) => x.campaign_id === campaignId);
  if (!c) notFound();

  const [top, formats, clippers] = await Promise.all([
    c.manual ? Promise.resolve(null) : topSubmissions(id, campaignId, 5),
    listFormats(campaignId),
    getCreators({ clientId: id, campaignId }),
  ]);
  const sym = symbolFor(id);
  const options = campaigns.map((x) => ({ id: x.campaign_id, name: x.name }));
  const sortedFormats = [...formats].sort((a, b) => a.sort_order - b.sort_order);
  const nextOrder = (sortedFormats[sortedFormats.length - 1]?.sort_order ?? -1) + 1;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href={`/app/admin/client/${id}/campaigns`} className="text-sm text-muted transition-colors hover:text-fg">
          ← All campaigns
        </Link>
        <CampaignControls clientId={id} campaign={c} campaigns={options} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <CampaignCard c={c} symbol={sym} />
        <StatGrid
          cols="grid-cols-2"
          className="content-start self-start"
          stats={[
            { label: "Views", value: compact(c.views), sub: c.goal_views > 0 ? `${pct(c.views, c.goal_views)}% of the ${compact(c.goal_views)} goal` : `${compact(c.verified_views)} approved`, accent: true },
            { label: "Clips", value: full(c.clips), sub: c.manual ? undefined : `${full(c.submissions)} submitted` },
            { label: "Spend", value: money(c.spend, sym), sub: c.budget > 0 ? `of ${money(c.budget, sym)} budget` : undefined },
            { label: "CPM", value: cpmLabel(cpm(c.spend, c.verified_views), sym), sub: <TargetNote cpm={cpm(c.spend, c.verified_views)} target={targetOf(c)} symbol={sym} /> },
            { label: "Pending review", value: compact(c.pending_views), sub: "Views waiting for approval" },
            { label: "Rejected", value: compact(c.rejected_views), sub: "Views from rejected clips" },
          ]}
        />
      </div>

      <section aria-labelledby="top-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="top-h" className="text-[1.375rem] tracking-[-0.02em]">
            Top clips by views
          </h2>
          {!c.manual && (
            <Link href={`/app/admin/client/${id}/submissions?campaign=${campaignId}&status=approved`} className="text-sm text-muted transition-colors hover:text-fg">
              All clips →
            </Link>
          )}
        </div>
        <div className="mt-6">
          {!top ? (
            <Empty>This campaign was entered by hand, so there are no individual clips.</Empty>
          ) : top.items.length === 0 ? (
            <Empty>No approved clips yet.</Empty>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {top.items.map((s) => (
                <VideoCard key={s.id} s={s} symbol={sym} canFetch={client.fetch_videos !== false} />
              ))}
            </div>
          )}
        </div>
      </section>

      {clippers.length > 0 && (
        <section aria-labelledby="clip-h" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 id="clip-h" className="text-[1.375rem] tracking-[-0.02em]">
                Clippers
              </h2>
              <p className="mt-1 text-[14px] text-muted">
                {clippers.length} creator{clippers.length === 1 ? "" : "s"} on this campaign, most approved views first.
              </p>
            </div>
            <Link href={`/app/admin/client/${id}/creators?campaign=${campaignId}`} className="font-display text-[13px] font-semibold text-accent transition-colors hover:text-fg">
              All clippers and review times
            </Link>
          </div>
          <CreatorTable rows={clippers} symbol={sym} query={`?client=${id}&campaign=${campaignId}`} limit={10} />
        </section>
      )}

      <section aria-labelledby="fmt-h">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="fmt-h" className="text-[1.375rem] tracking-[-0.02em]">
            Content formats
          </h2>
          <NewFormat campaignId={campaignId} nextOrder={nextOrder} />
        </div>
        <p className="mt-2 max-w-xl text-sm text-muted">The clip styles this campaign asks for. The client sees them on their dashboard.</p>
        <div className="mt-6">
          {sortedFormats.length === 0 ? (
            <Empty>No formats yet.</Empty>
          ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {sortedFormats.map((f) => (
                <li key={f.id} className="flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
                  <div className="aspect-[16/9] overflow-hidden border-b border-white/[0.05] bg-bg">
                    {f.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-[12px] font-semibold text-muted">No image</div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <h3 className="font-display font-semibold tracking-tight">{f.title}</h3>
                    {f.description && <p className="text-sm whitespace-pre-line text-muted">{f.description}</p>}
                    {f.example_url && (
                      <a href={f.example_url} target="_blank" rel="noopener noreferrer" className="truncate text-sm text-accent hover:underline">
                        Example clip ↗
                      </a>
                    )}
                    <div className="mt-auto pt-2">
                      <FormatControls campaignId={campaignId} format={f} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
