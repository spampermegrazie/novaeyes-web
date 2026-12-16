import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cpmText, getCampaign, publicCampaigns, type TagId } from "@/content/campaigns";
import { facts } from "@/content/facts";
import { Cta } from "@/components/cta";
import { Breadcrumb, CONTAINER, Eyebrow, H1_CLASS } from "@/components/page-kit";
import { CountUp } from "@/components/ui/count-up";
import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { CaseCard } from "@/components/campaign-card";
import { CaseTag, LiveChip } from "@/components/case-tag";
import { WistiaClips } from "@/components/wistia-clips";
import { caseGraphics } from "@/components/case-graphics/graphics";

// A case study, told the way a strategist would: the result up top, one graphic that shows it,
// then the challenge, our read of it, the play and the outcome. Two more case studies after.

// Where each kind of campaign is explained in full.
const TAG_PAGE: Partial<Record<TagId, { href: string; label: string }>> = {
  "combat-sports": { href: "/combat-sports-clipping", label: "How we run combat sports campaigns" },
  music: { href: "/music-clipping", label: "How we run music campaigns" },
  podcast: { href: "/podcast-clipping", label: "How we run podcast campaigns" },
};

// Unknown slugs fall through to notFound() below.
export function generateStaticParams() {
  return publicCampaigns.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const c = getCampaign(slug);
  if (!c) return {};
  const cpm = cpmText(c);
  return {
    title: `${c.client} Clipping Case Study: ${c.viewsLabel} Views`,
    description: `${c.ongoing ? "Ongoing: how NovaEyes is delivering" : "How NovaEyes delivered"} ${c.viewsLabel} short-form views for ${c.client}${cpm ? ` at ${cpm} per 1,000 views` : ""}. ${c.highlight}.`,
    alternates: { canonical: `/case-studies/${c.slug}` },
  };
}

