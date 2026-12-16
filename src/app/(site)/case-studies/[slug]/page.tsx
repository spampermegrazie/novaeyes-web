import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cpmText, getCampaign, publicCampaigns, type TagId } from "@/content/campaigns";
import { facts } from "@/content/facts";
import { Cta } from "@/components/cta";
import { Breadcrumb, CONTAINER, Check, Eyebrow, FaqSection, H1_CLASS } from "@/components/page-kit";
import { CountUp } from "@/components/ui/count-up";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/json-ld";
import { CaseCard } from "@/components/campaign-card";
import { CaseTag } from "@/components/case-tag";
import { WistiaClips } from "@/components/wistia-clips";
import { caseGraphics } from "@/components/case-graphics/graphics";

// A case study, kept short: the result up top, one graphic that tells the story, the brief and
// what we did side by side, one closing line, quick answers, and two more case studies.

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
    description: `How NovaEyes delivered ${c.viewsLabel} short-form views for ${c.client}${cpm ? ` at ${cpm} per 1,000 views` : ""}. ${c.highlight}.`,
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
    c.timeframe ? { label: "timeframe", value: c.timeframe } : null,
  ].filter((s): s is { label: string; value: string } => s !== null);
  const exact = c.views % 100_000 !== 0 ? c.views.toLocaleString("en-US") : c.viewsLabel;
  const v = c.visual;
  const portrait = v?.kind === "portrait";
  const fade = portrait
    ? "linear-gradient(to bottom, #000 55%, transparent 95%), linear-gradient(to right, transparent 0%, #000 45%)"
    : "linear-gradient(to right, transparent 0%, #000 50%)";

  const CaseGraphic = caseGraphics[c.slug];
  const top = c.platforms ? [...c.platforms].sort((a, b) => b.views - a.views)[0] : undefined;
  const others = publicCampaigns.filter((o) => o.slug !== c.slug);
  const related = [...others.filter((o) => o.tag === c.tag), ...others.filter((o) => o.tag !== c.tag)].slice(0, 2);
  const tagPage = TAG_PAGE[c.tag];

  // Short answers built only from the campaign's own numbers, so search and AI answers can quote
  // the result in one passage. Nothing here that is not already in campaigns.ts.
  const qa = [
    {
      q: `How many views did the ${c.client} clipping campaign get?`,
      a: `${exact} views${c.clips !== undefined ? ` from ${c.clips.toLocaleString("en-US")} clips` : ""}${c.timeframe ? ` in ${c.timeframe}` : ""}${cpm ? `, at ${cpm} per 1,000 views` : ""}.`,
    },
    ...(c.outcomes.length ? [{ q: `What did the campaign achieve for ${c.client}?`, a: c.outcomes.map((o) => (/[.!?]$/.test(o) ? o : `${o}.`)).join(" ") }] : []),
    ...(top && c.platforms
      ? [
          {
            q: `Which platform worked best for ${c.client}?`,
            a: `${top.name}, with ${top.views.toLocaleString("en-US")} views from ${top.clips.toLocaleString("en-US")} clips, ${Math.round((top.views / c.views) * 100)}% of the total.`,
          },
        ]
      : []),
    { q: "Can NovaEyes run a campaign like this for me?", a: `Yes. ${facts.pricingSummary} ${facts.launchTime}` },
  ];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${c.client} clipping case study: ${c.viewsLabel} views`,
    description: c.summary,
    about: c.client,
    author: { "@id": `${facts.url}/#organization` },
    publisher: { "@id": `${facts.url}/#organization` },
    mainEntityOfPage: `${facts.url}/case-studies/${c.slug}`,
    dateModified: "2026-12-16",
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd data={faqJsonLd(qa)} />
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
                portrait ? "top-10 h-[320px] w-[62%] opacity-40 sm:h-[420px] lg:opacity-80" : "top-40 h-[180px] w-[62%] opacity-[0.14]"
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
            {c.period && <span className="text-sm text-muted">{c.period}</span>}
          </div>
          <h1 className={`mt-5 ${H1_CLASS}`}>{c.client}</h1>
          <p className="mt-10 font-display text-6xl leading-none font-bold tracking-tight tabular-nums sm:text-8xl">
            <CountUp value={exact} />
          </p>
          <p className="mt-3 text-muted">views</p>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-fg/85">{c.summary}</p>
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

        <section aria-label="The brief and what we did" className={`${CONTAINER} border-t border-line py-20 sm:py-24`}>
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <Eyebrow>The brief</Eyebrow>
              <p className="mt-5 text-xl leading-relaxed text-fg/90 sm:text-2xl sm:leading-snug">{c.brief}</p>
            </div>
            <div>
              <Eyebrow>What we did</Eyebrow>
              <p className="mt-5 text-lg leading-relaxed text-muted">{c.approach}</p>
              {c.points && (
                <ul className="mt-6 space-y-3">
                  {c.points.map((p) => (
                    <li key={p} className="flex gap-3 leading-relaxed">
                      <Check />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {c.videos && (
          <section aria-labelledby="clips" className={`${CONTAINER} pb-20 sm:pb-24`}>
            <Eyebrow>Clips</Eyebrow>
            <h2 id="clips" className="mt-4 text-3xl tracking-tight sm:text-4xl">
              From the campaign. <span className="text-muted">Press play.</span>
            </h2>
            <div className="mt-10">
              <WistiaClips clips={c.videos} />
            </div>
          </section>
        )}

        {c.lesson && (
          <section aria-label={c.lesson.heading} className={`${CONTAINER} pb-20 sm:pb-24`}>
            <div className="relative isolate overflow-hidden rounded-3xl border border-line bg-bg-raised px-7 py-10 sm:px-12 sm:py-14">
              <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 -z-10 h-80 w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.16),transparent)]" />
              <Eyebrow>{c.lesson.heading}</Eyebrow>
              <p className="mt-5 max-w-3xl font-display text-2xl leading-snug font-semibold tracking-tight text-balance sm:text-3xl">{c.lesson.text}</p>
            </div>
          </section>
        )}
      </article>

      <FaqSection items={qa} title="Questions." muted={`About the ${c.client} campaign.`} allLink={false} id="questions" />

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
