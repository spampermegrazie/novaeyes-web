"use client";

import { retryVideo } from "@/app/app/admin/client/[id]/actions";
import type { Submission } from "@/lib/dashboard/client-data";
import { compact, money } from "@/lib/dashboard/format";
import { ActionButton } from "./forms";
import { StatusDot, statusLabel } from "./status";

const PLATFORM: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

/** One clip in the grid: the downloaded video when we have it, otherwise a way to open or re-fetch it. */
export function VideoCard({ s, symbol, canFetch = true }: { s: Submission; symbol: string; canFetch?: boolean }) {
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
            <p className="relative text-xs text-muted">
              {s.video_status === "failed" ? "Download failed" : s.video_status ? "Downloading" : canFetch ? "Not downloaded" : "Video downloads are off"}
            </p>
            {canFetch && s.video_key && (s.video_status === "failed" || !s.video_status) && (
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
          <span className="font-display text-lg font-bold tabular-nums">{compact(s.views)}</span>
          <a href={s.link} target="_blank" rel="noreferrer" className="text-[11px] text-muted transition-colors hover:text-accent">
            {PLATFORM[s.platform] ?? s.platform} ↗
          </a>
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <StatusDot status={s.status} />
          {statusLabel(s.status)}
          {s.paid > 0 && <span className="ml-auto tabular-nums">{money(s.paid, symbol)}</span>}
        </p>
        <p className="truncate text-[11px] text-muted/80" title={s.campaign_name}>
          {s.campaign_name} · {new Date(s.posted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        </p>
      </div>
    </article>
  );
}
