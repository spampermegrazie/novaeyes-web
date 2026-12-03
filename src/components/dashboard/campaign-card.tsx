import type { CampaignRollup } from "@/lib/dashboard/data";
import { cpm as cpmOf } from "@/lib/dashboard/cpm";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand";
import { Meter, Pill } from "./ui";

// One campaign, all-time: verified views against the goal, spend against the budget, CPM against the target.
export function CampaignCard({ c, symbol }: { c: CampaignRollup; symbol: string }) {
  const cpm = cpmOf(c.spend, c.verified_views);
  const efficient = cpm !== null && c.target_cpm > 0 ? cpm <= c.target_cpm : null;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-bg-raised/30">
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-[radial-gradient(70%_80%_at_50%_0%,rgb(var(--glow)/0.16),transparent)]">
        {c.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg viewBox={MARK_VIEWBOX} className="h-5 w-auto opacity-30" aria-hidden>
              <path fillRule="evenodd" d={MARK_PATH} fill="var(--fg)" />
            </svg>
          </div>
        )}
        <span className="absolute top-3 left-3">
          <Pill on={c.is_active} overlay>
            {c.is_active ? "Live" : "Ended"}
          </Pill>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold tracking-tight text-balance">{c.name}</h3>
        {c.manual && <p className="mt-1 text-xs text-muted">Totals entered by hand, no clip-level data.</p>}

        <div className="mt-5 space-y-4">
          {c.goal_views > 0 ? (
            <Meter label="Verified views" value={compact(c.verified_views)} of={compact(c.goal_views)} pctValue={pct(c.verified_views, c.goal_views)} />
          ) : (
            <Line label="Verified views" value={compact(c.verified_views)} note="No goal set" />
          )}
          {c.budget > 0 ? (
            <Meter label="Spend" value={money(c.spend, symbol)} of={money(c.budget, symbol)} pctValue={pct(c.spend, c.budget)} tone={c.spend > c.budget ? "warn" : "muted"} />
          ) : (
            <Line label="Spend" value={money(c.spend, symbol)} note="No budget set" />
          )}
          {c.goal_clips > 0 && <Meter label="Clips" value={full(c.clips)} of={full(c.goal_clips)} pctValue={pct(c.clips, c.goal_clips)} tone="muted" />}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs">
          <span className="text-muted">
            CPM <span className="font-display text-sm font-semibold text-fg tabular-nums">{cpmLabel(cpm, symbol)}</span>
            {c.target_cpm > 0 && <span> · target {cpmLabel(c.target_cpm, symbol)}</span>}
          </span>
          {efficient !== null && <Pill on={efficient}>{efficient ? "Efficient" : "Above target"}</Pill>}
        </div>
        {!c.manual && (c.pending_views > 0 || c.submissions > c.clips) && (
          <p className="mt-3 text-xs text-muted">
            {full(c.submissions)} submitted
            {c.pending_views > 0 ? `, ${compact(c.pending_views)} views waiting for review` : ""}
          </p>
        )}
      </div>
    </article>
  );
}

function Line({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="text-muted">{label}</span>
      <span>
        <span className="font-semibold tabular-nums">{value}</span>
        <span className="ml-2 text-muted">{note}</span>
      </span>
    </div>
  );
}
