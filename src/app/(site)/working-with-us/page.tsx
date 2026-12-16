import type { Metadata } from "next";
import Link from "next/link";
import { facts } from "@/content/facts";
import { Cta } from "@/components/cta";
import { CONTAINER, Eyebrow, HeaderActions, PageHeader, SectionHead } from "@/components/page-kit";
import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { InView } from "@/components/case-graphics/in-view";

// What it is like to work with NovaEyes, from the first call to the final report. Every step and
// promise here matches how-it-works, facts.ts and what the client dashboard actually does.

export const metadata: Metadata = {
  title: "Working With NovaEyes: From First Call to Final Report",
  description: `What working with NovaEyes looks like: a 30-minute reach audit, a written agreement, launch within 24 hours of onboarding, a live dashboard and a final report. Campaigns from ${facts.minimumBudgetLabel}.`,
  alternates: { canonical: "/working-with-us" },
};

const STEPS = [
  {
    when: "Day 0",
    title: "A 30-minute reach audit",
    body: "You show us your content and your goal. We tell you straight whether clipping fits, which platforms and formats we would use, and what view range your budget can buy.",
  },
  {
    when: "Before anything is signed",
    title: "Everything in writing",
    body: "Budget, management fee, target audience, timeline and what gets reported, set out in one written agreement. No surprises later.",
  },
  {
    when: "Onboarding",
    title: "One call, one form",
    body: "On the onboarding call we go through your content, brand rules, audience and where to send people. You fill in the onboarding form in your dashboard and get your login.",
  },
  {
    when: "Within 24 hours",
    title: "Launch",
    body: "We turn it all into one brief for the network and launch within 24 hours of the onboarding call. The first clips usually go up within 48 hours of launch.",
  },
  {
    when: "Every day",
    title: "Clips reviewed, numbers live",
    body: "Every clip is checked against your brief and brand rules before it can earn. Views, spend and top clips update in your dashboard as new data comes in.",
  },
  {
    when: "Every week",
    title: "Budget moves to what works",
    body: "We read the numbers and move the budget toward the clips and formats that perform, and update the brief so the network makes more of them.",
  },
  {
    when: "The end",
    title: "The final report",
    body: "Verified views, cost per 1,000 views, clips posted, platform split and top clips. You know exactly what the budget bought.",
  },
];

const YOU_GET = [
  { title: "Your own dashboard", body: "Views, spend, cost per 1,000 views, clips and platform split, updated as the data comes in." },
  { title: "Your audience, proven", body: "Views by country, age and gender, so you can see the campaign reached the people you chose." },
  { title: "Every clip, in one place", body: "Top clips, review status and links, with the clips that miss your brief kept off the bill." },
  { title: "Your team and stakeholders", body: "Invite teammates to the dashboard, or send a read-only share link with only the numbers you choose." },
  { title: "Reports and documents", body: "Campaign reports and your documents in the dashboard, so nothing lives in an email thread." },
];

const WE_NEED = [
  "Your content: long videos, footage, songs or episodes, plus anything we cannot use and any release windows",
  "Your goal: reach, streams, sales, sign-ups or downloads, and the one link or code to send people to",
  "Your audience: the countries, ages and genders that count",
  "Your brand rules: what to say, what never to say, what to avoid",
  `A budget of at least ${facts.minimumBudgetLabel}`,
];

const RULES = [
  { title: "Paid per verified view", body: "Clippers are paid per 1,000 verified views on approved clips. Views that cannot be verified, or come from outside your audience, are not paid." },
  { title: "Your audience, or nothing", body: "Clips that miss your target countries and audience are not paid, even if they go viral." },
  { title: "Reviewed before they earn", body: "No clip earns until it has been checked against your brief and brand rules." },
  { title: "No refunds, no waste", body: "Budgets are not refunded. If a campaign stops early or budget is left at the end, it moves to your next campaign." },
];

export default function WorkingWithUs() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Working with us", path: "/working-with-us" }])} />
      <PageHeader
        crumbs={[{ name: "Home", href: "/" }, { name: "Working with us" }]}
        title="Working with us."
        muted="From the first call to the final report."
        lead={
          <p>
            A NovaEyes campaign is built to be easy on your side: one call, one form, a live dashboard, and a report at the end. Here is
            every step, and what you can expect from us at each one.
          </p>
        }
        actions={<HeaderActions />}
      />

      <section aria-labelledby="steps" className={`${CONTAINER} pb-24`}>
        <SectionHead eyebrow="The timeline" title="Seven steps." muted="Live within 24 hours of onboarding." />
        <InView className="relative mt-14">
          <div aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-line sm:left-[calc(11rem+7px)]">
            <div className="cg-bar w-full bg-gradient-to-b from-accent via-accent/60 to-accent/10" style={{ height: "100%" }} />
          </div>
          <ol className="space-y-12">
            {STEPS.map((s, i) => (
              <li key={s.title} className="cg-fade relative grid grid-cols-1 gap-2 pl-10 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-0 sm:pl-0" style={{ ["--d" as string]: `${0.15 + i * 0.12}s` }}>
                <p className="text-sm text-muted sm:pt-0.5 sm:pr-10 sm:text-right">{s.when}</p>
                <span
                  aria-hidden
                  className={`absolute top-1 left-0 h-[15px] w-[15px] rounded-full border-2 sm:left-[11rem] ${
                    i === STEPS.length - 1 ? "border-accent bg-accent shadow-[0_0_16px_rgb(var(--glow))]" : "border-accent/70 bg-bg"
                  }`}
                />
                <div className="sm:pl-12">
                  <h3 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{s.title}</h3>
                  <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </InView>
      </section>

      <section aria-labelledby="get" className={`${CONTAINER} border-t border-line py-24`}>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <SectionHead eyebrow="What you get" title="Everything in one place." muted="No chasing us for numbers." />
          <dl className="divide-y divide-line border-y border-line">
            {YOU_GET.map((x) => (
              <div key={x.title} className="grid gap-2 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8">
                <dt className="font-display font-semibold">{x.title}</dt>
                <dd className="leading-relaxed text-muted">{x.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="need" className={`${CONTAINER} border-t border-line py-24`}>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <SectionHead eyebrow="What we need from you" title="Five things." muted="We handle the rest." />
          <ol className="space-y-5">
            {WE_NEED.map((x, i) => (
              <li key={x} className="flex gap-5 text-lg leading-relaxed">
                <span className="w-6 shrink-0 font-display font-semibold text-accent tabular-nums">{i + 1}</span>
                <span className="text-fg/85">{x}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="rules" className={`${CONTAINER} border-t border-line py-24`}>
        <Eyebrow>The rules we work by</Eyebrow>
        <h2 id="rules" className="mt-4 max-w-3xl text-3xl tracking-tight text-balance sm:text-4xl">
          How the budget is spent. <span className="text-muted">No fine print.</span>
        </h2>
        <dl className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2">
          {RULES.map((r) => (
            <div key={r.title} className="border-t border-line pt-6">
              <dt className="font-display text-lg font-semibold">{r.title}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{r.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 text-muted">
          The full campaign loop is on{" "}
          <Link href="/how-it-works" className="text-fg underline underline-offset-4 hover:text-accent">
            how it works
          </Link>
          , and real results are in the{" "}
          <Link href="/case-studies" className="text-fg underline underline-offset-4 hover:text-accent">
            case studies
          </Link>
          .
        </p>
      </section>
      <Cta />
    </>
  );
}
