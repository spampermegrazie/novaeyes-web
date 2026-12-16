import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cpmText, getCampaign, publicCampaigns } from "@/content/campaigns";
import { Cta } from "@/components/cta";
import { Breadcrumb, H1_CLASS, Rule } from "@/components/page-kit";
import { CountUp } from "@/components/ui/count-up";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/json-ld";
import { facts } from "@/content/facts";
import { CampaignCard } from "@/components/campaign-card";
import { Figures, Spotlight, StoryMediaBlock } from "@/components/case-study-media";
import Link from "next/link";

// Where each kind of campaign is explained in full.
const VERTICAL_PAGE: Partial<Record<string, { href: string; label: string }>> = {
  "combat-sports": { href: "/combat-sports-clipping", label: "combat sports clipping" },
  music: { href: "/music-clipping", label: "music clipping" },
  podcast: { href: "/podcast-clipping", label: "podcast clipping" },
};

const pct = (part: number, whole: number) => Math.round((part / whole) * 100);
const millions = (n: number) => `${(n / 1_000_000).toFixed(2)}M`;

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
    cpm ? { label: "Per 1,000 views", value: cpm } : null,
    c.clips !== undefined ? { label: "Clips", value: c.clips.toLocaleString("en-US") } : null,
    c.timeframe ? { label: "Timeframe", value: c.timeframe } : null,
    c.engagementPct !== undefined ? { label: "Engagement", value: `${c.engagementPct}%` } : null,
  ].filter((s): s is { label: string; value: string } => s !== null);
  const exact = c.views % 100_000 !== 0 ? c.views.toLocaleString("en-US") : c.viewsLabel;
  const v = c.visual;
  const fade =
    v?.kind === "portrait"
      ? "linear-gradient(to bottom, #000 55%, transparent 95%), linear-gradient(to right, transparent 0%, #000 45%)"
      : "linear-gradient(to right, transparent 0%, #000 50%)";

  const top = c.platforms ? [...c.platforms].sort((a, b) => b.views - a.views)[0] : undefined;
  const others = publicCampaigns.filter((o) => o.slug !== c.slug);
  const related = [...others.filter((o) => o.vertical === c.vertical), ...others.filter((o) => o.vertical !== c.vertical)].slice(0, 3);
  const vertical = VERTICAL_PAGE[c.vertical];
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

  // Short answers built only from the campaign's own numbers, so search and AI answers can quote
  // the result in one passage. Nothing here that is not already in campaigns.ts.
  const outcomeText = c.outcomes.map((o) => (/[.!?]$/.test(o) ? o : `${o}.`)).join(" ");
  const qa = [
    {
      q: `How many views did the ${c.client} clipping campaign get?`,
      a: `${exact} views${c.clips !== undefined ? ` from ${c.clips.toLocaleString("en-US")} clips` : ""}${c.timeframe ? ` in ${c.timeframe}` : ""}${cpm ? `, at ${cpm} per 1,000 views` : ""}.`,
    },
    ...(c.outcomes.length ? [{ q: `What did the campaign achieve for ${c.client}?`, a: outcomeText }] : []),
    ...(top && c.platforms
      ? [
          {
            q: `Which platform worked best for ${c.client}?`,
            a: `${top.name}, with ${top.views.toLocaleString("en-US")} views from ${top.clips.toLocaleString("en-US")} clips, ${pct(top.views, c.views)}% of the total.`,
          },
        ]
      : []),
    {
      q: `Can NovaEyes run a campaign like this for me?`,
      a: `Yes. ${facts.pricingSummary} ${facts.launchTime}`,
    },
  ];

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
        <header className="relative isolate mx-auto max-w-6xl px-6 pt-16 pb-16 sm:px-10 lg:px-12 lg:pt-20">
          {v && (
            <div
              aria-hidden
              className={`pointer-events-none absolute right-6 -z-10 sm:right-10 lg:right-12 ${
                v.kind === "portrait" ? "top-10 h-[300px] w-[60%] opacity-40 sm:h-[380px] lg:opacity-75" : "top-36 h-[180px] w-[60%] opacity-[0.13]"
              }`}
              style={{ maskImage: fade, WebkitMaskImage: fade, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
            >
              <Image
                src={v.src}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 560px, 60vw"
                className={v.kind === "portrait" ? "object-contain object-right-bottom" : "object-contain object-right drop-shadow-[0_0_40px_rgb(59_130_246/0.6)]"}
              />
            </div>
          )}
          <Breadcrumb items={[{ name: "Home", href: "/" }, { name: "Case studies", href: "/case-studies" }, { name: c.client }]} />
          <p className="mt-8 font-label text-[10px] tracking-[0.14em] text-accent uppercase">{c.category}</p>
          <h1 className={`mt-3 ${H1_CLASS}`}>{c.client}</h1>
          <p className="mt-10 font-display text-5xl leading-none font-bold tracking-tight sm:text-7xl lg:text-8xl">
            <CountUp value={exact} />
          </p>
          <p className="mt-3 font-label text-[10px] tracking-[0.14em] text-muted uppercase">Views</p>
          <p className="mt-10 max-w-2xl text-lg leading-relaxed text-muted">{c.summary}</p>
        </header>

        <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-12">
          {stats.length > 0 && (
            <dl className={`grid grid-cols-2 gap-y-6 border-y border-line py-6 ${stats.length > 3 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col pr-3">
                  <dt className="order-2 mt-1 font-label text-[9px] tracking-[0.12em] text-muted uppercase">{s.label}</dt>
                  <dd className="order-1 font-display text-xl font-bold tabular-nums sm:text-3xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-3 text-sm text-muted">
            {c.period ? `${c.period}. ` : ""}
            {c.source}
          </p>
          {c.spotlight ? (
            <Spotlight spotlight={c.spotlight} />
          ) : (
            <p className="mt-6 flex max-w-2xl gap-3 text-lg leading-relaxed">
              <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--glow))]" />
              {c.highlight}
            </p>
          )}

          <section aria-labelledby="in-short" className="mt-16">
            <h2 id="in-short" className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">
              The {c.client} campaign in short
            </h2>
            <dl className="mt-6 grid grid-cols-1 gap-10 md:grid-cols-3">
              {qa.map((x, i) => (
                <div key={x.q} className="min-w-0">
                  <Rule on={i === 0} />
                  <dt className="mt-5 font-display font-semibold">{x.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted">{x.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          {c.platforms && (
            <section aria-labelledby="platforms" className="mt-16 max-w-3xl">
              <h2 id="platforms" className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">
                Views by platform
              </h2>
              <ul className="mt-6 space-y-5">
                {[...c.platforms]
                  .sort((a, b) => b.views - a.views)
                  .map((p) => (
                    <li key={p.name}>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-display font-semibold">{p.name}</span>
                        <span className="text-sm text-muted tabular-nums">
                          {millions(p.views)} views, {p.clips.toLocaleString("en-US")} clips, {pct(p.views, c.views)}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-accent shadow-[0_0_10px_rgb(var(--glow)/0.5)]"
                          style={{ width: `${Math.max(1, (p.views / c.views) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          )}

          {c.story ? (
            <div className="max-w-3xl py-10">
              {c.story.map((section) => (
                <section key={section.heading} className="py-8">
                  <h2 className="flex items-center gap-4 text-2xl tracking-tight sm:text-3xl">
                    {section.step !== undefined && (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-accent/10 font-display text-base font-semibold text-accent shadow-[0_0_16px_rgb(var(--glow)/0.25)]">
                        <span className="sr-only">Step </span>
                        {section.step}
                      </span>
                    )}
                    {section.heading}
                  </h2>
                  {section.body?.map((p) => (
                    <p key={p} className="mt-4 text-lg leading-relaxed text-muted">
                      {p}
                    </p>
                  ))}
                  {section.points && (
                    <ul className="mt-5 space-y-3">
                      {section.points.map((p) => (
                        <li key={p} className="flex gap-3 text-lg leading-relaxed">
                          <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.figures && <Figures figures={section.figures} />}
                  {section.media && <StoryMediaBlock media={section.media} />}
                </section>
              ))}
            </div>
          ) : (
            c.outcomes.length > 1 && (
              <ul className="max-w-3xl space-y-3 py-12">
                {c.outcomes.slice(1).map((o) => (
                  <li key={o} className="flex gap-3 text-lg leading-relaxed">
                    <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {o}
                  </li>
                ))}
              </ul>
            )
          )}
        </div>
      </article>

      <section aria-labelledby="more" className="mx-auto max-w-6xl px-6 pb-24 sm:px-10 lg:px-12">
        <div className="flex flex-col gap-3 border-t border-line pt-12 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="more" className="text-2xl tracking-tight sm:text-3xl">
            More case studies
          </h2>
          {vertical ? (
            <Link href={vertical.href} className="font-display text-sm font-semibold text-accent hover:text-fg">
              How we run {vertical.label} campaigns
            </Link>
          ) : (
            <Link href="/case-studies" className="font-display text-sm font-semibold text-accent hover:text-fg">
              All case studies
            </Link>
          )}
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-3">
          {related.map((r, i) => (
            <li key={r.slug} className="min-w-0">
              <CampaignCard campaign={r} first={i === 0} />
            </li>
          ))}
        </ul>
      </section>
      <Cta />
    </>
  );
}
