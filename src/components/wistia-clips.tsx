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
    <figure className="min-w-0">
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
      <figcaption className="mt-2 text-sm text-muted">{clip.label}</figcaption>
    </figure>
  );
}

export function WistiaClips({ clips }: { clips: WistiaClip[] }) {
  const wide = clips.filter((c) => c.landscape);
  const tall = clips.filter((c) => !c.landscape);
  return (
    <div className="mt-8 space-y-6">
      {wide.map((c) => (
        <Clip key={c.id} clip={c} />
      ))}
      {tall.length > 0 && (
        <div className="grid max-w-xl grid-cols-2 gap-4">
          {tall.map((c) => (
            <Clip key={c.id} clip={c} />
          ))}
        </div>
      )}
    </div>
  );
}
