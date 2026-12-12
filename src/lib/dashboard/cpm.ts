/** Cost per 1,000 verified views. Null when there are no verified views yet. Safe on client and server. */
export function cpm(spend: number, verifiedViews: number) {
  return verifiedViews > 0 ? spend / (verifiedViews / 1000) : null;
}

/** The CPM a campaign is measured against: its own target, else the client's CPM goal. 0 when neither is set. */
export function targetOf(c: { target_cpm: number; goal_cpm?: number }) {
  return c.target_cpm > 0 ? c.target_cpm : (c.goal_cpm ?? 0);
}

/**
 * One target for several campaigns: each campaign's target weighted by its approved views (what the CPM
 * itself is weighted by). Campaigns without a target are left out. Null when none has one.
 */
export function blendedTarget(rows: { target_cpm: number; goal_cpm?: number; verified_views: number }[]) {
  const set = rows.filter((r) => targetOf(r) > 0);
  if (set.length === 0) return null;
  const views = set.reduce((s, r) => s + r.verified_views, 0);
  if (views <= 0) return set.reduce((s, r) => s + targetOf(r), 0) / set.length;
  return set.reduce((s, r) => s + targetOf(r) * r.verified_views, 0) / views;
}

/** How far a CPM sits from its target, in percent of the target: negative is under (better). */
export function vsTarget(cpm: number | null, target: number | null) {
  if (cpm === null || !target || target <= 0) return null;
  const diff = ((cpm - target) / target) * 100;
  return { diff, under: diff <= 0 };
}
