import type { Metadata } from "next";
import Link from "next/link";
import { facts } from "@/content/facts";
import { verticals } from "@/content/verticals";
import { locations } from "@/content/locations";
import { Cta } from "@/components/cta";
import { ClipPhone } from "@/components/who-we-clip-for";
import { Flag } from "@/components/flag";
import { JsonLd, breadcrumbJsonLd, itemListJsonLd, faqJsonLd } from "@/components/json-ld";
import { FaqSection, PageHeader, SECTION, SectionHead } from "@/components/page-kit";

// All solutions: every kind of content we clip and every market we run campaigns in, on one page.
// The hub for internal links (every service and location page is one click from here) and an
// ItemList for search and AI answers.

export const metadata: Metadata = {
  title: "Clipping Solutions by Niche and Location",
  description: `Every NovaEyes clipping solution: sports, gaming, music, podcasts, apps, logo and product clipping, for the US, UK, Europe, the UAE and more.`,
  alternates: { canonical: "/solutions" },
};

const FAQS = [
  {
    q: "What kinds of content can NovaEyes clip?",
    a: `Sports and combat sports, gaming, music, podcasts, apps and startups, and brand campaigns through logo clipping and product clipping. If you have video worth watching, or a product worth showing, ${facts.clippersLabel} clippers can turn it into short clips.`,
  },
  {
    q: "Which countries do you run clipping campaigns in?",
    a: "We run campaigns for audiences in the United States, the UK, Germany, Austria, Switzerland, Italy, Spain, France, the Netherlands, the UAE, Canada and Australia, and you can lock any campaign to the countries you choose.",
  },
  {
    q: "Can one campaign cover several countries?",
    a: "Yes. You choose the countries and the audience, like age and gender, and only views from that audience count. Clips that miss it are not paid, even if they go viral.",
  },
];

export default function Solutions() {
  const items = [
    ...verticals.map((v) => ({ name: v.h1, path: v.path })),
    ...locations.map((l) => ({ name: `Clipping agency ${l.inName}`, path: `/clipping-agency/${l.slug}` })),
  ];

  return (
    <>
      <JsonLd data={itemListJsonLd("NovaEyes clipping solutions", items)} />
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions" },
        ])}
      />

      <PageHeader
        crumbs={[{ name: "Home", href: "/" }, { name: "Solutions" }]}
        title="All solutions."
        muted="Every kind of content, every market."
        lead={
          <p>
            NovaEyes is a clipping agency: {facts.clippersLabel} clippers turn your content into short clips on TikTok, Instagram Reels,
            YouTube Shorts and X, and you pay only for verified views from the audience you choose. Pick your kind of content, your market,
            or both.
          </p>
        }
        after={
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <a href="#by-content" className="font-display text-sm font-semibold text-accent transition-colors hover:text-fg">
              By content · {verticals.length} →
            </a>
            <a href="#locations" className="font-display text-sm font-semibold text-accent transition-colors hover:text-fg">
              By location · {locations.length} →
            </a>
          </div>
        }
      />

      {/* by content type: the homepage's clip cards, title only */}
      <section id="by-content" className={`${SECTION} scroll-mt-24`}>
        <SectionHead eyebrow="By content" title="What do you want clipped?" muted={`${verticals.length} kinds of content.`} />
        <ul className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {verticals.map((v, i) => (
            <li key={v.path} className="min-w-0">
              <Link
                href={v.path}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-bg-raised/40 transition-[border-color,translate,background-color] duration-300 hover:-translate-y-1 hover:border-accent/50 hover:bg-bg-raised/70"
              >
                <div className="relative flex h-40 items-center justify-center sm:h-48" aria-hidden>
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_50%_55%,rgb(var(--glow)/0.16),transparent)] opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative origin-center scale-[0.85] sm:scale-100">
                    <ClipPhone path={v.path} delay={-i * 1.3} />
                  </div>
                </div>
                <h3 className="flex items-center justify-between gap-2 p-4 pt-3 text-sm sm:p-5 sm:pt-4 sm:text-base">
                  {v.h1}
                  <span className="text-muted transition-[color,translate] duration-300 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden>
                    →
                  </span>
                </h3>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* by location: one even grid in the homepage stats-panel style */}
      <section id="locations" className={`${SECTION} scroll-mt-24`}>
        <SectionHead
          eyebrow="By location"
          title="Where is your audience?"
          muted="Only views from there count."
          intro="Lock any campaign to the countries you choose, plus age and gender."
        />
        <div className="relative mt-12 overflow-hidden rounded-2xl border border-line bg-line">
          <span aria-hidden className="sb-sweep pointer-events-none absolute top-0 left-0 z-10 h-px w-1/4 bg-gradient-to-r from-transparent via-accent to-transparent" />
          <ul className="grid grid-cols-2 gap-px md:grid-cols-3 lg:grid-cols-4">
            {locations.map((l) => (
              <li key={l.slug} className="min-w-0">
                <Link
                  href={`/clipping-agency/${l.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden bg-bg px-5 py-5 transition-colors duration-300 hover:bg-[#101016] sm:px-6 sm:py-6"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(60%_100%_at_50%_100%,rgb(var(--glow)/0.14),transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span className="relative flex items-center gap-3">
                    <Flag code={l.slug} className="h-5 w-[30px]" />
                    <span className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">{l.region}</span>
                  </span>
                  <span className="relative mt-3 flex items-center justify-between gap-2 font-display font-semibold transition-colors group-hover:text-accent">
                    <span>
                      <span className="sr-only">Clipping agency in </span>
                      {l.name === "United Arab Emirates" ? "UAE" : l.name}
                    </span>
                    <span className="text-muted transition-[color,translate] duration-300 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden>
                      →
                    </span>
                  </span>
                  <span className="relative mt-4 font-display text-2xl font-bold tracking-tight tabular-nums">
                    {l.stats.tiktok.replace(" million", "M")}
                  </span>
                  <span className="relative text-xs text-muted">TikTok users 18+</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-xs text-muted/70">TikTok ad reach, adults 18+, late 2025. Source: DataReportal, Digital 2026.</p>
      </section>

      <FaqSection items={FAQS} title="Not sure where you fit?" />
      <Cta />
    </>
  );
}
