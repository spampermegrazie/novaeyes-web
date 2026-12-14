import type { Metadata } from "next";
import { connection } from "next/server";
import { NewReport, ReportControls } from "@/components/dashboard/report-controls";
import { Empty } from "@/components/dashboard/ui";
import { listReports } from "@/lib/dashboard/client-data";

export const metadata: Metadata = { title: "Reports" };
export const instant = false;

const d = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function ReportsPage({ params }: PageProps<"/app/admin/client/[id]/reports">) {
  await connection();
  const { id } = await params;
  const reports = await listReports(id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-md text-sm text-muted">Written updates the client sees in their portal, newest first.</p>
        <NewReport clientId={id} />
      </div>
      {reports.length === 0 ? (
        <Empty>No reports yet.</Empty>
      ) : (
        <ul className="space-y-4">
          {reports.map((r) => (
            <li key={r.id} className="rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[12px] font-semibold text-muted">
                    {d(r.period_start)} to {d(r.period_end)}
                  </p>
                  <h2 className="mt-2 text-lg font-semibold tracking-tight">{r.title}</h2>
                </div>
                <div className="shrink-0">
                  <ReportControls clientId={id} report={r} />
                </div>
              </div>
              {r.content && <p className="mt-4 line-clamp-4 text-sm leading-relaxed whitespace-pre-line text-muted">{r.content}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
