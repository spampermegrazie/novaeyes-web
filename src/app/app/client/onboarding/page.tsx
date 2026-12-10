import type { Metadata } from "next";
import { connection } from "next/server";
import { TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle } from "@/components/dashboard/ui";
import { OnboardingForm } from "@/components/portal/onboarding-form";
import { listOnboarding } from "@/lib/dashboard/client-data";
import { getRollup } from "@/lib/dashboard/data";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Onboarding" };
export const instant = false;

const d = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function PortalOnboarding() {
  await connection();
  const { session } = await requireClient();
  const [forms, campaigns] = await Promise.all([listOnboarding(session.id), getRollup({ clientId: session.id })]);
  const nameOf = new Map(campaigns.map((c) => [c.campaign_id, c.name]));
  const open = forms.filter((f) => f.status === "pending" && !f.submitted_at);
  const done = forms.filter((f) => !(f.status === "pending" && !f.submitted_at));

  return (
    <div className="space-y-10">
      <PageTitle title="Onboarding" muted="A few questions so your clippers know exactly what to make. Your answers save as you go." />
      {open.length === 0 ? (
        <Empty>All done. Nothing left to fill in.</Empty>
      ) : (
        open.map((f) => (
          <section key={f.id} aria-label={f.campaign_id ? nameOf.get(f.campaign_id) : "Onboarding"} className={`${TILE} p-6 sm:p-8`}>
            <p className="text-[13px] text-muted">Sent {d(f.created_at)}</p>
            <h2 className="mt-1 text-[1.375rem] tracking-[-0.02em]">{f.campaign_id ? (nameOf.get(f.campaign_id) ?? "Your campaign") : "Getting started"}</h2>
            <div className="mt-8">
              <OnboardingForm id={f.id} questions={f.questions} initial={f.answers ?? {}} />
            </div>
          </section>
        ))
      )}
      {done.length > 0 && (
        <p className="text-[14px] text-muted">
          Already sent: {done.map((f) => (f.campaign_id ? (nameOf.get(f.campaign_id) ?? "Campaign") : "Getting started")).join(", ")}.
        </p>
      )}
    </div>
  );
}
