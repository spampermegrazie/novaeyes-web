// Clipping benchmarks: totals across every campaign in the NovaEyes dashboard database
// (Oktagon 94, Ahmed Amwell, Family Ties, Sparkle, Dardan and Meta-Klage), checked Dec 16, 2026.
// Deleted clips are left out. Clients other than the published case studies are never named here.
// To refresh: recount these totals from content_items in the dashboard database and update every number below.

export const benchmarks = {
  asOf: "December 2026",
  asOfIso: "2026-12-16",
  campaigns: 6,
  period: "March to December 2026",
  clips: 10_550,
  views: 46_848_592,
  engagement: 1_468_795,
  avgViewsPerClip: 4_441,
  medianViewsPerClip: 278,
  zeroViewClips: 524,
  // Share of all views from the best 10% and 1% of clips, overall and the range per campaign.
  top10Share: 82.6,
  top10Range: [60, 90] as const,
  top1Share: 53.4,
  top1Range: [18, 69] as const,
  // Clips that were approved and earned a payout, and the views from clips that never did.
  paidClips: 1_187,
  unpaidViews: 19_233_204,
  platforms: [
    { name: "YouTube Shorts", clips: 4_455, views: 21_183_022, avg: 4_755, median: 501, engagement: 309_390 },
    { name: "Instagram Reels", clips: 2_636, views: 13_495_495, avg: 5_120, median: 164, engagement: 416_709 },
    { name: "TikTok", clips: 3_459, views: 12_170_075, avg: 3_518, median: 323, engagement: 742_696 },
  ],
} as const;

export const pctOf = (part: number, whole: number, digits = 0) => ((part / whole) * 100).toFixed(digits);
