import type { Metadata } from "next";
import { connection } from "next/server";
import { ClientPaidInput } from "@/components/dashboard/client-paid";
import { FinanceControls, NewFinance } from "@/components/dashboard/master-forms";
import { TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle, StatGrid } from "@/components/dashboard/ui";
import { listFinances } from "@/lib/dashboard/admin-data";
import { getCurrencySymbols, getRollup, listClients } from "@/lib/dashboard/data";
import { marginOf } from "@/lib/dashboard/portfolio";
import { money, pct } from "@/lib/dashboard/format";
import { Odometer } from "@/components/ui/odometer";

export const metadata: Metadata = { title: "Finance" };
export const instant = false;

const month = (p: string) => new Date(`${p}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function FinancePage() {
  await connection();
  const [rows, clients, campaigns, symbolFor] = await Promise.all([listFinances(), listClients(), getRollup(), getCurrencySymbols()]);
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const opts = clients.map((c) => ({ id: c.id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name));
  const num = (v: unknown) => Number(v) || 0;

  const revenue = rows.reduce((s, r) => s + num(r.revenue), 0);
  const cost = rows.reduce((s, r) => s + num(r.cost), 0);
  const months = [...new Set(rows.map((r) => r.period))].sort().reverse();

  // Margin by campaign: what the client paid for it, minus what clippers were paid on it. Live first.
  const byCampaign = [...campaigns].sort((a, b) => Number(b.is_active) - Number(a.is_active) || (names.get(a.client_id) ?? "").localeCompare(names.get(b.client_id) ?? "") || a.name.localeCompare(b.name));
  const mg = marginOf(campaigns);
  const sym = symbolFor();

  return (
    <div className="space-y-12">
      <PageTitle title="Finance" muted="Margin per campaign, and revenue and cost per client, month by month." aside={<NewFinance clients={opts} />} />
      <section aria-labelledby="margin-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 id="margin-h" className="text-[1.25rem] tracking-[-0.02em]">
              Margin by campaign
            </h2>
            <p className="mt-1 max-w-2xl text-[14px] text-muted">What each client paid for a campaign, minus what clippers were paid on it. Type the amount in; it saves on its own. Other costs stay in the months below.</p>
          </div>
          {mg.counted > 0 && (
            <p className="text-[14px] text-muted tabular-nums">
              <Odometer value={money(mg.paid, sym)} /> in, <Odometer value={money(mg.spend, sym)} /> to clippers,{" "}
              <Odometer value={money(mg.margin, sym)} className="font-display font-semibold text-fg" /> margin ({pct(mg.margin, mg.paid)}%)
            </p>
          )}
        </div>
        <ul className={`${TILE} mt-4 divide-y divide-white/[0.05] overflow-hidden`}>
          <li aria-hidden className="hidden grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))] gap-3 px-5 pt-4 pb-1 font-display text-[12px] font-semibold text-muted sm:grid">
            <span>Campaign</span>
            <span className="text-right">Client paid</span>
            <span className="text-right">To clippers</span>
            <span className="text-right">Margin</span>
            <span className="text-right">Budget left</span>
          </li>
          {byCampaign.map((c) => {
            const cs = symbolFor(c.client_id);
            const paid = c.client_paid ?? null;
            const margin = paid === null ? null : paid - c.spend;
            const left = c.budget > 0 ? c.budget - c.spend : null;
            return (
              <li key={c.campaign_id} className="grid grid-cols-2 items-center gap-3 px-5 py-4 text-sm sm:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
                <span className="col-span-2 min-w-0 sm:col-span-1">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.is_active ? "bg-accent" : "bg-muted/60"}`} />
                    <span className="truncate font-display font-semibold">{c.name}</span>
                  </span>
                  <span className="block truncate pl-3.5 text-xs text-muted">{names.get(c.client_id) ?? "Deleted client"}</span>
                </span>
                <span className="sm:text-right">
                  <span className="block text-xs text-muted sm:hidden">Client paid</span>
                  <ClientPaidInput campaignId={c.campaign_id} value={paid} symbol={cs} label={`What ${names.get(c.client_id) ?? "the client"} paid for ${c.name}`} />
                </span>
                <span className="text-muted tabular-nums sm:text-right">
                  <span className="block text-xs sm:hidden">To clippers</span>
                  <Odometer value={money(c.spend, cs)} />
                </span>
                <span className={`font-display font-semibold tabular-nums sm:text-right ${margin !== null && margin < 0 ? "text-red-300" : ""}`}>
                  <span className="block text-xs font-normal text-muted sm:hidden">Margin</span>
                  {margin === null ? (
                    <span className="font-sans font-normal text-muted">n/a</span>
                  ) : (
                    <>
                      <Odometer value={money(margin, cs)} />
                      {paid !== null && paid > 0 && <span className="ml-1.5 text-xs font-normal text-muted">{pct(margin, paid)}%</span>}
                    </>
                  )}
                </span>
                <span className={`tabular-nums sm:text-right ${left !== null && left < 0 ? "text-amber-300" : "text-muted"}`}>
                  <span className="block text-xs text-muted sm:hidden">Budget left</span>
                  {left === null ? "No budget" : left < 0 ? <>over by <Odometer value={money(-left, cs)} /></> : <Odometer value={money(left, cs)} />}
                </span>
              </li>
            );
          })}
          {byCampaign.length === 0 && <li className="px-6 py-12 text-center text-[15px] text-muted">No campaigns yet.</li>}
        </ul>
      </section>

      <div className="space-y-6">
        <div>
          <h2 className="text-[1.25rem] tracking-[-0.02em]">Month by month</h2>
          <p className="mt-1 text-[14px] text-muted">Revenue and cost you enter per client and month: fees, setup, extra costs.</p>
        </div>
        <StatGrid
          stats={[
            { label: "Revenue", value: money(revenue), accent: true },
            { label: "Cost", value: money(cost) },
            { label: "Profit", value: money(revenue - cost) },
            { label: "Profit margin", value: revenue > 0 ? `${pct(revenue - cost, revenue)}%` : "n/a" },
          ]}
        />
      </div>
      {rows.length === 0 ? (
        <Empty>No months entered yet.</Empty>
      ) : (
        months.map((m) => {
          const list = rows.filter((r) => r.period === m);
          const rev = list.reduce((s, r) => s + num(r.revenue), 0);
          const cst = list.reduce((s, r) => s + num(r.cost), 0);
          return (
            <section key={m} aria-label={month(m)}>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-[1.25rem] tracking-[-0.02em]">{month(m)}</h2>
                <p className="text-[14px] text-muted tabular-nums">
                  <Odometer value={money(rev)} /> in, <Odometer value={money(cst)} /> out, <Odometer value={money(rev - cst)} className="font-display font-semibold text-fg" /> profit
                  {rev > 0 && <span> ({pct(rev - cst, rev)}%)</span>}
                </p>
              </div>
              <ul className="mt-4 divide-y divide-white/[0.05] overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
                {list.map((r) => {
                  const profit = num(r.revenue) - num(r.cost);
                  return (
                    <li key={r.id} className="grid grid-cols-1 items-center gap-3 px-5 py-4 text-sm sm:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))_auto]">
                      <span className="min-w-0">
                        <span className="block truncate font-display font-semibold">{names.get(r.client_id) ?? "Deleted client"}</span>
                        {r.notes && <span className="block truncate text-xs text-muted">{r.notes}</span>}
                      </span>
                      <span className="tabular-nums sm:text-right">
                        <span className="text-xs text-muted sm:hidden">Revenue </span>
                        <Odometer value={money(num(r.revenue))} />
                      </span>
                      <span className="text-muted tabular-nums sm:text-right">
                        <span className="text-xs sm:hidden">Cost </span>
                        <Odometer value={money(num(r.cost))} />
                      </span>
                      <span className={`font-display font-semibold tabular-nums sm:text-right ${profit < 0 ? "text-red-300" : ""}`}>
                        <span className="text-xs font-normal text-muted sm:hidden">Profit </span>
                        <Odometer value={money(profit)} />
                        {num(r.revenue) > 0 && <span className="ml-1.5 text-xs font-normal text-muted">{pct(profit, num(r.revenue))}%</span>}
                      </span>
                      <FinanceControls clients={opts} row={{ id: r.id, client_id: r.client_id, period: r.period, revenue: num(r.revenue), cost: num(r.cost), notes: r.notes }} />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
