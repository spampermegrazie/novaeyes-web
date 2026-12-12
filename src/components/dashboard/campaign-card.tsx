import type { CampaignRollup } from "@/lib/dashboard/data";
import { cpm as cpmOf } from "@/lib/dashboard/cpm";
import { compact, cpmLabel, full, money, pct } from "@/lib/dashboard/format";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand";
import { TILE } from "./styles";
import { Meter, Pill } from "./ui";
import { Odometer } from "@/components/ui/odometer";

// One campaign, all-time: views against the goal, spend against the budget, CPM against the target.
// CPM stays on approved views: that is what the spend pays for.
export function CampaignCard({ c, symbol }: { c: CampaignRollup; symbol: string }) {
  const cpm = cpmOf(c.spend, c.verified_views);
  const efficient = cpm !== null && c.target_cpm > 0 ? cpm <= c.target_cpm : null;

  return (
    <article className={`${TILE} flex h-full min-w-0 flex-col overflow-hidden`}>
      <div className="relative m-2 mb-0 aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-white/[0.04]">
        {c.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg viewBox={MARK_VIEWBOX} className="h-5 w-auto opacity-25" aria-hidden>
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
        <h3 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-balance">{c.name}</h3>
        {c.manual && <p className="mt-1 text-[13px] text-muted">Totals entered by hand, no clip-level data.</p>}

        <div className="mt-5 space-y-4">
          {c.goal_views > 0 ? (
            <Meter label="Views" value={compact(c.views)} of={compact(c.goal_views)} pctValue={pct(c.views, c.goal_views)} />
          ) : (
            <Line label="Views" value={compact(c.views)} note="No goal set" />
          )}
          {c.budget > 0 ? (
            <Meter label="Spend" value={money(c.spend, symbol)} of={money(c.budget, symbol)} pctValue={pct(c.spend, c.budget)} tone={c.spend > c.budget ? "warn" : "muted"} />
          ) : (
            <Line label="Spend" value={money(c.spend, symbol)} note="No budget set" />
          )}
          {c.goal_clips > 0 && <Meter label="Clips" value={full(c.clips)} of={full(c.goal_clips)} pctValue={pct(c.clips, c.goal_clips)} tone="muted" />}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-[13px]">
          <span className="text-muted">
            CPM <Odometer value={cpmLabel(cpm, symbol)} className="font-display text-[15px] font-semibold text-fg" />
            {c.target_cpm > 0 && <span>, target {cpmLabel(c.target_cpm, symbol)}</span>}
          </span>
          {efficient !== null && <Pill on={efficient}>{efficient ? "On target" : "Above target"}</Pill>}
        </div>
        {!c.manual && c.views > c.verified_views && (
          <p className="mt-2 text-[13px] text-muted">
            {compact(c.verified_views)} approved
            {c.pending_views > 0 ? `, ${compact(c.pending_views)} pending review` : ""}
            {c.rejected_views > 0 ? `, ${compact(c.rejected_views)} rejected` : ""}
          </p>
        )}
      </div>
    </article>
  );
}

function Line({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[13px]">
      <span className="text-muted">{label}</span>
      <span>
        <Odometer value={value} className="font-display font-semibold" />
        <span className="ml-2 text-muted">{note}</span>
      </span>
    </div>
  );
}
