// Clipping benchmarks: totals across every campaign in the NovaEyes dashboard database
// (Oktagon 94, Ahmed Amwell, Family Ties, Sparkle, Dardan and Meta-Klage), recounted Dec 16, 2026 after the evening re-imports.
// Deleted clips are left out. Clients other than the published case studies are never named here.
// To refresh: recount these totals from content_items in the dashboard database and update every number below.

export const benchmarks = {
  asOf: "December 2026",
  asOfIso: "2026-12-16",
  campaigns: 6,
  period: "March to December 2026",
  clips: 10_025,
  views: 50_276_514,
  engagement: 1_552_974,
  avgViewsPerClip: 5_015,
  medianViewsPerClip: 267,
  zeroViewClips: 495,
  // Share of all views from the best 10% and 1% of clips, overall and the range per campaign.
  top10Share: 89.6,
  top10Range: [60, 92] as const,
  top1Share: 60.3,
  top1Range: [18, 73] as const,
  // Clips that were approved and earned a payout, and the views from clips that never did.
  paidClips: 1_475,
  unpaidViews: 18_339_824,
  // Kept in this order (Shorts, Reels, TikTok): the benchmarks page refers to them by position.
  platforms: [
    { name: "YouTube Shorts", clips: 4_351, views: 24_480_625, avg: 5_626, median: 396, engagement: 356_814 },
    { name: "Instagram Reels", clips: 2_347, views: 12_725_110, avg: 5_422, median: 157, engagement: 414_152 },
    { name: "TikTok", clips: 3_327, views: 13_070_779, avg: 3_929, median: 332, engagement: 782_008 },
  ],
} as const;

export const pctOf = (part: number, whole: number, digits = 0) => ((part / whole) * 100).toFixed(digits);
