import type { Metadata } from "next";
import { targetOf } from "@/lib/dashboard/cpm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CampaignCard } from "@/components/dashboard/campaign-card";
import { TILE } from "@/components/dashboard/styles";
import { Empty, StatGrid, TargetNote } from "@/components/dashboard/ui";
import { VideoCard } from "@/components/dashboard/video-card";
import { listFormats, topSubmissions } from "@/lib/dashboard/client-data";
import { cpm } from "@/lib/dashboard/cpm";
import { getCurrencySymbols, getRollup } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Campaign" };
export const instant = false;

export default async function PortalCampaign({ params }: PageProps<"/app/client/campaigns/[campaignId]">) {
  await connection();
  const [{ session }, { campaignId }] = await Promise.all([requireClient(), params]);
  const id = session.id;
  const [campaigns, symbolFor] = await Promise.all([getRollup({ clientId: id }), getCurrencySymbols()]);
  const c = campaigns.find((x) => x.campaign_id === campaignId);
  if (!c) notFound();

  const [top, formats] = await Promise.all([c.manual ? Promise.resolve(null) : topSubmissions(id, campaignId, 5), listFormats(campaignId).catch(() => [])]);
  const sym = symbolFor(id);
  const sortedFormats = [...formats].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="space-y-12">
      <div>
        <Link href="/app/client/campaigns" className="inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-muted transition-colors hover:text-fg">
          <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3.5 5.5 8l4.5 4.5" />
          </svg>
          Campaigns
        </Link>
        <h1 className="mt-3 text-[2rem] leading-tight tracking-[-0.03em] sm:text-[2.5rem]">{c.name}</h1>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <CampaignCard c={c} symbol={sym} />
        <StatGrid
          cols="grid-cols-2"
          className="content-start self-start"
          stats={[
            { label: "Views", value: compact(c.views), sub: c.goal_views > 0 ? `${pct(c.views, c.goal_views)}% of the ${compact(c.goal_views)} goal` : `${compact(c.verified_views)} approved`, accent: true },
            { label: "Clips", value: full(c.clips), sub: c.manual ? undefined : `Approved, of ${full(c.submissions)} submitted` },
            { label: "Spend", value: money(c.spend, sym), sub: c.budget > 0 ? `of ${money(c.budget, sym)} budget` : undefined },
            { label: "CPM", value: cpmLabel(cpm(c.spend, c.verified_views), sym), sub: <TargetNote cpm={cpm(c.spend, c.verified_views)} target={targetOf(c)} symbol={sym} /> },
          ]}
        />
      </div>

      <section aria-labelledby="top-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="top-h" className="text-[1.375rem] tracking-[-0.02em]">
            Top clips
          </h2>
          {!c.manual && (
            <Link href={`/app/client/clips?campaign=${campaignId}&status=approved`} className="font-display text-[13px] font-semibold text-accent transition-colors hover:text-[#7fb2ff]">
              All clips
            </Link>
          )}
        </div>
        <div className="mt-6">
          {!top ? (
            <Empty>This campaign&rsquo;s numbers were added by hand, so there are no individual clips to show.</Empty>
          ) : top.items.length === 0 ? (
            <Empty>No approved clips yet.</Empty>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {top.items.map((s) => (
                <VideoCard key={s.id} s={s} symbol={sym} portal />
              ))}
            </div>
          )}
        </div>
      </section>

      {sortedFormats.length > 0 && (
        <section aria-labelledby="fmt-h">
          <h2 id="fmt-h" className="text-[1.375rem] tracking-[-0.02em]">
            What the clippers make
          </h2>
          <p className="mt-2 max-w-xl text-[15px] text-muted">The clip styles this campaign runs on.</p>
          <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {sortedFormats.map((f) => (
              <li key={f.id} className={`${TILE} flex min-w-0 flex-col overflow-hidden`}>
                {f.image_url && (
                  <div className="m-2 mb-0 aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-white/[0.04]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                  <h3 className="font-display text-[17px] font-semibold tracking-[-0.015em]">{f.title}</h3>
                  {f.description && <p className="text-[14px] leading-relaxed whitespace-pre-line text-muted">{f.description}</p>}
                  {f.example_url && (
                    <a href={f.example_url} target="_blank" rel="noopener noreferrer" className="mt-auto font-display text-[13px] font-semibold text-accent hover:text-[#7fb2ff]">
                      See an example
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
