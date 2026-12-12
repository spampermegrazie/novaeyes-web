// The parts of a shared view a client can switch on and off, in the order the builder lists them.
// Mirrors the api's shareSettings.ts, which enforces them. Safe on client and server.

export const SHARE_GROUPS = [
  {
    title: "Headline",
    items: [
      { id: "views", label: "Total views and chart", hint: "The big views number and how it grew" },
      { id: "mix", label: "Approved, pending, rejected", hint: "How the views split by review status" },
      { id: "clips", label: "Clips", hint: "Approved clips of those submitted" },
      { id: "pending", label: "Pending review", hint: "Views still being checked" },
    ],
  },
  {
    title: "Money",
    items: [
      { id: "spend", label: "Spend", hint: "Spend and budget used" },
      { id: "cpm", label: "CPM", hint: "Cost per 1,000 approved views" },
      { id: "target", label: "CPM target", hint: "How CPM compares to its target", needs: "cpm" },
    ],
  },
  {
    title: "Charts",
    items: [
      { id: "daily", label: "Views per day", hint: "Daily or weekly bars by platform" },
      { id: "platforms", label: "Platforms", hint: "Views by TikTok, Instagram, YouTube" },
      { id: "trends", label: "Trends", hint: "Views, clips and more over time, cumulative or daily" },
    ],
  },
  {
    title: "Content",
    items: [
      { id: "top_clips", label: "Top clips", hint: "The 5 most viewed clips" },
      { id: "campaigns", label: "Campaign list", hint: "Every included campaign" },
      { id: "goals", label: "Goal progress", hint: "Views against each campaign's goal", needs: "campaigns" },
    ],
  },
] as const;

export type ShareSection = (typeof SHARE_GROUPS)[number]["items"][number]["id"];
export const ALL_SECTIONS: ShareSection[] = SHARE_GROUPS.flatMap((g) => g.items.map((i) => i.id));
export const SHARE_RANGE_LABEL: Record<string, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };

export type ShareSettings = {
  sections: ShareSection[];
  campaign_ids: string[] | null;
  range: "today" | "7d" | "30d" | "all";
  allow_range: boolean;
  title: string | null;
  note: string | null;
};

/** A short line of what a link shows, for the list of links. */
export function describeSettings(s: ShareSettings | null, showMoney: boolean, campaignCount?: number) {
  const on = new Set(s?.sections ?? ALL_SECTIONS.filter((x) => showMoney || !["spend", "cpm", "target"].includes(x)));
  const parts: string[] = [];
  parts.push(on.size === ALL_SECTIONS.length ? "Everything" : `${on.size} of ${ALL_SECTIONS.length} sections`);
  if (!on.has("spend") && !on.has("cpm")) parts.push("no money");
  if (s?.campaign_ids) parts.push(`${s.campaign_ids.length} campaign${s.campaign_ids.length === 1 ? "" : "s"}${campaignCount ? ` of ${campaignCount}` : ""}`);
  if (s && (s.range !== "all" || !s.allow_range)) parts.push(`${SHARE_RANGE_LABEL[s.range]}${s.allow_range ? "" : ", fixed"}`);
  return parts.join(", ");
}
