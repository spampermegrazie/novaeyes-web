import type { Metadata } from "next";
import Link from "next/link";
import { facts } from "@/content/facts";
import { publicCampaigns } from "@/content/campaigns";
import { benchmarks } from "@/content/benchmarks";
import { Cta } from "@/components/cta";
import { CONTAINER, PageHeader, SectionHead } from "@/components/page-kit";
import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";

// A comparison buyers can check. Every competitor row comes from that agency's own website, read on
// the date in CHECKED. Never add a claim that is not on their site, never describe how a competitor
// is run beyond what they publish, and re-check every row before changing the date.
const CHECKED = "December 16, 2026";

export const metadata: Metadata = {
  title: "Best Clipping Agencies in 2026, Compared",
  description:
    "Five clipping agencies side by side: model, minimum budget, network size, how views are checked and published proof, each taken from the agency's own website.",
  alternates: { canonical: "/best-clipping-agencies" },
};

type Row = { name: string; url?: string; model: string; price: string; network: string; checks: string; proof: string; fit: string };

const rows: Row[] = [
  {
    name: facts.name,
    model: "Managed. A view pool pays clippers per 1,000 verified views, plus a management fee",
    price: `From ${facts.minimumBudgetLabel}. Past campaigns ${facts.cpmRangeLabel} per 1,000 views`,
    network: `${facts.clippersLabel} clippers`,
    checks: "Every clip reviewed before it can earn. Views outside your target countries and audience are not paid",
    proof: `${publicCampaigns.length} named case studies with views, clips and cost per 1,000 views`,
    fit: "Brands, artists, sports and creators who want to start from $3,000 and target a country or audience",
  },
  {
    name: "Clipping Culture",
    url: "https://clippingculture.com/",
    model: "Managed. No self-serve option",
    price: "From $15,000, typically about $1.50 per 1,000 views",
    network: "565,000+ clippers",
    checks: "A person reviews each submission before its views count",
    proof: "Named campaigns with views and clip counts, such as BBNO$ at 2B+ views",
    fit: "Large music and entertainment campaigns",
  },
  {
    name: "The Clip Ship",
    url: "https://www.theclipship.com/",
    model: "Managed, on a fixed CPM",
    price: "Around $1 per 1,000 views. No minimum stated",
    network: "200,000+ creators",
    checks: "Clips verified before payout",
    proof: "Case studies with spend and ending CPM, such as Paradise Records at $0.16 on $20K",
    fit: "Music, TV, film and gaming releases",
  },
  {
    name: "ClipFarm",
    url: "https://clipfarm.biz/",
    model: "Managed, priced like a media buy",
    price: "Not published",
    network: "1,000,000+ clippers",
    checks: "Human review of every submission, plus automated bot detection",
    proof: "Campaigns with views and clip counts, such as Boxabl at 85.9M+ views",
    fit: "Brands that want the biggest possible network",
  },
  {
    name: "Spade Clipping",
    url: "https://spadeclipping.com/",
    model: "Managed, priced on CPM",
    price: "Not published. Quoted per campaign",
    network: "60,000+ creators and 80,000+ fan and niche pages",
    checks: "Views checked against platform analytics, posts reviewed daily",
    proof: "Named campaigns, such as Higgsfield AI at 28.3M views in a 4-day launch",
    fit: "Music, apps and streamers, including fan page campaigns",
  },
];

const criteria = [
  { name: "How a view is counted", body: "Ask where the numbers come from and whether you can see them per clip while the campaign runs. Platform analytics beat screenshots." },
  { name: "What you pay for", body: "A cost per 1,000 views is only comparable if you know what counts: approved clips only, your audience only, and whether the fee is inside or on top." },
  { name: "Proof with numbers", body: "Named campaigns with views, clips and cost per 1,000 views. Logos without numbers tell you who they worked with, not what they delivered." },
  { name: "Minimum budget", body: "Minimums run from a few thousand dollars to $15,000 and up. Start where a real test is possible, then scale what works." },
  { name: "What happens to unspent budget", body: "Ask before you sign. At NovaEyes, budgets are not refunded: leftover budget moves to your next campaign." },
];

