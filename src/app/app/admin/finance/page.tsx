import type { Metadata } from "next";
import { connection } from "next/server";
import { FinanceControls, NewFinance } from "@/components/dashboard/master-forms";
import { Empty, PageTitle, StatGrid } from "@/components/dashboard/ui";
import { listFinances } from "@/lib/dashboard/admin-data";
import { listClients } from "@/lib/dashboard/data";
import { money, pct } from "@/lib/dashboard/format";
import { Odometer } from "@/components/ui/odometer";

export const metadata: Metadata = { title: "Finance" };
export const instant = false;

const month = (p: string) => new Date(`${p}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function FinancePage() {
  await connection();
  const [rows, clients] = await Promise.all([listFinances(), listClients()]);
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const opts = clients.map((c) => ({ id: c.id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name));
  const num = (v: unknown) => Number(v) || 0;

  const revenue = rows.reduce((s, r) => s + num(r.revenue), 0);
  const cost = rows.reduce((s, r) => s + num(r.cost), 0);
  const months = [...new Set(rows.map((r) => r.period))].sort().reverse();

  return (
    <div className="space-y-12">
      <PageTitle title="Finance" muted="Revenue and cost per client, month by month." aside={<NewFinance clients={opts} />} />
      <StatGrid
        stats={[
          { label: "Revenue", value: money(revenue), accent: true },
          { label: "Cost", value: money(cost) },
          { label: "Profit", value: money(revenue - cost) },
          { label: "Margin", value: revenue > 0 ? `${pct(revenue - cost, revenue)}%` : "n/a" },
        ]}
      />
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
