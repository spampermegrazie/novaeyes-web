"use client";

import { useState } from "react";
import type { WistiaClip } from "@/content/campaigns";

// A video player with a playlist: one big 16:9 stage, every clip as a thumbnail underneath.
// Pressing play or picking a thumbnail loads that clip from Wistia into the stage; until then the
// page only shows our own poster frames, so nothing from Wistia loads on a plain page view.
// The player runs with viewer tracking turned off (doNotTrack).

export function WistiaClips({ clips }: { clips: WistiaClip[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const clip = clips[index];

  const pick = (i: number) => {
    setIndex(i);
    setPlaying(true);
  };

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-black shadow-[0_0_60px_rgb(var(--glow)/0.12)]">
        {playing ? (
          <>
            {/* Vertical clips play in a centred 9:16 frame, with their own poster blurred behind it. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- local poster frame used as a backdrop */}
            {!clip.landscape && <img src={clip.poster} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />}
            <iframe
              key={clip.id}
              src={`https://fast.wistia.net/embed/iframe/${clip.id}?autoPlay=true&doNotTrack=true&playerColor=3b82f6&seo=false`}
              title={`${clip.group}: ${clip.label}`}
              allow="autoplay; fullscreen"
              allowFullScreen
              className={
                clip.landscape
                  ? "absolute inset-0 h-full w-full"
                  : "absolute top-0 left-1/2 aspect-[9/16] h-full -translate-x-1/2 shadow-[0_0_60px_rgb(0_0_0/0.6)]"
              }
            />
          </>
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={`Play: ${clip.group}, ${clip.label}`}>
            {/* eslint-disable @next/next/no-img-element -- local poster frames, swapped for the player on play */}
            {!clip.landscape && <img src={clip.poster} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />}
            <img src={clip.poster} alt="" className={`absolute inset-0 h-full w-full ${clip.landscape ? "object-cover" : "object-contain"}`} />
            {/* eslint-enable @next/next/no-img-element */}
            <span className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent shadow-[0_0_40px_rgb(var(--glow)/0.7)] transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 text-white sm:h-8 sm:w-8" fill="currentColor" aria-hidden>
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
              </svg>
            </span>
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="font-display font-semibold">
          {clip.group} <span className="font-sans font-normal text-muted">{clip.label}</span>
        </p>
        <p className="text-sm text-muted tabular-nums">
          {index + 1} of {clips.length}
        </p>
      </div>

      <ul className="mt-6 grid grid-cols-7 gap-2 sm:gap-3">
        {clips.map((c, i) => {
          const on = i === index;
          return (
            <li key={c.id} className="min-w-0">
              <button
                type="button"
                onClick={() => pick(i)}
                aria-pressed={on}
                aria-label={`Play: ${c.group}, ${c.label}`}
                className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-lg border transition-[opacity,border-color,box-shadow] duration-300 sm:rounded-xl ${
                  on ? "border-accent opacity-100 shadow-[0_0_20px_rgb(var(--glow)/0.45)]" : "border-line opacity-60 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small local poster frame */}
                <img src={c.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/85 to-transparent px-2.5 pt-6 pb-2 text-left text-xs leading-tight text-white sm:block">
                  {c.group}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
