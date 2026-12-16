import Image from "next/image";
import type { Campaign, Figure, StoryMedia } from "@/content/campaigns";

// Pieces of a case study page beyond plain text: the headline result, stat rows, videos,
// guest or episode cards, and dedicated-page cards. Server components, no client JS:
// videos are plain <video> elements that load nothing until someone presses play.

/** The headline business result, large, in a glowing panel. */
export function Spotlight({ spotlight }: { spotlight: NonNullable<Campaign["spotlight"]> }) {
  return (
    <div className="relative isolate mt-8 max-w-3xl overflow-hidden rounded-2xl border border-accent/30 bg-accent/[0.05] px-6 py-8 shadow-[0_0_40px_rgb(var(--glow)/0.12)] sm:px-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-48 w-2/3 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.25),transparent)]"
      />
      <p className="text-sm text-muted">{spotlight.label}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-4xl leading-none font-bold tracking-tight tabular-nums sm:text-6xl">
        {spotlight.from && (
          <>
            <span className="text-muted">{spotlight.from}</span>
            <svg aria-label="to" viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-accent sm:h-9 sm:w-9" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </>
        )}
        <span>{spotlight.to}</span>
      </p>
      {spotlight.note && <p className="mt-4 max-w-xl leading-relaxed text-fg/75">{spotlight.note}</p>}
    </div>
  );
}

/** A small stat row inside a story section. */
export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <dl className="mt-6 grid grid-cols-2 gap-y-5 rounded-xl border border-line px-5 py-5 sm:grid-cols-4">
      {figures.map((f) => (
        <div key={f.label} className="flex flex-col pr-3">
          <dt className="order-2 mt-1 text-xs text-muted">{f.label}</dt>
          <dd className="order-1 font-display text-lg font-bold tabular-nums sm:text-xl">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function StoryMediaBlock({ media }: { media: StoryMedia }) {
  if (media.kind === "videos") {
    const wide = media.items.filter((v) => v.landscape);
    const tall = media.items.filter((v) => !v.landscape);
    return (
      <div className="mt-8 space-y-6">
        {wide.map((v) => (
          <figure key={v.src}>
            <video
              controls
              playsInline
              preload="none"
              poster={v.poster}
              aria-label={v.label}
              className="aspect-video w-full rounded-2xl border border-line bg-black object-cover"
            >
              <source src={v.src} type="video/mp4" />
            </video>
            <figcaption className="mt-2 text-sm text-muted">{v.label}</figcaption>
          </figure>
        ))}
        {tall.length > 0 && (
          <div className="grid max-w-xl grid-cols-2 gap-4">
            {tall.map((v, i) => (
              <figure key={v.src} className="min-w-0">
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={v.poster}
                  aria-label={`${v.label} ${i + 1}`}
                  className="aspect-[9/16] w-full rounded-2xl border border-line bg-black object-cover"
                >
                  <source src={v.src} type="video/mp4" />
                </video>
                <figcaption className="mt-2 text-sm text-muted">{v.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (media.kind === "people") {
    return (
      <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
        {media.items.map((p) => (
          <li key={p.name} className="min-w-0">
            <Image
              src={p.img}
              alt={`${p.name} episode thumbnail`}
              width={640}
              height={360}
              sizes="(min-width: 640px) 380px, 100vw"
              className="aspect-video w-full rounded-xl border border-line object-cover"
            />
            <p className="mt-3 font-display font-semibold">{p.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.note}</p>
          </li>
        ))}
      </ul>
    );
  }

  // A dedicated page we built: picture, name, follower stats and links to the page.
  return (
    <div className="mt-8 flex flex-col gap-6 rounded-2xl border border-line bg-bg-raised p-5 sm:flex-row sm:items-center sm:p-6">
      <Image
        src={media.img}
        alt={`${media.name} page`}
        width={480}
        height={480}
        sizes="(min-width: 640px) 160px, 100vw"
        className="aspect-square w-full shrink-0 rounded-xl border border-line object-cover sm:w-40"
      />
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl font-bold">{media.name}</p>
        <p className="mt-1 text-sm text-muted">{media.note}</p>
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          {media.stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dt className="order-2 text-xs text-muted">{s.label}</dt>
              <dd className="order-1 font-display text-2xl font-bold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex flex-wrap gap-2">
          {media.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-line px-3 py-1.5 text-sm text-fg/85 transition-colors hover:border-accent hover:text-fg"
            >
              {l.label}
            </a>
          ))}
        </p>
      </div>
    </div>
  );
}
