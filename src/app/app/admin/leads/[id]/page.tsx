import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { LeadNotes } from "@/components/dashboard/lead-notes";
import { LeadStage } from "@/components/dashboard/lead-stage";
import { BackLink, PageTitle, Tile } from "@/components/dashboard/ui";
import { listLeads } from "@/lib/dashboard/admin-data";
import { nextStep } from "@/lib/dashboard/crm";
import { askedFor, estimateShown, nicheLabel, sourceOf, stageLabel } from "@/lib/dashboard/leads";

export const metadata: Metadata = { title: "Lead" };
export const instant = false;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

const ANSWER_LABELS: Record<string, string> = { link: "Website or social", brief: "What they want clipped", budget: "Budget", notes: "Notes" };

export default async function LeadPage({ params }: PageProps<"/app/admin/leads/[id]">) {
  await connection();
  const { id } = await params;
  const leads = await listLeads();
  const l = leads.find((x) => x.id === id);
  if (!l) notFound();
  const others = leads.filter((x) => x.email === l.email && x.id !== l.id);
  const answers = Object.entries(l.booking?.answers ?? {});
  const a = l.attribution ?? {};

  return (
    <div className="space-y-8">
      <BackLink href="/app/admin/leads">All leads</BackLink>
      <PageTitle
        title={l.company}
        muted={
          <>
            {l.name && <span className="text-fg/85">{l.name}, </span>}
            <a href={`mailto:${l.email}`} className="underline decoration-white/20 underline-offset-4 hover:text-fg">
              {l.email}
            </a>
          </>
        }
        aside={<LeadStage id={l.id} stage={l.stage} label={`Stage for ${l.company}`} />}
      />

      <div className="rounded-[1.75rem] bg-accent/[0.08] px-6 py-5 ring-1 ring-inset ring-accent/20">
        <p className="font-display text-[13px] font-semibold text-accent">Next step</p>
        <p className="mt-1.5 text-[15px] leading-relaxed">{nextStep(l)}</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {l.booked_for && (
          <Tile title="Call">
            <Facts
              rows={[
                ["When", when(l.booked_for)],
                ["Their time zone", l.booking?.time_zone],
                ["Meeting", l.booking?.location?.startsWith("http") ? <a href={l.booking.location} className="text-accent hover:text-fg">{l.booking.location}</a> : l.booking?.location],
                ...answers.map(([k, v]) => [ANSWER_LABELS[k] ?? k, v === true ? "Yes" : String(v)] as [string, ReactNode]),
                ["Their estimate", l.booking?.estimate],
              ]}
            />
          </Tile>
        )}
        {l.inquiry?.message && (
          <Tile title="Their question">
            <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-line">{l.inquiry.message}</p>
            <Facts
              rows={[
                ["Website or social", l.inquiry.link],
                ["Budget", l.inquiry.budget],
                ["Sent from", l.inquiry.page],
              ]}
            />
          </Tile>
        )}
        {l.estimate_input && (
          <Tile title="Their estimate">
            <Facts
              rows={[
                ["Asked for", askedFor(l)],
                ["Niche", nicheLabel(l)],
                ["Shown", estimateShown(l)],
              ]}
            />
          </Tile>
        )}
        <Tile title="Where they came from">
          <Facts
            rows={[
              ["Source", sourceOf(l)],
              ["Landed on", a.landing_page],
              ["Campaign", [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(" / ") || undefined],
              ["First seen", when(l.created_at)],
              ["Newsletter", l.newsletter_consent ? "Opted in" : "No"],
            ]}
          />
        </Tile>
        <Tile title="Automatic emails">
          <Facts
            rows={[
              ["3-day follow-up", l.followup_email_id && l.followup_at ? `Scheduled for ${when(l.followup_at)}` : l.source === "reach-estimator" ? "Sent or cancelled" : "Not used for this lead"],
              ["Stage", `${stageLabel(l.stage)} since ${when(l.updated_at)}`],
            ]}
          />
        </Tile>
        {others.length > 0 && (
          <Tile title="Same email, other entries">
            <ul className="mt-4 space-y-2 text-[14px]">
              {others.map((o) => (
                <li key={o.id}>
                  <a href={`/app/admin/leads/${o.id}`} className="text-accent hover:text-fg">
                    {o.company}
                  </a>{" "}
                  <span className="text-muted">
                    {stageLabel(o.stage)}, {when(o.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          </Tile>
        )}
      </div>

      <Tile title="Notes">
        <LeadNotes id={l.id} notes={l.notes ?? ""} />
      </Tile>
    </div>
  );
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && v !== "");
  return (
    <dl className="mt-4 space-y-3 text-[14px]">
      {shown.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-4">
          <dt className="text-muted">{k}</dt>
          <dd className="min-w-0 break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
