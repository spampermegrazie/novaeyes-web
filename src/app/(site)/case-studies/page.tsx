import type { Metadata } from "next";
import { publicCampaigns, totalPublicViews } from "@/content/campaigns";
import { CaseCard } from "@/components/campaign-card";
import { Cta } from "@/components/cta";
import { CONTAINER, PageHeader, Rule } from "@/components/page-kit";
import { breadcrumbJsonLd, itemListJsonLd, JsonLd } from "@/components/json-ld";
import { formatCompact } from "@/lib/estimator";

export const metadata: Metadata = {
  title: "Clipping Campaign Case Studies",
  description:
    "Clipping campaign results from NovaEyes: views, cost per 1,000 views, clip counts, platform splits and business outcomes across music, combat sports, podcast and creator campaigns.",
  alternates: { canonical: "/case-studies" },
};

const READING = [
  {
    q: "What counts as a view?",
    a: "Every view on every clip posted for the campaign, as reported by TikTok, Instagram and YouTube and tracked in the campaign dashboard.",
  },
  {
    q: "What does cost per 1,000 views mean?",
    a: "The view pool paid out to clippers, divided by the total views. It does not include the NovaEyes management fee.",
  },
  {
    q: "Why do so few clips get paid?",
    a: "Clips are reviewed before they can earn, and only approved clips are paid. Clips that are never paid still add views, which is why a campaign usually ends with far more clips than payouts.",
  },
];

export default function CaseStudies() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Case studies", path: "/case-studies" }])} />
      <JsonLd
        data={itemListJsonLd(
          "NovaEyes clipping case studies",
          publicCampaigns.map((c) => ({ name: `${c.client} clipping case study`, path: `/case-studies/${c.slug}` })),
        )}
      />
      <PageHeader
        crumbs={[{ name: "Home", href: "/" }, { name: "Case studies" }]}
        title="Case studies."
        muted={`${formatCompact(totalPublicViews)} views across ${publicCampaigns.length} published campaigns.`}
        lead={
          <p>
            Real campaigns, real numbers. Every figure comes from the campaign dashboard or the final campaign tracking, and each case
            study shows how the campaign ran, what worked and what we would change.
          </p>
        }
      />
      <section className={`${CONTAINER} pb-24`}>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Two to a row. With an odd number of campaigns the biggest leads across both columns, so no row is left half empty. */}
          {publicCampaigns.map((c, i) => {
            const lead = i === 0 && publicCampaigns.length % 2 === 1;
            return (
              <li key={c.slug} className={`min-w-0 ${lead ? "md:col-span-2" : ""}`}>
                <CaseCard campaign={c} wide={lead} />
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="numbers" className={`${CONTAINER} pb-24`}>
        <h2 id="numbers" className="text-2xl tracking-tight sm:text-3xl">
          How to read these numbers
        </h2>
        <dl className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
          {READING.map((x, i) => (
            <div key={x.q} className="min-w-0">
              <Rule on={i === 0} />
              <dt className="mt-5 font-display font-semibold">{x.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted">{x.a}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Cta />
    </>
  );
}
