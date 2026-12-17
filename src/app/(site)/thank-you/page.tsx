import type { Metadata } from "next";
import { Suspense } from "react";
import { BookedTime } from "@/components/booked-time";
import { CaseCard } from "@/components/campaign-card";
import { CONTAINER, SectionHead } from "@/components/page-kit";
import { getCampaign, publicCampaigns } from "@/content/campaigns";
import { facts } from "@/content/facts";
import { PRECALL, PRECALL_PREP, PRECALL_TOPICS } from "@/content/precall";
import { nicheFrom } from "@/lib/niche";

// The pre-call page: the booking calendar sends people here after a booking (same path as the live
// site), with ?for=<niche> when the booking answers say what kind of campaign it is. The booking
// emails link here too ({video_link}).
export const metadata: Metadata = {
  title: "Watch This Before Our Call",
  description: "Your call with NovaEyes is booked. Watch this 5-minute video before we talk.",
  alternates: { canonical: "/thank-you" },
  robots: { index: false, follow: true },
};
export const instant = false;

// The average cost per 1,000 views across published campaigns billed in dollars, weighted by views.
const dollar = publicCampaigns.filter((c) => c.cpmUsd !== undefined);
const AVG_CPM = dollar.reduce((s, c) => s + c.views * (c.cpmUsd ?? 0), 0) / dollar.reduce((s, c) => s + c.views, 0);

const STATS = [
  { value: facts.stats.find((s) => s.label === "Views delivered")?.value ?? "600M+", label: "views delivered" },
  { value: `$${AVG_CPM.toFixed(2)}`, label: "average cost per 1,000 views" },
  { value: facts.stats.find((s) => s.label === "Active clippers")?.value ?? "20,000+", label: "clippers posting" },
];

export default async function ThankYou({ searchParams }: PageProps<"/thank-you">) {
  const sp = await searchParams;
  const niche = nicheFrom(sp.for);
  const v = PRECALL[niche ?? "general"];
  const campaigns = v.campaigns.map(getCampaign).filter((c) => c !== undefined);

  return (
    <>
      <section className={`${CONTAINER} pt-16 pb-14 text-center lg:pt-20`}>
        <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 font-display text-[13px] font-semibold text-accent ring-1 ring-inset ring-accent/25">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--glow))]" />
          Your call is booked
        </p>
        <h1 className="mx-auto mt-7 max-w-3xl text-[2.6rem] leading-[1.02] font-bold tracking-tight text-balance min-[400px]:text-5xl sm:text-6xl">
          Watch this before our call.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">{v.lead}</p>
        <Suspense fallback={null}>
          <BookedTime />
        </Suspense>
      </section>

      <section className={`${CONTAINER} pb-16`}>
        <div className="relative mx-auto max-w-5xl">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-10 -top-10 -bottom-16 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.2),transparent)]"
          />
          <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black ring-1 ring-white/10 shadow-[0_30px_80px_rgb(0_0_0/0.55),0_0_60px_rgb(var(--glow)/0.15)]">
            <iframe
              src={`https://fast.wistia.net/embed/iframe/${v.wistia}?doNotTrack=true&playerColor=3b82f6&seo=false`}
              title="How NovaEyes works, before our call"
              allow="autoplay; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </div>
        <dl className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-8 text-center sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label}>
              <dd className="font-display text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">{s.value}</dd>
              <dt className="mt-2 text-[15px] text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${CONTAINER} pb-24`}>
        <div className="grid gap-12 border-t border-line pt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <SectionHead title="In the video." muted="Four ideas the call builds on." />
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {PRECALL_TOPICS.map((x) => (
              <li key={x.t} className="border-t border-line pt-5">
                <p className="font-display text-lg font-semibold">{x.t}</p>
                <p className="mt-2 leading-relaxed text-muted">{x.b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {campaigns.length > 0 && (
        <section className={`${CONTAINER} pb-24`}>
          <SectionHead title={niche ? "Campaigns like yours." : "What it looks like."} muted="The full numbers, before you get on the call." />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {campaigns.map((c) => (
              <CaseCard key={c.slug} campaign={c} as="h3" />
            ))}
          </div>
        </section>
      )}

      <section className={`${CONTAINER} pb-28`}>
        <div className="grid gap-12 border-t border-line pt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <SectionHead title="Before the call." muted="So we spend the 30 minutes on your plan." />
          <div>
            <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {PRECALL_PREP.map((x, i) => (
                <li key={x.t} className="border-t border-line pt-5">
                  <p className="font-display text-[13px] font-semibold text-accent tabular-nums">{i + 1}</p>
                  <p className="mt-2 font-display text-lg font-semibold">{x.t}</p>
                  <p className="mt-2 leading-relaxed text-muted">{x.b}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-[15px] leading-relaxed text-muted">
              The invite with the Google Meet link is in your inbox. Need another time? Use the reschedule link in that email, or write to{" "}
              <a href={`mailto:${facts.email}`} className="text-fg/85 underline decoration-white/20 underline-offset-4 hover:text-fg">
                {facts.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