export default function BestClippingAgencies() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Best clipping agencies", path: "/best-clipping-agencies" }])} />
      <PageHeader
        crumbs={[{ name: "Home", href: "/" }, { name: "Best clipping agencies" }]}
        title="The best clipping agencies in 2026."
        muted="Compared on what you can check."
        lead={
          <p>
            Most lists of clipping agencies are written by an agency that ranks itself first, with no way to check the rest. This one shows
            five managed agencies side by side, and every competitor row comes from that agency&apos;s own website, checked on {CHECKED}.
          </p>
        }
      />

      <section aria-labelledby="table" className={`${CONTAINER} pb-24`}>
        <SectionHead eyebrow="Side by side" title="Five agencies." muted="Their own numbers, not ours." />
        {/* Phones and tablets get one card per agency; the side-by-side table needs a wide screen. */}
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:hidden">
          {rows.map((r, i) => (
            <li key={r.name} className={`rounded-2xl border p-6 ${i === 0 ? "border-accent/40 bg-accent/[0.05]" : "border-line"}`}>
              <h3 className="font-display text-lg font-semibold">
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener nofollow" className="hover:text-accent">
                    {r.name}
                  </a>
                ) : (
                  r.name
                )}
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                {(
                  [
                    ["Model", r.model],
                    ["Price", r.price],
                    ["Network", r.network],
                    ["How views are checked", r.checks],
                    ["Published proof", r.proof],
                    ["Best fit", r.fit],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted">{k}</dt>
                    <dd className="mt-0.5 leading-relaxed text-fg/85">{v}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="mt-10 hidden lg:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-3 pr-5 font-normal">Agency</th>
                <th scope="col" className="px-5 py-3 font-normal">Model</th>
                <th scope="col" className="px-5 py-3 font-normal">Price</th>
                <th scope="col" className="px-5 py-3 font-normal">Network</th>
                <th scope="col" className="px-5 py-3 font-normal">How views are checked</th>
                <th scope="col" className="px-5 py-3 font-normal">Published proof</th>
                <th scope="col" className="py-3 pl-5 font-normal">Best fit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.name} className={`border-b border-line align-top ${i === 0 ? "bg-accent/[0.05]" : ""}`}>
                  <th scope="row" className="py-5 pr-5 font-display font-semibold">
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noopener nofollow" className="hover:text-accent">
                        {r.name}
                      </a>
                    ) : (
                      r.name
                    )}
                  </th>
                  <td className="px-5 py-5 leading-relaxed text-fg/85">{r.model}</td>
                  <td className="px-5 py-5 leading-relaxed text-fg/85">{r.price}</td>
                  <td className="px-5 py-5 leading-relaxed text-fg/85">{r.network}</td>
                  <td className="px-5 py-5 leading-relaxed text-fg/85">{r.checks}</td>
                  <td className="px-5 py-5 leading-relaxed text-fg/85">{r.proof}</td>
                  <td className="py-5 pl-5 leading-relaxed text-muted">{r.fit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted">
          Competitor figures are as each agency publishes them on its own website, checked on {CHECKED}. Network sizes and results are
          their own claims, not ours. NovaEyes figures come from our{" "}
          <Link href="/case-studies" className="underline underline-offset-4 hover:text-fg">
            case studies
          </Link>{" "}
          and{" "}
          <Link href="/pricing" className="underline underline-offset-4 hover:text-fg">
            pricing
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="ask" className={`${CONTAINER} border-t border-line py-24`}>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <SectionHead eyebrow="Before you sign" title="Five questions to ask any agency." muted="Including us." />
          <dl className="divide-y divide-line border-y border-line">
            {criteria.map((c) => (
              <div key={c.name} className="grid gap-2 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8">
                <dt className="font-display font-semibold">{c.name}</dt>
                <dd className="leading-relaxed text-muted">{c.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="bigger" className={`${CONTAINER} border-t border-line py-24`}>
        <SectionHead eyebrow="Our take" title="A bigger network is not a better campaign." />
        <div className="mt-8 max-w-3xl space-y-5 text-lg leading-relaxed text-muted">
          <p>
            Network sizes in this market run from tens of thousands to over a million. What decides a campaign is how many of those
            clippers actually post for you, whether their clips reach the audience you pay for, and whether every clip is checked before it
            earns.
          </p>
          <p>
            Our own data shows why: across {benchmarks.clips.toLocaleString("en-US")} clips, the best 10% brought in {Math.round(benchmarks.top10Share)}% of the views. Volume finds the winners, review
            keeps the bill clean, and targeting decides whether the views are worth anything. The full numbers are in our{" "}
            <Link href="/clipping-benchmarks" className="text-fg underline underline-offset-4 hover:text-accent">
              clipping benchmarks
            </Link>
            .
          </p>
        </div>
      </section>
      <Cta />
    </>
  );
}
