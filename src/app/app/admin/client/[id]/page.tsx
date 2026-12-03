import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CampaignCard } from "@/components/dashboard/campaign-card";
import { Empty, Label, PageTitle, Pill, StatGrid } from "@/components/dashboard/ui";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { ViewsChart } from "@/components/dashboard/views-chart";
import { BackendError } from "@/lib/dashboard/backend";
import { cpm, getClient, getCurrencySymbols, getDaily, getRollup, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money } from "@/lib/dashboard/format";
import { requestTime } from "@/lib/dashboard/range";

export const metadata: Metadata = { title: "Client" };
export const instant = false;

const RANGE_NOTE: Record<string, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };

async function loadClient(id: string) {
  try {
    return await getClient(id);
  } catch (e) {
    if (e instanceof BackendError && (e.status === 404 || e.status === 403 || e.status === 400)) notFound();
    throw e;
  }
}

export default async function ClientPage({ params, searchParams }: PageProps<"/app/admin/client/[id]">) {
  await connection(); // live numbers: always rendered at request time
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const range = parseRange(sp.range, "7d");
  const from = rangeStart(range);
  const now = requestTime();

  const client = await loadClient(id);
  if (!client) notFound();
  const [inRange, allTime, daily, symbolFor] = await Promise.all([getRollup({ clientId: id, from }), getRollup({ clientId: id }), getDaily(id, from), getCurrencySymbols()]);

  const t = sumRollups(inRange);
  const sym = symbolFor(id);
  const campaigns = [...allTime].sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.verified_views - a.verified_views);
  const live = campaigns.filter((c) => c.is_active).length;

  return (
    <div className="space-y-14">
      <div>
        <Link href={`/app/admin?range=${range}`} className="font-display text-sm font-semibold text-muted transition-colors hover:text-fg">
          ← All clients
        </Link>
        <div className="mt-6">
          <PageTitle
            eyebrow={RANGE_NOTE[range]}
            title={`${client.name}.`}
            muted={client.email ?? undefined}
            aside={<RangeSwitch value={range} basePath={`/app/admin/client/${id}`} />}
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Pill on={client.is_active}>{client.is_active ? "Account active" : "Account paused"}</Pill>
          <Pill on={live > 0}>
            {live} live campaign{live === 1 ? "" : "s"}
          </Pill>
          {client.fetch_videos === false && <Pill>Video downloads off</Pill>}
        </div>
      </div>

      <section aria-label="Totals" className="space-y-4">
        <StatGrid
          stats={[
            { label: "Verified views", value: compact(t.verified), sub: t.verified >= 1000 ? `${full(t.verified)} exactly` : undefined, accent: true },
            { label: "Clips", value: full(t.clips), sub: `${full(t.submissions)} submitted` },
            { label: "Spend", value: money(t.spend, sym) },
            { label: "CPM", value: cpmLabel(cpm(t.spend, t.verified), sym), sub: "Per 1,000 verified views" },
          ]}
        />
        {(t.pending > 0 || t.rejected > 0) && (
          <p className="text-xs leading-relaxed text-muted">
            Not counted above: {compact(t.pending)} views waiting for review and {compact(t.rejected)} views from rejected clips.
          </p>
        )}
      </section>

      <section aria-label="Views over time">
        <ViewsChart rows={daily} range={range} now={now} />
      </section>

      <section aria-labelledby="campaigns-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="campaigns-h" className="text-2xl tracking-tight">
            Campaigns <span className="text-muted">all time</span>
          </h2>
          <Label>
            {campaigns.length} total · {live} live
          </Label>
        </div>
        <div className="mt-6">
          {campaigns.length === 0 ? (
            <Empty>No campaigns yet for this client.</Empty>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {campaigns.map((c) => (
                <CampaignCard key={c.campaign_id} c={c} symbol={sym} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
