import type { Metadata } from "next";
import { connection } from "next/server";
import { ClientTable, type ClientRow } from "@/components/dashboard/client-table";
import { Metric } from "@/components/dashboard/overview-tiles";
import { QuietTile, RunningOutTile } from "@/components/dashboard/portfolio-tiles";
import { AddClient } from "@/components/dashboard/master-forms";
import { Greeting } from "@/components/dashboard/nav";
import { serverDayPart } from "@/lib/dashboard/day-part";
import { PageTitle, StatGrid } from "@/components/dashboard/ui";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { cpm, getCurrencySymbols, getRollup, listClients, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { goneQuiet, marginOf, monthStart, PACE_DAYS, runningOut } from "@/lib/dashboard/portfolio";
import { requestTime } from "@/lib/dashboard/range";
import { getAccess, requireAdmin } from "@/lib/dashboard/session";

export const metadata: Metadata = { title: "Clients" };
export const instant = false;

const RANGE_NOTE: Record<string, string> = { today: "today", "7d": "in the last 7 days", "30d": "in the last 30 days", all: "all time" };

export default async function ClientsPage({ searchParams }: PageProps<"/app/admin">) {
  await connection(); // live numbers: always rendered at request time
  const range = parseRange((await searchParams).range, "30d");
  const from = rangeStart(range);
  const now = requestTime();
  const [{ admin }, access, clients, inRange, allTime, symbolFor, thisMonth, recent] = await Promise.all([
    requireAdmin(),
    getAccess(),
    listClients(),
    getRollup({ from }),
    getRollup(),
    getCurrencySymbols(),
    getRollup({ from: monthStart(now) }),
    getRollup({ from: new Date(now - PACE_DAYS * 864e5).toISOString() }),
  ]);

  // Portfolio: fixed windows, whatever the range below says.
  const nameOf = new Map(clients.map((c) => [c.id, c.name]));
  const liveCampaigns = allTime.filter((c) => c.is_active);
  const liveClients = new Set(liveCampaigns.map((c) => c.client_id)).size;
  const month = sumRollups(thisMonth);
  const ending = runningOut(allTime, recent, now);
  const quiet = goneQuiet(allTime.filter((c) => nameOf.has(c.client_id) && clients.find((x) => x.id === c.client_id)?.is_active !== false), now);
  const margin = marginOf(allTime);
  const monthName = new Date(now).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });

  const rows: ClientRow[] = clients.map((c) => {
    const mine = inRange.filter((r) => r.client_id === c.id);
    const all = allTime.filter((r) => r.client_id === c.id);
    const t = sumRollups(mine);
    const last = all.map((r) => r.last_posted_at).filter(Boolean).sort().pop() ?? null;
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      active: c.is_active,
      campaigns: all.length,
      liveCampaigns: all.filter((r) => r.is_active).length,
      views: t.views,
      clips: t.clips,
      spend: t.spend,
      cpm: cpm(t.spend, t.verified),
      lastActivity: last,
      symbol: symbolFor(c.id),
    };
  });
  rows.sort((a, b) => b.views - a.views || a.name.localeCompare(b.name));

  // Company totals mix currencies only by symbol; spend is summed as recorded.
  const total = sumRollups(inRange);
  const sym = symbolFor();
  const firstName = admin.name.split(" ")[0] || admin.name;
  const part = await serverDayPart(now);

  return (
    <div className="space-y-8">
      <PageTitle title={<Greeting name={firstName} initial={part} />} muted={`${clients.length} client${clients.length === 1 ? "" : "s"}, ${liveCampaigns.length} live campaign${liveCampaigns.length === 1 ? "" : "s"}.`} />

      <section aria-label="Portfolio" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Paid to clippers" value={money(month.spend, sym)} sub={`In ${monthName}, all clients`} />
        <Metric label="Live campaigns" value={full(liveCampaigns.length)} sub={`Across ${liveClients} client${liveClients === 1 ? "" : "s"}`} />
        {access.master ? (
          <Metric
            label="Margin"
            value={margin.counted > 0 ? money(margin.margin, sym) : "n/a"}
            href="/app/admin/finance"
            sub={
              margin.counted === 0
                ? "Add what clients paid in Finance"
                : `${pct(margin.margin, margin.paid)}% of ${money(margin.paid, sym)} paid in${margin.missing > 0 ? `, ${margin.missing} campaign${margin.missing === 1 ? "" : "s"} missing` : ""}`
            }
          />
        ) : (
          <Metric label="CPM" value={cpmLabel(cpm(month.spend, month.verified), sym)} sub={`In ${monthName}, per 1,000 approved views`} />
        )}
        <Metric label="Views" value={compact(month.views)} sub={`In ${monthName}, ${compact(month.verified)} approved`} />
        <RunningOutTile className="col-span-2" rows={ending} nameOf={nameOf} symbolFor={(id) => symbolFor(id)} />
        <QuietTile className="col-span-2" rows={quiet} nameOf={nameOf} />
      </section>

      <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
        <div>
          <h2 className="text-[1.375rem] tracking-[-0.02em]">Performance</h2>
          <p className="mt-1 text-[15px] text-muted">All clients, {RANGE_NOTE[range]}.</p>
        </div>
        <RangeSwitch value={range} basePath="/app/admin" />
      </div>

      <section aria-label="Totals">
        <StatGrid
          stats={[
            {
              label: "Views",
              value: compact(total.views),
              sub: `${compact(total.verified)} approved`,
              accent: true,
            },
            { label: "Clips", value: full(total.clips), sub: `${full(total.submissions)} submitted` },
            { label: "Spend", value: money(total.spend, sym), sub: "Paid to clippers, with fees" },
            { label: "CPM", value: cpmLabel(cpm(total.spend, total.verified), sym), sub: "Per 1,000 approved views" },
          ]}
        />
      </section>

      <section aria-labelledby="clients-h">
        <h2 id="clients-h" className="sr-only">
          Clients
        </h2>
        <ClientTable rows={rows} range={range} action={access.master ? <AddClient /> : undefined} />
      </section>
    </div>
  );
}
