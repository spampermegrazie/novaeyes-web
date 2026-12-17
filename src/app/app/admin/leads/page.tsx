import type { Metadata } from "next";
import { connection } from "next/server";
import { LeadStage } from "@/components/dashboard/lead-stage";
import { BTN, TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle, StatGrid } from "@/components/dashboard/ui";
import { listLeads } from "@/lib/dashboard/admin-data";
import { askedFor, bookingAnswers, countSince, estimateShown, nicheLabel, sourceOf } from "@/lib/dashboard/leads";

export const metadata: Metadata = { title: "Leads" };
export const instant = false;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

export default async function LeadsPage() {
  await connection();
  const leads = await listLeads();
  const within = (days: number) => countSince(leads, days);

  return (
    <div className="space-y-12">
      <PageTitle
        title="Leads"
        muted="Everyone who unlocked an estimate, sent a question or booked a call on the website, newest first."
        aside={
          leads.length > 0 ? (
            <a href="/app/admin/leads/export" download className={BTN}>
              Export CSV
            </a>
          ) : undefined
        }
      />
      <StatGrid
        stats={[
          { label: "All leads", value: String(leads.length) },
          { label: "Last 7 days", value: String(within(7)) },
          { label: "Calls booked", value: String(leads.filter((l) => l.booked_for).length) },
          { label: "Questions", value: String(leads.filter((l) => l.inquiry?.message).length) },
        ]}
      />
      {leads.length === 0 ? (
        <Empty>No leads yet. They show up here the moment someone unlocks an estimate, sends a question or books a call on the website.</Empty>
      ) : (
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          <li aria-hidden className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_9rem] gap-4 px-5 pt-4 pb-1 font-display text-[12px] font-semibold text-muted lg:grid">
            <span>Lead</span>
            <span>What they asked for</span>
            <span>Came from</span>
            <span>When</span>
            <span>Stage</span>
          </li>
          {leads.map((l) => (
            <li key={l.id} className="grid grid-cols-1 gap-3 px-5 py-4 text-sm lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_9rem] lg:items-center lg:gap-4">
              <span className="min-w-0">
                <span className="block truncate font-display font-semibold">{l.company}</span>
                {l.name && l.name !== l.company && <span className="block truncate text-fg/80">{l.name}</span>}
                <a href={`mailto:${l.email}`} className="block truncate text-muted hover:text-fg">
                  {l.email}
                </a>
                {l.newsletter_consent && <span className="mt-1 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[11px] text-accent">Newsletter</span>}
              </span>
              <span className="min-w-0">
                {l.booked_for && (
                  <span className="block">
                    <span className="text-accent">Call</span> {when(l.booked_for)}
                    {bookingAnswers(l) && (
                      <span className="block truncate text-muted" title={bookingAnswers(l)}>
                        {bookingAnswers(l)}
                      </span>
                    )}
                  </span>
                )}
                {l.inquiry?.message && (
                  <span className={`block ${l.booked_for ? "mt-1" : ""}`}>
                    <span className="text-accent">Question</span>
                    {l.inquiry.budget && <span className="text-muted">, {l.inquiry.budget}</span>}
                    <span className="line-clamp-2 text-muted" title={l.inquiry.message}>
                      {l.inquiry.message}
                    </span>
                  </span>
                )}
                {l.estimate_input && (
                  <span className={`block ${l.booked_for ? "mt-1" : ""}`}>
                    {askedFor(l)}
                    {nicheLabel(l) && <span className="text-muted">, {nicheLabel(l)}</span>}
                    <span className="block text-muted">Shown {estimateShown(l)}</span>
                  </span>
                )}
              </span>
              <span className="min-w-0 truncate text-muted" title={sourceOf(l)}>
                {sourceOf(l)}
              </span>
              <span className="text-muted tabular-nums">{when(l.created_at)}</span>
              <span>
                <LeadStage id={l.id} stage={l.stage} label={`Stage for ${l.company}`} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
