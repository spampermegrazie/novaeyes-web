"use client";

import { MarketCard } from "@/components/ui/market-card";
import { compact } from "@/lib/dashboard/format";
import type { Unit } from "@/lib/dashboard/series";
import { manrope } from "@/lib/fonts";

/**
 * Verified views as a glowing stat card: the running total over the range, drawn as a line.
 * Hover or drag along it (or use the arrow keys) to read the total on any day; the chip shows how
 * much it grew against the step before.
 */
export function ViewsCard({ points, rangeLabel, unit }: { points: { label: string; value: number }[]; rangeLabel: string; unit: Unit }) {
  if (points.length < 2 || points[points.length - 1].value <= 0) {
    return (
      <div className="flex h-full min-h-56 flex-col justify-between rounded-2xl border border-line bg-bg-raised/40 p-6">
        <p className="font-label text-[9px] tracking-[0.14em] text-muted uppercase">Verified views, {rangeLabel}</p>
        <p className="font-display text-5xl font-bold tracking-tight">0</p>
        <p className="text-sm text-muted">No verified views in this range yet.</p>
      </div>
    );
  }
  // The card treats the first and last values as a lead-in and lead-out past its edges, and keeps the
  // marker clear of the right edge. So: one lead-in point that continues the slope, and enough flat
  // lead-out points that the latest real point sits inside the card where the marker can rest on it.
  const v = points.map((p) => p.value);
  const first = v[0], second = v[1], last = v[v.length - 1];
  const tail = Math.max(1, Math.ceil(v.length * 0.08));
  const data = [first - Math.max(1, second - first) * 0.7, ...v, ...Array.from({ length: tail }, () => last)];
  const latest = v.length; // index of the latest real point in data

  return (
    <div className="relative -mx-3 -my-[3.3%] aspect-[2.11/1] min-w-0">
      <MarketCard
        data={data}
        defaultIndex={latest}
        format={(x) => compact(Math.max(0, Math.round(x)))}
        label={`Verified views, ${rangeLabel}`}
        deltaMode="previous"
        deltaLabel={`on the ${unit} before.`}
        accent="#3b82f6"
        cardColor="#121219"
        textColor="#f2f2f2"
        lineColor="#ffffff"
        upColor="#7cb3ff"
        downColor="#f87171"
        background="transparent"
        grid={false}
        fill={1}
        menu={false}
        font={`${manrope.style.fontFamily}, system-ui, sans-serif`}
        style={{ minHeight: 0 }}
      />
    </div>
  );
}
