import type { Metadata } from "next";
import Link from "next/link";
import { benchmarks as b, pctOf } from "@/content/benchmarks";
import { cpmText, publicCampaigns } from "@/content/campaigns";
import { facts } from "@/content/facts";
import { Cta } from "@/components/cta";
import { CONTAINER, PageHeader, Rule } from "@/components/page-kit";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/json-ld";

// Original data from NovaEyes campaigns, the page AI answers and articles can cite.
// Every number comes from src/content/benchmarks.ts or src/content/campaigns.ts.

const n = (x: number) => x.toLocaleString("en-US");
const m = (x: number) => `${(x / 1_000_000).toFixed(1)}M`;
const eng = (e: number, v: number) => `${pctOf(e, v, 1)}%`;

const byCpm = publicCampaigns
  .filter((c) => c.cpmUsd !== undefined || c.cpmLabel)
  .map((c) => ({ c, sort: c.cpmUsd ?? Number((c.cpmLabel ?? "0").replace(/[^0-9.]/g, "")) * 1.15 }))
  .sort((x, y) => x.sort - y.sort)
  .map((x) => x.c);

const faqs = [
  {
    q: "How many views does a clip get on average?",
    a: `Across ${n(b.clips)} clips in ${b.campaigns} NovaEyes campaigns, the average clip got ${n(b.avgViewsPerClip)} views, but the median clip got only ${n(b.medianViewsPerClip)}. A small number of clips that break out pull the average up: the best 10% of clips brought in ${b.top10Share}% of all views.`,
  },
  {
    q: "What is a good CPM for a clipping campaign?",
    a: `Published NovaEyes campaigns ran from ${facts.cpmRangeLabel} per 1,000 views, paid out to clippers. That is the view pool only, before the management fee. The three lowest were two music campaigns and a combat sports campaign.`,
  },
  {
    q: "Which platform is best for clipping?",
    a: `It depends on the goal. YouTube Shorts brought the most views (${m(b.platforms[0].views)}) and the highest median per clip (${n(b.platforms[0].median)}), so it is the steadiest. Instagram Reels had the lowest median (${n(b.platforms[1].median)}) against an average of ${n(b.platforms[1].avg)}, so it is the most hit-driven. TikTok had by far the best engagement at ${eng(b.platforms[2].engagement, b.platforms[2].views)}.`,
  },
  {
    q: "Why do clipping campaigns post so many clips?",
    a: `Because nobody can tell in advance which clip will break out. In every campaign we measured, the best 10% of clips brought in between ${b.top10Range[0]}% and ${b.top10Range[1]}% of the views. Posting more clips is how a campaign finds those winners.`,
  },
];

export const metadata: Metadata = {
  title: `Clipping Benchmarks ${b.asOfIso.slice(0, 4)}: Views, CPM and Platforms`,
  description: `Real numbers from ${n(b.clips)} clips and ${m(b.views)} views: average and median views per clip, cost per 1,000 views, and how YouTube Shorts, TikTok and Instagram Reels compare.`,
  alternates: { canonical: "/clipping-benchmarks" },
};

const datasetJsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "NovaEyes clipping benchmarks",
  description: `Views, engagement and cost per 1,000 views across ${n(b.clips)} short-form clips from ${b.campaigns} NovaEyes clipping campaigns, ${b.period}.`,
  url: `${facts.url}/clipping-benchmarks`,
  creator: { "@id": `${facts.url}/#organization` },
  dateModified: b.asOfIso,
  temporalCoverage: "2026-03/2026-12",
  variableMeasured: ["Views per clip", "Engagement rate", "Cost per 1,000 views", "Views by platform"],
  isAccessibleForFree: true,
};

