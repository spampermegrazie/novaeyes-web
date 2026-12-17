import type { Metadata } from "next";
import { connection } from "next/server";
import { TestEmailButton } from "@/components/dashboard/test-email-button";
import { TILE } from "@/components/dashboard/styles";
import { PageTitle, Pill, Tile } from "@/components/dashboard/ui";
import { facts } from "@/content/facts";
import { calSyncConfigured } from "@/lib/cal-admin";
import { emailLogCounts, listLeads, listWorkflowSteps } from "@/lib/dashboard/admin-data";
import { WorkflowEditor } from "@/components/dashboard/workflow-editor";
import { AUTOMATIONS, type Automation } from "@/lib/email-automations";
import { emailConfigured } from "@/lib/email";
import { notifyAddress, siteUrl } from "@/lib/email-templates";

export const metadata: Metadata = { title: "Emails" };
export const instant = false;

const GROUPS: Automation["group"][] = ["Leads", "Client dashboard"];
const DAY = 24 * 3600 * 1000;

export default async function EmailsPage() {
  await connection();
  const sending = emailConfigured();
  const cal = calSyncConfigured();
  const [log, leads, steps] = await Promise.all([emailLogCounts().catch(() => null), listLeads().catch(() => []), listWorkflowSteps().catch(() => [])]);
  const stepSent = Object.fromEntries(steps.map((st) => [st.id, log?.counts[`wf-${st.id.replace(/-/g, "").slice(0, 24)}`] ?? 0]));
  const activity = recentActivity(leads, log);

  const from = process.env.LEADS_FROM_EMAIL ?? "not set";
  return (
    <div className="space-y-10">
      <PageTitle
        title="Emails"
        muted="Every email the site sends on its own. Plain text on purpose: it reads like you wrote it and lands in the main inbox."
      />

      <dl className={`${TILE} grid gap-x-8 gap-y-4 p-6 text-[14px] sm:grid-cols-2 sm:p-7 lg:grid-cols-4`}>
        <Fact label="Sending">{sending ? <Pill on>On</Pill> : <Pill>Off: Resend key missing</Pill>}</Fact>
        <Fact label="From">{from}</Fact>
        <Fact label="Replies go to">{facts.email}</Fact>
        <Fact label="Alerts and tests go to">{notifyAddress()}</Fact>
        <Fact label="Booking sequence">{sending && cal ? <Pill on>On, checked every 10 minutes</Pill> : <Pill>Off: needs the Cal API key</Pill>}</Fact>
        <Fact label="Links in emails point to">{siteUrl()}</Fact>
      </dl>

      <WorkflowEditor steps={steps} sent={stepSent} />

      {GROUPS.map((g) => (
        <section key={g} className="space-y-3">
          <h2 className="font-display text-[15px] font-semibold">{g}</h2>
          <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
            {AUTOMATIONS.filter((a) => a.group === g).map((a) => {
              const on = sending;
              const mail = a.sample();
              return (
                <li key={a.id} className="px-6 py-5 sm:px-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-display text-[15px] font-semibold">{a.name}</h3>
                        <Pill on={on}>{on ? "Active" : "Off"}</Pill>
                      </div>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
                        <span className="text-fg/85">To {a.to.toLowerCase()}.</span> {a.when}
                      </p>
                      {activity[a.id] && <p className="mt-1 text-[13px] text-muted tabular-nums">{activity[a.id]}</p>}
                    </div>
                    <TestEmailButton id={a.id} disabled={!sending} />
                  </div>
                  <details className="group mt-3">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 font-display text-[13px] font-semibold text-accent hover:text-fg [&::-webkit-details-marker]:hidden">
                      <svg viewBox="0 0 16 16" aria-hidden className="h-3 w-3 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 3.5 4.5 4.5L6 12.5" />
                      </svg>
                      Preview
                    </summary>
                    <div className="mt-3 rounded-2xl bg-black/25 p-5 ring-1 ring-inset ring-white/[0.05]">
                      <p className="font-display text-[14px] font-semibold">{mail.subject}</p>
                      <pre className="mt-3 font-sans text-[14px] leading-relaxed whitespace-pre-wrap text-fg/85">{mail.text}</pre>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <Tile title="Sent by Cal.com, not by the site">
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          The booking confirmation with the calendar invite and Google Meet link, and the cancel and reschedule emails, come from Cal.com&apos;s own address. Sending those from
          your domain needs Cal.com&apos;s Organizations plan, so the booking sequence above comes from your domain instead.
        </p>
      </Tile>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="font-display text-[13px] font-semibold text-muted">{label}</dt>
      <dd className="mt-1.5 break-words">{children}</dd>
    </div>
  );
}

/** What each automation has done lately, from the leads and the email log. */
function recentActivity(leads: Awaited<ReturnType<typeof listLeads>>, log: Awaited<ReturnType<typeof emailLogCounts>> | null) {
  const now = Date.now();
  const cutoff = new Date(now - 30 * DAY).toISOString();
  const recent = leads.filter((l) => l.created_at >= cutoff);
  const estimates = recent.filter((l) => l.source === "reach-estimator").length;
  const questions = recent.filter((l) => l.inquiry?.message).length;
  const pending = leads.filter((l) => l.followup_email_id && l.followup_at && Date.parse(l.followup_at) > now).length;
  const out: Record<string, string> = {
    estimate: `${estimates} in the last 30 days`,
    "estimate-alert": `${estimates} in the last 30 days`,
    followup: `${pending} scheduled now`,
    inquiry: `${questions} in the last 30 days`,
    "inquiry-alert": `${questions} in the last 30 days`,
  };
  for (const a of AUTOMATIONS) if (a.logKey && log) out[a.id] = `${log.counts[a.logKey] ?? 0} in the last 30 days`;
  return out;
}
