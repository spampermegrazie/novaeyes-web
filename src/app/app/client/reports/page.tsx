import type { Metadata } from "next";
import { connection } from "next/server";
import { TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle } from "@/components/dashboard/ui";
import { listReports } from "@/lib/dashboard/client-data";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Reports" };
export const instant = false;

const d = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function PortalReports() {
  await connection();
  const { session } = await requireClient();
  const reports = (await listReports(session.id)).sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="space-y-8">
      <PageTitle title="Reports" muted="Written updates from your account manager, newest first." />
      {reports.length === 0 ? (
        <Empty>Your first report shows up here.</Empty>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => (
            <li key={r.id}>
              <article className={`${TILE} p-6 sm:p-8`}>
                <p className="text-[13px] text-muted">
                  {d(r.period_start)} to {d(r.period_end)}
                </p>
                <h2 className="mt-2 text-[1.375rem] tracking-[-0.02em]">{r.title}</h2>
                {r.content && <p className="mt-4 max-w-3xl text-[15px] leading-relaxed whitespace-pre-line text-fg/80">{r.content}</p>}
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
