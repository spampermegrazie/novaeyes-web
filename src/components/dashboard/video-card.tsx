"use client";

import { retryVideo } from "@/app/app/admin/client/[id]/actions";
import type { Submission } from "@/lib/dashboard/client-data";
import { compact, money } from "@/lib/dashboard/format";
import { siInstagram, siTiktok, siYoutubeshorts } from "simple-icons";
import { ActionButton } from "./forms";
import { StatusDot, statusLabel } from "./status";
import { Odometer } from "@/components/ui/odometer";

const PLATFORM: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };
const LOGO: Record<string, string> = { tiktok: siTiktok.path, instagram: siInstagram.path, youtube: siYoutubeshorts.path };

/**
 * One clip in the grid: the downloaded video when we have it, otherwise a way to open or re-fetch it.
 * portal: the client's view, without the per-clip payout or the re-fetch button.
 */
export function VideoCard({ s, symbol, canFetch = true, portal = false }: { s: Submission; symbol: string; canFetch?: boolean; portal?: boolean }) {
  const ready = !!s.video_url;
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
      <div className="relative aspect-[9/16] bg-bg">
        {ready ? (
          <video src={s.video_url!} poster={s.thumbnail_url ?? undefined} controls preload="none" playsInline className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
            {s.thumbnail_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.thumbnail_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
            )}
            {portal ? (
              <a href={s.link} target="_blank" rel="noreferrer" className="relative flex flex-col items-center gap-3 text-[13px] text-muted transition-colors hover:text-fg">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.08] backdrop-blur">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                    <path d={LOGO[s.platform] ?? siTiktok.path} fill="currentColor" />
                  </svg>
                </span>
                Watch on {PLATFORM[s.platform] ?? "the platform"}
              </a>
            ) : (
              <p className="relative text-xs text-muted">
                {s.video_status === "failed" ? "Download failed" : s.video_status ? "Downloading" : canFetch ? "Not downloaded" : "Video downloads are off"}
              </p>
            )}
            {!portal && canFetch && s.video_key && (s.video_status === "failed" || !s.video_status) && (
              <span className="relative">
                <ActionButton action={retryVideo.bind(null, s.video_key)} pendingLabel="Queuing" className="rounded-full bg-white/[0.1] px-3 py-1.5 font-display text-[12px] font-semibold backdrop-blur hover:bg-white/[0.15]">
                  Retry download
                </ActionButton>
              </span>
            )}
          </div>
        )}
      </div>
      <div className="space-y-2 p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <Odometer value={compact(s.views)} className="font-display text-lg font-bold" />
          <a href={s.link} target="_blank" rel="noreferrer" className="text-[11px] text-muted transition-colors hover:text-accent">
            {PLATFORM[s.platform] ?? s.platform} ↗
          </a>
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <StatusDot status={s.status} />
          {statusLabel(s.status)}
          {!portal && s.paid > 0 && <Odometer value={money(s.paid, symbol)} className="ml-auto" />}
        </p>
        <p className="truncate text-[11px] text-muted/80" title={s.campaign_name}>
          {s.campaign_name} · {new Date(s.posted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        </p>
      </div>
    </article>
  );
}
