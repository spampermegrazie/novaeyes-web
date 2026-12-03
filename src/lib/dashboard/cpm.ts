/** Cost per 1,000 verified views. Null when there are no verified views yet. Safe on client and server. */
export function cpm(spend: number, verifiedViews: number) {
  return verifiedViews > 0 ? spend / (verifiedViews / 1000) : null;
}
