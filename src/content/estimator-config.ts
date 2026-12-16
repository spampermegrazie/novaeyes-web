// Estimator inputs per campaign type, for the public reach estimator.
//
// It runs the same engine as the client dashboard's Estimate Reach tab, always in Momentum
// mode and in dollars, but on fixed numbers instead of a client's campaign data:
// - CPM: a range per campaign type (below), with the Momentum discount taken off both ends.
//   Ranges come from finished campaigns (view pool paid out / total views), widened at the top
//   so the estimate stays conservative. Euro campaigns are counted at about $1.15 per euro.
// - Views per clip and engagement: real totals across every dashboard campaign (Oktagon, Ahmed
//   Amwell, Family Ties, Sparkle, Dardan, Meta-Klage), checked Dec 16, 2026.
// The maths lives in src/lib/estimator.ts.

export type Niche = {
  id: string;
  label: string;
  cpmLowUsd: number;
  cpmHighUsd: number;
};

export const estimatorConfig = {
  minimumBudgetUsd: 3_000,
  maximumBudgetUsd: 250_000,
  minimumViews: 1_000_000,
  maximumViews: 500_000_000,
  // Dashboard totals the public tool's views per clip and engagement rates come from.
  // Platforms report shares and comments less reliably than likes, so those two read low.
  sample: { views: 46_848_592, spentUsd: 17_677, clips: 10_550, likes: 1_429_768, shares: 22_980, comments: 16_047 },
  // Momentum mode: CPM 15% cheaper, 5% more views per clip, 6% more engagement.
  momentum: { cpm: 0.85, viewsPerClip: 1.05, engagement: 1.06 },
  // Projected clips are capped at the larger of 1,000 and 1.35 per dollar of budget.
  clipCap: { floor: 1_000, perDollar: 1.35 },
  niches: [
    // No finished logo campaign yet: logos ride on existing clips, so priced at the low end.
    { id: "logo", label: "Logo campaign", cpmLowUsd: 0.05, cpmHighUsd: 0.4 },
    // BRAVE CF $0.21, Oktagon 94 €0.36.
    { id: "sports", label: "Sports", cpmLowUsd: 0.2, cpmHighUsd: 0.6 },
    // Family Ties $0.41.
    { id: "podcast", label: "Podcast", cpmLowUsd: 0.3, cpmHighUsd: 0.8 },
    // Alex Schor $0.13, Sparkle $0.20, Dardan €0.79.
    { id: "music", label: "Music", cpmLowUsd: 0.15, cpmHighUsd: 0.9 },
    // Alex Schor $0.13, Ahmed Amwell $0.31.
    { id: "creator", label: "Creator or personal brand", cpmLowUsd: 0.15, cpmHighUsd: 0.6 },
    // No finished product campaign yet: product clips are made new, so priced above repurposed footage.
    { id: "product", label: "Product", cpmLowUsd: 0.3, cpmHighUsd: 1.2 },
  ] satisfies Niche[],
} as const;
