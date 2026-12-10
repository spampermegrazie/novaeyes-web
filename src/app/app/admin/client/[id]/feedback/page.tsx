import type { Metadata } from "next";
import { connection } from "next/server";
import { Empty, StatGrid } from "@/components/dashboard/ui";
import { listFeedback } from "@/lib/dashboard/client-data";

export const metadata: Metadata = { title: "Feedback" };
export const instant = false;

export default async function FeedbackPage({ params }: PageProps<"/app/admin/client/[id]/feedback">) {
  await connection();
  const { id } = await params;
  const rows = await listFeedback(id);
  const avg = rows.length ? rows.reduce((s, r) => s + r.score, 0) / rows.length : null;
  const referrals = rows.filter((r) => r.referral_interest).length;

  return (
    <div className="space-y-10">
      <StatGrid
        stats={[
          { label: "Average score", value: avg === null ? "n/a" : avg.toFixed(1), sub: "Out of 10", accent: true },
          { label: "Responses", value: String(rows.length) },
          { label: "Want to refer", value: String(referrals), sub: "Asked about the referral bonus" },
          { label: "Latest", value: rows[0] ? `${rows[0].score}/10` : "n/a", sub: rows[0] ? new Date(rows[0].created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : undefined },
        ]}
      />
      {rows.length === 0 ? (
        <Empty>No feedback from this client yet.</Empty>
      ) : (
        <ul className="divide-y divide-white/[0.05] overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
          {rows.map((r) => (
            <li key={r.id} className="flex gap-5 px-5 py-4">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display font-bold tabular-nums ${
                  r.score >= 8 ? "bg-accent/15" : r.score >= 6 ? "bg-white/[0.07]" : "bg-red-500/10 text-red-300"
                }`}
              >
                {r.score}
              </span>
              <span className="min-w-0">
                <span className="block text-sm">{r.comment || <span className="text-muted">No comment</span>}</span>
                <span className="mt-1 block text-xs text-muted">
                  {r.submitted_by_name || r.submitted_by_email || "Client"} · {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  {r.referral_interest ? " · interested in referring" : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
