import type { Metadata } from "next";
import { connection } from "next/server";
import { ClientTable, type ClientRow } from "@/components/dashboard/client-table";
import { AddClient } from "@/components/dashboard/master-forms";
import { Greeting } from "@/components/dashboard/nav";
import { PageTitle, StatGrid } from "@/components/dashboard/ui";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { cpm, getCurrencySymbols, getRollup, listClients, parseRange, rangeStart, sumRollups } from "@/lib/dashboard/data";
import { compact, cpmLabel, full, money } from "@/lib/dashboard/format";
import { getAccess, requireAdmin } from "@/lib/dashboard/session";

export const metadata: Metadata = { title: "Clients" };
export const instant = false;

const RANGE_NOTE: Record<string, string> = { today: "today", "7d": "in the last 7 days", "30d": "in the last 30 days", all: "all time" };

export default async function ClientsPage({ searchParams }: PageProps<"/app/admin">) {
  await connection(); // live numbers: always rendered at request time
  const range = parseRange((await searchParams).range, "30d");
  const from = rangeStart(range);
  const [{ admin }, access, clients, inRange, allTime, symbolFor] = await Promise.all([
    requireAdmin(),
    getAccess(),
    listClients(),
    getRollup({ from }),
    getRollup(),
    getCurrencySymbols(),
  ]);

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
      verified: t.verified,
      clips: t.clips,
      spend: t.spend,
      cpm: cpm(t.spend, t.verified),
      lastActivity: last,
      symbol: symbolFor(c.id),
    };
  });
  rows.sort((a, b) => b.verified - a.verified || a.name.localeCompare(b.name));

  // Company totals mix currencies only by symbol; spend is summed as recorded.
  const total = sumRollups(inRange);
  const sym = symbolFor();
  const firstName = admin.name.split(" ")[0] || admin.name;

  return (
    <div className="space-y-14">
      <PageTitle
        eyebrow={access.master ? "All clients" : "Your clients"}
        title={<Greeting name={firstName} />}
        muted={`${clients.length} client${clients.length === 1 ? "" : "s"}, ${RANGE_NOTE[range]}.`}
        aside={<RangeSwitch value={range} basePath="/app/admin" />}
      />

      <section aria-label="Totals">
        <StatGrid
          stats={[
            {
              label: "Verified views",
              value: compact(total.verified),
              sub: total.pending > 0 ? `${compact(total.pending)} more waiting for review` : `${full(total.verified)} exactly`,
              accent: true,
            },
            { label: "Clips", value: full(total.clips), sub: `${full(total.submissions)} submitted` },
            { label: "Spend", value: money(total.spend, sym), sub: "Paid to clippers, incl. fees" },
            { label: "CPM", value: cpmLabel(cpm(total.spend, total.verified), sym), sub: "Per 1,000 verified views" },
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