export default function ClippingBenchmarks() {
  const headline = [
    { value: n(b.clips), label: "Clips tracked" },
    { value: m(b.views), label: "Views" },
    { value: n(b.avgViewsPerClip), label: "Average views per clip" },
    { value: n(b.medianViewsPerClip), label: "Median views per clip" },
  ];
  return (
    <>
      <JsonLd data={datasetJsonLd} />
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Clipping benchmarks", path: "/clipping-benchmarks" }])} />
      <PageHeader
        crumbs={[{ name: "Home", href: "/" }, { name: "Clipping benchmarks" }]}
        title="Clipping benchmarks."
        muted={`What ${n(b.clips)} clips and ${m(b.views)} views tell us.`}
        lead={
          <>
            <p>
              We track every clip in every campaign. This page shares the totals across {b.campaigns} campaigns we ran from {b.period}:
              what a clip really gets, which platforms work, and what the views cost.
            </p>
            <p>Updated {b.asOf}. Free to quote with a link to this page.</p>
          </>
        }
      />

      <div className={CONTAINER}>
        <dl className="grid grid-cols-2 gap-y-8 border-y border-line py-8 md:grid-cols-4">
          {headline.map((s) => (
            <div key={s.label} className="flex flex-col pr-4">
              <dt className="order-2 mt-1 text-sm text-muted">{s.label}</dt>
              <dd className="order-1 font-display text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="typical" className="max-w-3xl py-16">
          <h2 id="typical" className="text-3xl tracking-tight sm:text-4xl">
            The typical clip is small. The winners carry the campaign.
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            <p>
              The median clip got {n(b.medianViewsPerClip)} views. The average was {n(b.avgViewsPerClip)}, {Math.round(b.avgViewsPerClip / b.medianViewsPerClip)} times higher, because a
              small number of clips break out and pull it up. {pctOf(b.zeroViewClips, b.clips)}% of clips got no views at all.
            </p>
            <p>
              The best 10% of clips brought in {b.top10Share}% of all views, and the best 1% brought in {b.top1Share}%. Campaign by campaign,
              the best 10% of clips made up between {b.top10Range[0]}% and {b.top10Range[1]}% of the views, and the best 1% between{" "}
              {b.top1Range[0]}% and {b.top1Range[1]}%.
            </p>
            <p className="text-fg/85">
              What it means: you cannot pick the winner in advance, so volume is the strategy. A campaign that posts hundreds or thousands of
              clips gives itself many chances to hit one that takes off.
            </p>
          </div>
        </section>

        <section aria-labelledby="platforms" className="border-t border-line py-16">
          <h2 id="platforms" className="max-w-3xl text-3xl tracking-tight sm:text-4xl">
            YouTube Shorts vs TikTok vs Instagram Reels
          </h2>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th scope="col" className="py-3 pr-4 font-normal">Platform</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Clips</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Views</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Share of views</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Average per clip</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Median per clip</th>
                  <th scope="col" className="py-3 font-normal">Engagement</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {b.platforms.map((p) => (
                  <tr key={p.name} className="border-b border-line">
                    <th scope="row" className="py-4 pr-4 font-display font-semibold">{p.name}</th>
                    <td className="py-4 pr-4">{n(p.clips)}</td>
                    <td className="py-4 pr-4">{m(p.views)}</td>
                    <td className="py-4 pr-4">{pctOf(p.views, b.views)}%</td>
                    <td className="py-4 pr-4">{n(p.avg)}</td>
                    <td className="py-4 pr-4">{n(p.median)}</td>
                    <td className="py-4">{eng(p.engagement, p.views)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
            {[
              {
                t: "YouTube Shorts: the steadiest",
                d: `The most views overall and the highest median clip (${n(b.platforms[0].median)} views). A typical Short did better than a typical Reel or TikTok, and Shorts led in both the combat sports and the creator campaign.`,
              },
              {
                t: "Instagram Reels: the most hit-driven",
                d: `The lowest median clip (${n(b.platforms[1].median)} views) against an average of ${n(b.platforms[1].avg)}. Most Reels stay small and a few go very big. Music campaigns did best here.`,
              },
              {
                t: "TikTok: the most engaged",
                d: `${eng(b.platforms[2].engagement, b.platforms[2].views)} of views turned into a like, comment or share, about four times Shorts. Podcast clips did best here.`,
              },
            ].map((x, i) => (
              <li key={x.t} className="min-w-0">
                <Rule on={i === 0} />
                <h3 className="mt-5 font-display font-semibold">{x.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{x.d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cost" className="border-t border-line py-16">
          <h2 id="cost" className="max-w-3xl text-3xl tracking-tight sm:text-4xl">
            What 1,000 views cost
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">
            Cost per 1,000 views on our published campaigns, from the lowest to the highest. This is the view pool paid out to clippers
            divided by total views, before the management fee.
          </p>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th scope="col" className="py-3 pr-4 font-normal">Campaign</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Type</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Per 1,000 views</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Views</th>
                  <th scope="col" className="py-3 font-normal">Clips</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {byCpm.map((c) => (
                  <tr key={c.slug} className="border-b border-line">
                    <th scope="row" className="py-4 pr-4 font-display font-semibold">
                      <Link href={`/case-studies/${c.slug}`} className="hover:text-accent">
                        {c.client}
                      </Link>
                    </th>
                    <td className="py-4 pr-4 text-muted">{c.category}</td>
                    <td className="py-4 pr-4">{cpmText(c)}</td>
                    <td className="py-4 pr-4">{c.viewsLabel}</td>
                    <td className="py-4">{c.clips !== undefined ? n(c.clips) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
            Want a range for your own campaign? The <Link href="/reach-estimator" className="text-fg underline underline-offset-4 hover:text-accent">reach estimator</Link>{" "}
            uses the same data.
          </p>
        </section>

        <section aria-labelledby="paid" className="max-w-3xl border-t border-line py-16">
          <h2 id="paid" className="text-3xl tracking-tight sm:text-4xl">
            Most clips are never paid, and they still add reach
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            <p>
              Every clip is reviewed before it can earn. Of {n(b.clips)} clips, {n(b.paidClips)} were approved and paid, about{" "}
              {pctOf(b.paidClips, b.clips)}%. The other clips never earned anything, and still brought in {m(b.unpaidViews)} views,{" "}
              {pctOf(b.unpaidViews, b.views)}% of the total.
            </p>
            <p className="text-fg/85">
              That is the economics of paying per approved clip: the budget goes to the clips that meet the brief and perform, and every other
              clip is extra reach at no cost.
            </p>
          </div>
        </section>

        <section aria-labelledby="faq" className="border-t border-line py-16">
          <h2 id="faq" className="text-3xl tracking-tight sm:text-4xl">
            Questions
          </h2>
          <dl className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2">
            {faqs.map((f, i) => (
              <div key={f.q} className="min-w-0">
                <Rule on={i === 0} />
                <dt className="mt-5 font-display font-semibold">{f.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="method" className="max-w-3xl border-t border-line py-16">
          <h2 id="method" className="text-2xl tracking-tight">
            How we measured
          </h2>
          <ul className="mt-6 list-disc space-y-2 pl-5 leading-relaxed text-muted">
            <li>
              {b.campaigns} NovaEyes campaigns from {b.period}, across music, combat sports, podcasts, creators and a consumer legal campaign.
            </li>
            <li>Every clip submitted to each campaign, paid or not. Deleted clips are left out.</li>
            <li>Views, likes, comments and shares as reported by YouTube, TikTok and Instagram, tracked in our campaign dashboards.</li>
            <li>Engagement is likes, comments and shares divided by views. Platforms report shares and comments less reliably than likes.</li>
            <li>Cost per 1,000 views comes from the published case studies, including campaigns that ran before 2026.</li>
            <li>Numbers checked on {b.asOf.replace("December", "December 16,")}.</li>
          </ul>
        </section>
      </div>
      <Cta />
    </>
  );
}
