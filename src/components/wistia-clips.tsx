"use client";

import { useState } from "react";
import type { WistiaClip } from "@/content/campaigns";

// Wistia embeds that load only when someone presses play. Until then the page shows our own
// poster frame, so nothing from Wistia loads on a plain page view. The player runs with viewer
// tracking turned off (doNotTrack). Media ids come from the NovaEyes Wistia account.

function Clip({ clip }: { clip: WistiaClip }) {
  const [playing, setPlaying] = useState(false);
  const shape = clip.landscape ? "aspect-video" : "aspect-[9/16]";
  return (
    <figure className={`shrink-0 snap-start ${clip.landscape ? "w-[19rem] sm:w-[30rem]" : "w-44 sm:w-56"}`}>
      <div className={`relative ${shape} w-full overflow-hidden rounded-2xl border border-line bg-black`}>
        {playing ? (
          <iframe
            src={`https://fast.wistia.net/embed/iframe/${clip.id}?autoPlay=true&doNotTrack=true&playerColor=3b82f6&seo=false`}
            title={clip.label}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Play: ${clip.label}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- small local poster, swapped for the player on click */}
            <img src={clip.poster} alt="" loading="lazy" className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
            <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent shadow-[0_0_30px_rgb(var(--glow)/0.6)] transition-transform group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 text-white" fill="currentColor" aria-hidden>
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-sm leading-snug text-muted">{clip.label}</figcaption>
    </figure>
  );
}

export function WistiaClips({ clips }: { clips: WistiaClip[] }) {
  // One row that scrolls sideways: the trailer first, then the vertical clips.
  const ordered = [...clips.filter((c) => c.landscape), ...clips.filter((c) => !c.landscape)];
  return (
    <div className="-mx-6 flex snap-x scroll-px-6 items-start gap-4 overflow-x-auto px-6 pb-4 sm:-mx-10 sm:scroll-px-10 sm:px-10 lg:-mx-12 lg:scroll-px-12 lg:px-12">
      {ordered.map((c) => (
        <Clip key={c.id} clip={c} />
      ))}
    </div>
  );
}
