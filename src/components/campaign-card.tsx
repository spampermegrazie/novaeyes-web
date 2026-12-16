import Link from "next/link";
import { cpmText, type Campaign } from "@/content/campaigns";
import { CaseTag, LiveChip } from "./case-tag";
import { ClientVisual } from "./client-visual";

// A case study as a big card: the client's portrait or logo in the glow, the tag, the views,
// one result line. Two to a row on the case studies page.
export function CaseCard({ campaign: c, as: Heading = "h2", wide = false }: { campaign: Campaign; as?: "h2" | "h3"; wide?: boolean }) {
  const v = c.visual;
  const portrait = v?.kind === "portrait";
  const fade = portrait
    ? "linear-gradient(to bottom, #000 60%, transparent 98%), linear-gradient(to right, transparent 0%, #000 55%)"
    : "linear-gradient(to right, transparent 0%, #000 45%)";
  const cpm = cpmText(c);
  const facts = [cpm ? `${cpm} per 1,000 views` : null, c.clips !== undefined ? `${c.clips.toLocaleString("en-US")} clips` : null, c.timeframe ?? null].filter(
    Boolean,
  ) as string[];
  return (
    <Link
      href={`/case-studies/${c.slug}`}
      className="group relative isolate flex min-h-[23rem] flex-col overflow-hidden rounded-3xl border border-line bg-bg-raised p-7 transition-[border-color,box-shadow] duration-300 hover:border-accent/40 hover:shadow-[0_0_50px_rgb(var(--glow)/0.12)] sm:min-h-[26rem] sm:p-9"
    >
      <div aria-hidden className="pointer-events-none absolute -top-32 -right-20 -z-20 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.18),transparent)]" />
      {v && (
        <ClientVisual
          visual={v}
          fade={fade}
          sizes="(min-width: 768px) 360px, 60vw"
          box={`transition-[scale,opacity] duration-700 group-hover:scale-[1.03] ${
            portrait
              ? `right-0 bottom-0 h-[82%] opacity-45 group-hover:opacity-75 sm:opacity-60 ${wide ? "w-[62%] md:h-[100%] md:w-[46%]" : "w-[62%]"}`
              : "top-20 right-7 h-36 w-[58%] opacity-[0.18] group-hover:opacity-30 sm:right-9"
          }`}
          glow={`transition-opacity duration-700 opacity-70 group-hover:opacity-100 ${
            portrait ? `-right-[12%] -bottom-[18%] h-[105%] ${wide ? "w-[80%] md:w-[60%]" : "w-[80%]"}` : "top-4 -right-[6%] h-64 w-[70%]"
          }`}
        />
      )}
      <div className="flex items-center gap-3">
        <CaseTag tag={c.tag} />
        {c.ongoing && <LiveChip />}
      </div>
      <Heading className="mt-5 font-display text-2xl font-semibold transition-colors group-hover:text-accent">{c.client}</Heading>
      <p className={`mt-auto pt-12 font-display font-bold tracking-tight tabular-nums ${wide ? "text-6xl sm:text-8xl" : "text-6xl sm:text-7xl"}`}>{c.viewsLabel}</p>
      <p className="mt-1 text-sm text-muted">{c.ongoing ? "views so far" : "views"}</p>
      <p className="mt-5 max-w-[19rem] leading-relaxed text-fg/85">{c.highlight}</p>
      <p className="mt-3 text-sm text-muted">{facts.join(", ")}</p>
    </Link>
  );
}