export default async function CaseStudy(props: PageProps<"/case-studies/[slug]">) {
  const { slug } = await props.params;
  const c = getCampaign(slug);
  if (!c) notFound();

  const cpm = cpmText(c);
  const stats = [
    cpm ? { label: "per 1,000 views", value: cpm } : null,
    c.clips !== undefined ? { label: "clips", value: c.clips.toLocaleString("en-US") } : null,
    c.timeframe && !c.ongoing ? { label: "timeframe", value: c.timeframe } : null,
    c.ongoing && c.engagementPct !== undefined ? { label: "engagement", value: `${c.engagementPct}%` } : null,
  ].filter((s): s is { label: string; value: string } => s !== null);
  const exact = c.views % 100_000 !== 0 ? c.views.toLocaleString("en-US") : c.viewsLabel;
  const v = c.visual;
  const portrait = v?.kind === "portrait";
  const fade = portrait
    ? "linear-gradient(to bottom, #000 55%, transparent 95%), linear-gradient(to right, transparent 0%, #000 45%)"
    : "linear-gradient(to right, transparent 0%, #000 50%)";

  const CaseGraphic = caseGraphics[c.slug];
  const others = publicCampaigns.filter((o) => o.slug !== c.slug);
  const related = [...others.filter((o) => o.tag === c.tag), ...others.filter((o) => o.tag !== c.tag)].slice(0, 2);
  const tagPage = TAG_PAGE[c.tag];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${c.client} clipping case study: ${c.viewsLabel} views`,
    description: `${c.headline} ${c.outcome}`,
    about: c.client,
    author: { "@id": `${facts.url}/#organization` },
    publisher: { "@id": `${facts.url}/#organization` },
    mainEntityOfPage: `${facts.url}/case-studies/${c.slug}`,
    dateModified: "2026-12-16",
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Case studies", path: "/case-studies" },
          { name: c.client, path: `/case-studies/${c.slug}` },
        ])}
      />
      <article>
        {/* The result, like the homepage results panel: the client in the glow, the views counting up. */}
        <header className={`relative isolate ${CONTAINER} pt-16 pb-8 lg:pt-20`}>
          {v && (
            <div
              aria-hidden
              className={`pointer-events-none absolute right-6 -z-10 sm:right-10 lg:right-12 ${
                portrait ? "top-10 h-[320px] w-[62%] opacity-40 sm:h-[420px] lg:opacity-80" : "top-44 h-[120px] w-[55%] opacity-[0.12] sm:top-36 sm:h-[150px] lg:w-[40%]"
              }`}
              style={{ maskImage: fade, WebkitMaskImage: fade, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
            >
              <Image
                src={v.src}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 600px, 62vw"
                className={portrait ? "object-contain object-right-bottom" : "object-contain object-right drop-shadow-[0_0_40px_rgb(59_130_246/0.6)]"}
              />
            </div>
          )}
          <Breadcrumb items={[{ name: "Home", href: "/" }, { name: "Case studies", href: "/case-studies" }, { name: c.client }]} />
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CaseTag tag={c.tag} />
            {c.ongoing && <LiveChip />}
            {c.period && <span className="text-sm text-muted">{c.period}</span>}
          </div>
          <h1 className={`mt-5 ${H1_CLASS}`}>{c.client}</h1>
          <p className="mt-5 max-w-2xl font-display text-xl leading-snug font-semibold tracking-tight text-balance text-fg/80 sm:text-2xl">{c.headline}</p>
          <p className="mt-12 font-display text-6xl leading-none font-bold tracking-tight tabular-nums sm:text-8xl">
            <CountUp value={exact} />
          </p>
          <p className="mt-3 text-muted">{c.ongoing ? "views so far" : "views"}</p>
          {stats.length > 0 && (
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="order-2 mt-1 text-sm text-muted">{s.label}</dt>
                  <dd className="order-1 font-display text-2xl font-bold tabular-nums sm:text-3xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>

        {CaseGraphic && <CaseGraphic />}

        <section aria-label="How the campaign worked" className={`${CONTAINER} pb-20 sm:pb-24`}>
          <dl className="border-t border-line">
            {[
              { label: "The challenge", body: c.challenge },
              { label: "Our read", body: c.read, lead: true },
              { label: "The play", body: c.play, points: c.playPoints },
              { label: c.ongoing ? "So far" : "The outcome", body: c.outcome },
              ...(c.next ? [{ label: c.ongoing ? "Coming up" : "Next time", body: c.next }] : []),
            ].map((row) => (
              <div key={row.label} className="grid grid-cols-1 gap-3 border-b border-line py-10 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-12 md:py-12">
                <dt className={`font-display text-sm font-semibold ${row.lead ? "text-accent" : "text-muted"}`}>{row.label}</dt>
                <dd className="max-w-3xl">
                  <p className={row.lead ? "font-display text-2xl leading-snug font-semibold tracking-tight text-balance sm:text-3xl" : "text-lg leading-relaxed text-fg/80"}>
                    {row.body}
                  </p>
                  {row.points && (
                    <ul className="mt-5 space-y-2.5">
                      {row.points.map((p) => (
                        <li key={p} className="flex gap-3 leading-relaxed text-fg/80">
                          <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {c.videos && (
          <section aria-labelledby="clips" className={`${CONTAINER} pb-20 sm:pb-24`}>
            <Eyebrow>Clips</Eyebrow>
            <h2 id="clips" className="mt-4 text-3xl tracking-tight sm:text-4xl">
              From the campaign. <span className="text-muted">Pick a clip to play it.</span>
            </h2>
            <div className="mt-10">
              <WistiaClips clips={c.videos} />
            </div>
          </section>
        )}

      </article>

      <section aria-labelledby="more" className={`${CONTAINER} pt-8 pb-24`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="more" className="text-3xl tracking-tight sm:text-4xl">
            More case studies.
          </h2>
          <Link href={tagPage?.href ?? "/case-studies"} className="font-display text-sm font-semibold text-accent hover:text-fg">
            {tagPage?.label ?? "All case studies"}
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {related.map((r) => (
            <li key={r.slug} className="min-w-0">
              <CaseCard campaign={r} as="h3" />
            </li>
          ))}
        </ul>
      </section>
      <Cta />
    </>
  );
}
