// Campaign results, aligned with the live case study pages.
// Numbers come from NovaEyes campaign dashboards and final campaign reports. Never add a number
// here that isn't in one of them. Dashboard campaigns were checked against the dashboard database
// on Dec 16, 2026 (views include every clip posted for the campaign, paid or not).

// Clips played through Wistia (media ids from the NovaEyes Wistia account), with our own poster frame.
// group is the program the clip came from; label says what it is.
export type WistiaClip = { id: string; poster: string; group: string; label: string; landscape?: boolean };

// The category tag shown with an icon on the case study cards and pages.
export type TagId = "music" | "combat-sports" | "podcast" | "creator" | "legal";

export type PlatformName = "YouTube Shorts" | "TikTok" | "Instagram Reels" | "X";

export type Campaign = {
  slug: string;
  client: string;
  category: string;
  vertical: "combat-sports" | "music" | "podcast" | "business" | "brand";
  summary: string;
  views: number;
  viewsLabel: string;
  cpmUsd?: number;
  // For campaigns billed in another currency, the cost per 1,000 views as shown (e.g. €0.36).
  cpmLabel?: string;
  spendUsd?: number;
  clips?: number;
  timeframe?: string;
  // When the clips went out, in words, e.g. March 12 to 30, 2026.
  period?: string;
  // Views and clips per platform, from the dashboard. Shown as bars on the case study.
  platforms?: { name: PlatformName; views: number; clips: number }[];
  // Likes, comments and shares as a share of views.
  engagementPct?: number;
  // Where the numbers come from, shown under the stats.
  source: string;
  outcomes: string[];
  // One short result line, shown with the blue dot on the homepage.
  highlight: string;
  tag: TagId;
  // The case study page: one headline under the client name, then four short parts in the order
  // a strategist would tell it (the challenge, our read of it, the play, the outcome), an optional
  // next-time line, and videos where we have them.
  headline: string;
  challenge: string;
  read: string;
  play: string;
  playPoints?: string[];
  outcome: string;
  next?: string;
  videos?: WistiaClip[];
  // Homepage visual: a tinted cut-out portrait for people, a white logo for brands.
  // Files live in public/clients. avatar is the small round image in the list.
  // Logos only show as the small round avatar; the big visuals are people (or, later, a product shot).
  // card: optional placement on the case studies cards, for photos that need to sit higher or larger.
  visual?: {
    kind: "portrait" | "logo";
    src: string;
    avatar: string;
    width: number;
    height: number;
    card?: { box: string; glow?: string; top?: boolean };
  };
  // A campaign still running: shown as live, with numbers so far and no final cost per 1,000 views.
  ongoing?: boolean;
  // One more headline number, shown after clips on the homepage and the case study, so every campaign has three.
  extraStat?: { label: string; value: string };
  // Whether the client has approved naming them with figures in public material.
  // The live site already names the approved ones; new ones need approval first.
  publicApproved: boolean;
};

const DASHBOARD = "From the campaign dashboard, checked December 2026.";
const FINAL = "Final numbers from the campaign tracking sheet.";

export const campaigns: Campaign[] = [
  {
    slug: "alex-schor",
    client: "Alex Schor",
    category: "Music, artist",
    vertical: "music",
    summary:
      "We scaled a high-volume short-form pipeline for Alex Schor and distributed it through a pay-per-view creator network across Instagram, TikTok and YouTube. 2,444 clips brought in 189.9 million views in four months.",
    views: 189_974_866,
    viewsLabel: "189.9M",
    cpmUsd: 0.13,
    clips: 2_444,
    timeframe: "4 months",
    source: FINAL,
    outcomes: ["Spotify monthly listeners grew from 170K to 650K"],
    highlight: "Spotify monthly listeners from 170K to 650K",
    tag: "music",
    headline: "189.9M views that turned into Spotify listeners.",
    challenge:
      "Alex already posted about 90 times a month. He did not need more effort, he needed more reach: awareness ahead of his Heavy Influence app launch, and streams.",
    read:
      "For an artist, views only matter if they lead back to the song. So the song had to travel with the clip: his tracks inside the edits, the song name in every caption, and an answer waiting in the comments.",
    play:
      "Six repeatable formats, posted at volume across Instagram, TikTok and YouTube by clippers paid per view. Formats that held attention got more volume. Alongside the network we built the Alex Core fan pages from zero to 670K followers.",
    playPoints: [
      "Music edits built on his own songs and lyrics",
      "Sports, car, success and movie edits",
      "Streamer reactions, mentality edits and hot takes",
    ],
    outcome:
      "189,974,866 views from 2,444 clips at $0.13 per 1,000 views. His Spotify monthly listeners grew from 170K to 650K in about two months.",
    visual: { kind: "portrait", src: "/clients/alex-v2.webp", avatar: "/clients/alex-avatar-v2.webp", width: 652, height: 900 },
    publicApproved: true,
  },
  {
    slug: "brave-cf",
    client: "BRAVE CF",
    category: "Sports, combat sports",
    vertical: "combat-sports",
    summary:
      "We ran short-form distribution for BRAVE Combat Federation in the six weeks leading into BRAVE 100, the biggest event in its history. 5,247 clips brought in 52.1 million views at $0.21 per 1,000 views.",
    views: 52_131_046,
    viewsLabel: "52.1M",
    cpmUsd: 0.21,
    clips: 5_247,
    timeframe: "6 weeks",
    period: "Mid-September to November 2025",
    source: FINAL,
    outcomes: ["$700K in revenue across the two fight nights, BRAVE 100 and BRAVE 101"],
    highlight: "$700K in revenue across the two fight nights",
    tag: "combat-sports",
    headline: "Three programs, six weeks, and two fight nights that brought in $700K.",
    challenge:
      "BRAVE 100 on November 7, 2025 was the biggest event in BRAVE's history, and the in-house team had hit a ceiling on how much content it could put out before fight week.",
    read:
      "One kind of campaign could not do every job. Reach needs volume at a low cost, fight night needs speed, and a landmark event needs creative quality. So we split the work into three programs, each paid differently.",
    play:
      "Three programs ran side by side in the six weeks before fight night.",
    playPoints: [
      "View rewards: archive, president and build-up clips, paid per view",
      "The Clip Games: live clipping on fight night, ranked on points, with fixed payouts",
      "Creator collaborations: trailer and CGI challenges with WernerVFX and Florin Flammer",
    ],
    outcome:
      "52,131,046 views from 5,247 clips at $0.21 per 1,000 views. The two fight nights the campaign ran around, BRAVE 100 and BRAVE 101, brought in $700K in revenue. That is the events' revenue, not a number we credit to the clips: a fight night sells for many reasons.",
    videos: [
      { id: "j4ki5az936", poster: "/case-studies/brave-cf/wernervfx-trailer.webp", group: "WernerVFX challenge", label: "One of the BRAVE 100 trailers from the editing challenge", landscape: true },
      { id: "ayyis4hk4x", poster: "/case-studies/brave-cf/view-rewards-1.webp", group: "View rewards", label: "A clip from the view rewards program, paid per view" },
      { id: "t4bslzto8b", poster: "/case-studies/brave-cf/view-rewards-2.webp", group: "View rewards", label: "A clip from the view rewards program, paid per view" },
      { id: "dg0oxmmg07", poster: "/case-studies/brave-cf/clip-games-1.webp", group: "The Clip Games", label: "Clipped live on fight night" },
      { id: "56xsw9q0o3", poster: "/case-studies/brave-cf/clip-games-2.webp", group: "The Clip Games", label: "Clipped live on fight night" },
      { id: "8pmo6bcdkz", poster: "/case-studies/brave-cf/florin-flammer-1.webp", group: "Florin Flammer challenge", label: "A CGI piece from Florin Flammer's community" },
      { id: "gmv4mlsysv", poster: "/case-studies/brave-cf/florin-flammer-2.webp", group: "Florin Flammer challenge", label: "A CGI piece from Florin Flammer's community" },
    ],
    // The big visual is BRAVE's champion with the belt (photo from Andrea, Dec 16); the small icon stays the logo.
    visual: { kind: "portrait", src: "/clients/brave-fighter.webp", avatar: "/clients/brave-avatar-v2.webp", width: 896, height: 900 },
    publicApproved: true,
  },
  {
    // Source: the campaign dashboard, every clip counted, recounted Dec 16, 2026 (the Oct 19 report said 20.8M).
    // Never publish the budget or how it splits; the CPM below is on what went to creators.
    slug: "oktagon-mma",
    client: "Oktagon MMA",
    category: "Sports, combat sports",
    vertical: "combat-sports",
    summary:
      "We ran short-form distribution for Oktagon 94, the MMA stadium show at Deutsche Bank Park in Frankfurt. 5,297 clips across YouTube Shorts, TikTok and Instagram Reels brought in 24.7 million views in 19 days.",
    views: 24_767_336,
    viewsLabel: "24.7M",
    cpmLabel: "€0.30",
    clips: 5_297,
    timeframe: "19 days",
    period: "September 24 to October 12, 2026",
    platforms: [
      { name: "YouTube Shorts", views: 18_669_482, clips: 2_376 },
      { name: "TikTok", views: 5_404_296, clips: 1_811 },
      { name: "Instagram Reels", views: 693_558, clips: 1_110 },
    ],
    engagementPct: 2.1,
    source: DASHBOARD,
    outcomes: ["24.7M views around a stadium show for nearly 60,000 fans in Frankfurt", "One YouTube Short reached 9,411,472 views on its own"],
    highlight: "A stadium show for nearly 60,000 fans in Frankfurt",
    tag: "combat-sports",
    headline: "24.7M views in 19 days, around a stadium show for nearly 60,000 fans.",
    challenge:
      "Oktagon 94 was a stadium show at Deutsche Bank Park in Frankfurt and the biggest night on Oktagon's calendar. The goal was reach around fight night, but the broadcaster held the biggest fight footage for the first seven days.",
    read:
      "In combat sports the fight is the asset, and whoever holds the footage holds the reach. So the campaign ran in two phases: build-up and walkouts while the footage was locked, then volume the moment it was free. Before launch we projected 15M to 25M views.",
    play:
      "Clippers posted on YouTube Shorts, TikTok and Instagram Reels from two days before the event to sixteen days after it, with Oktagon tagged in every caption and named in the hook. Every clip was reviewed before it could earn.",
    outcome:
      "24,767,336 views from 5,297 clips at €0.30 per 1,000 views, inside our projection. Clips posted on day 7, the first day the footage was free, brought 10.19M views, 9.41M of them from a single YouTube Short.",
    next:
      "Start five to seven days before the event, and brief clippers on the locked footage in advance so the first free day hits even harder.",
    // The big visual is Oktagon's champion with the belt (photo from Andrea, Dec 16); the small icon stays the logo.
    visual: { kind: "portrait", src: "/clients/oktagon-fighter.webp", avatar: "/clients/oktagon-avatar-v2.webp", width: 854, height: 900 },
    // Andrea confirmed Patrick's OK on Nov 12, 2026.
    publicApproved: true,
  },
  {
    slug: "rob-the-bank",
    client: "Rob The Bank",
    category: "Business, ecommerce",
    vertical: "business",
    summary:
      "We built Rob The Bank a fully branded content engine from scratch: dedicated pages, 430 hand-picked clips and a funnel that turned attention into digital product sales.",
    views: 9_771_551,
    // 9,771,551 views over 430 clips.
    extraStat: { label: "Views per clip", value: "22.7K" },
    viewsLabel: "9.7M",
    clips: 430,
    timeframe: "4 months",
    period: "April to July 2025",
    source: FINAL,
    outcomes: ["$186K to $267K in revenue impact"],
    highlight: "$186K to $267K in revenue impact",
    tag: "creator",
    headline: "Built for sales, not views: $186K to $267K in revenue impact.",
    challenge:
      "Rob's brand runs on authenticity and a very specific look. Flooding feeds with clips would have hurt it, and the goal was product sales, not reach for its own sake.",
    read:
      "When the brand is the product, control beats volume. Fewer clips, on pages we build and brand ourselves, with every page set up to move a viewer one step closer to buying.",
    play:
      "We built fan pages from scratch, led by RTB REELZ, and ran three content lines. Every clip was checked against his tone, and every bio, caption and pinned comment pointed to his main Instagram and his product links.",
    playPoints: [
      "Motivation: his speeches, podcast appearances and takes on money and mindset",
      "Story: from building The Genius Brand to launching Top Shelf Grind",
      "Lifestyle: the cars, the travel and the work behind it",
    ],
    outcome:
      "9,771,551 views from 430 hand-picked clips between April and July 2025, and $186K to $267K in revenue impact from digital product sales.",
    visual: { kind: "portrait", src: "/clients/robthebank-v3.webp", avatar: "/clients/robthebank-avatar-v3.webp", width: 611, height: 900 },
    publicApproved: true,
  },
  {
    slug: "ahmed-amwell",
    client: "Ahmed Amwell",
    category: "Business, luxury lifestyle",
    vertical: "business",
    summary:
      "We turned the YouTube catalog of Dubai supercar entrepreneur Ahmed Amwell into 9.2 million views across YouTube Shorts, TikTok and Instagram Reels, from 1,699 clips in 26 days.",
    views: 9_273_584,
    viewsLabel: "9.2M",
    // Same spend as before the December 16 re-import, over the new view count.
    cpmUsd: 0.27,
    clips: 1_699,
    timeframe: "26 days",
    period: "April 26 to May 21, 2026",
    platforms: [
      { name: "YouTube Shorts", views: 6_135_049, clips: 1_092 },
      { name: "TikTok", views: 1_923_430, clips: 248 },
      { name: "Instagram Reels", views: 1_215_105, clips: 359 },
    ],
    engagementPct: 1.7,
    source: DASHBOARD,
    outcomes: [],
    highlight: "An existing YouTube catalog turned into 9.2M short-form views",
    tag: "creator",
    headline: "9.2M views from videos he had already made.",
    challenge:
      "Ahmed Amwell, founder of Luxury Supercar Rentals Dubai, had a full YouTube catalog and over 2 million followers on both Instagram and TikTok. His long videos were only reaching people who already followed him.",
    read:
      "Most creators are sitting on hours of footage that has already proven itself. The fastest reach is not new content, it is the catalog, cut short and put in front of people who have never seen it.",
    play:
      "Clippers cut his supercar reveals, deal breakdowns and Dubai lifestyle moments for YouTube Shorts, TikTok and Instagram Reels, reaching about 100 clips a day by day four. Only approved clips were paid.",
    outcome:
      "9,273,584 views from 1,699 clips in 26 days at $0.27 per 1,000 views. 1,594 clips were never paid and still brought in 5.0M views, more than half the total.",
    visual: { kind: "portrait", src: "/clients/ahmed-v2.webp", avatar: "/clients/ahmed-avatar-v2.webp", width: 735, height: 900 },
    publicApproved: true,
  },
  {
    slug: "family-ties",
    client: "Family Ties",
    category: "Entertainment, podcast",
    vertical: "podcast",
    summary:
      "We clipped five episodes of the Family Ties podcast, with Tobi Brown of the Sidemen, into 1,067 short clips. They brought in 7.2 million views in 19 days.",
    views: 7_218_697,
    viewsLabel: "7.2M",
    cpmUsd: 0.42,
    spendUsd: 3_000,
    clips: 1_067,
    timeframe: "19 days",
    period: "March 12 to 30, 2026",
    platforms: [
      { name: "TikTok", views: 5_083_474, clips: 648 },
      { name: "Instagram Reels", views: 2_135_223, clips: 419 },
    ],
    engagementPct: 7.2,
    source: DASHBOARD,
    outcomes: ["2M+ additional views on the Family Ties YouTube channel"],
    highlight: "2M+ additional YouTube views",
    tag: "podcast",
    headline: "Five episodes, 1,067 clips, 7.2M views.",
    challenge:
      "Family Ties, the weekly podcast hosted by brothers Manny, Jed and Tobi Brown, Tobi being one of the Sidemen, wanted as much reach as possible out of five guest episodes.",
    read:
      "Podcast reach is a numbers game. Nobody can tell which moment will break out, so the play is hundreds of angles on the same episodes, not a handful of polished edits.",
    play:
      "Clippers pulled the funniest exchanges, the most relatable stories and the debates from episodes with Big Zuu, JME, Harry Pinero, Max Khadar and Calfreezy, and cut them for TikTok and Instagram Reels.",
    outcome:
      "7,218,697 views from 1,067 clips in 19 days at $0.42 per 1,000 views, with 7.2% engagement. The top 10 clips brought 53% of the views, and the show's YouTube channel gained 2M+ extra views.",
    visual: {
      kind: "portrait",
      src: "/clients/familyties-v2.webp",
      avatar: "/clients/familyties-avatar-v2.webp",
      width: 1081,
      height: 900,
      // Three people side by side: a wider box, so the group is as tall as the single portraits.
      card: { box: "right-0 bottom-0 h-[82%] w-[72%]", glow: "-right-[12%] -bottom-[18%] h-[105%] w-[88%]" },
    },
    publicApproved: true,
  },
  {
    slug: "sparkle",
    client: "Sparkle",
    category: "Music, R&B",
    vertical: "music",
    summary:
      "We took two singles from Sparkle's Obstacle Course EP, Easy and We Are Ready, and ran a short audio clipping campaign. 118 clips brought in 5.1 million views on a $1,000 budget.",
    views: 5_118_893,
    viewsLabel: "5.1M",
    cpmUsd: 0.2,
    spendUsd: 1_000,
    clips: 118,
    timeframe: "5 days",
    period: "May 25 to 29, 2026",
    platforms: [
      { name: "Instagram Reels", views: 5_099_904, clips: 108 },
      { name: "TikTok", views: 18_989, clips: 10 },
    ],
    engagementPct: 3.9,
    source: DASHBOARD,
    outcomes: [],
    highlight: "43,380 average views per clip",
    tag: "music",
    headline: "A $1,000 campaign that reached 190 times her following.",
    challenge:
      "Sparkle has a gold debut album and a Billboard number 1 duet, but when the campaign launched she had about 27,000 Instagram followers. Two singles from her 2022 Obstacle Course EP had no distribution behind them.",
    read:
      "In music the clip exists to get the song heard. With strong hooks, a small and focused campaign can move faster than a big one, as long as every clip names the artist and the track.",
    play:
      "118 clips built around the hooks of Easy and We Are Ready, with the artist and track name on every clip, posted over five days, almost all on Instagram Reels.",
    outcome:
      "5,118,893 views on a $1,000 budget, at $0.20 per 1,000 views. 93% of the views came from clips posted on two days.",
    visual: { kind: "portrait", src: "/clients/sparkle-v2.webp", avatar: "/clients/sparkle-avatar-v2.webp", width: 647, height: 900 },
    publicApproved: true,
  },
  {
    // Written from the dashboard (client m73lab, campaign Dardan - Erinnerung). Published Dec 16, 2026 on Andrea's OK.
    slug: "dardan",
    client: "Dardan",
    category: "Music, German rap",
    vertical: "music",
    summary:
      "We ran a music clipping campaign for Erinnerung, the single and music video by German rapper Dardan. 559 clips brought in 3.3 million views in 24 days, mostly on Instagram Reels.",
    views: 3_326_056,
    viewsLabel: "3.3M",
    // Same spend as before the December 16 re-import, over the new view count.
    cpmLabel: "€0.75",
    clips: 559,
    timeframe: "24 days",
    period: "September 2 to 25, 2026",
    platforms: [
      { name: "Instagram Reels", views: 3_047_273, clips: 282 },
      { name: "TikTok", views: 278_783, clips: 277 },
    ],
    engagementPct: 4.2,
    source: DASHBOARD,
    outcomes: [],
    highlight: "Erinnerung, his single about love and loss",
    tag: "music",
    headline: "3.3M views for Erinnerung, and a lesson in testing formats first.",
    challenge:
      "Erinnerung is a German rap song about love and loss, with its own music video. The client asked us to lean into the love theme, and every edit had to match the mood of the song.",
    read:
      "Music campaigns live or die on format fit. The right format for a sad love song is not the right one for a hype track, and it has to be found, not guessed.",
    play:
      "Clippers worked from formats built around the song, with the artist name and title on screen in every clip.",
    playPoints: [
      "Music video edits with the lyrics on screen",
      "Couple edits and chat slideshows that go from love to a breakup",
      "Late night drive POV clips with the lyrics",
    ],
    outcome:
      "3,326,056 views from 559 clips in 24 days at €0.75 per 1,000 views. 70% of the views came in the final week, once the formats clicked.",
    next:
      "Test formats with a small group of clippers before the full launch, so the slow start happens before the budget does.",
    // Photo from Andrea's Dec 16 set (the portrait with the horse), placed on Dardan as the one client without a portrait.
    visual: {
      kind: "portrait",
      src: "/clients/dardan-v3.webp",
      avatar: "/clients/dardan-avatar.webp",
      width: 672,
      height: 900,
    },
    publicApproved: true,
  },
  {
    // Ongoing. Written from the dashboard (client Meta-Klage) and the clipper brief, numbers as of Dec 16, 2026.
    // Views count every posted clip, as on the other case studies; only approved clips are paid.
    slug: "meta-klage",
    client: "Meta-Klage",
    category: "Legal, consumer class action",
    vertical: "brand",
    ongoing: true,
    summary:
      "An ongoing German-language clipping campaign for Meta-Klage, which helps people in Germany check whether they can claim compensation from Meta over how their data was tracked. Since October 9, 2026, 2,197 clips have brought in 2.75 million views, each one reviewed against a strict brief.",
    views: 2_750_303,
    viewsLabel: "2.7M",
    clips: 2_197,
    timeframe: "Live since October 2026",
    period: "Since October 9, 2026",
    platforms: [
      { name: "Instagram Reels", views: 1_533_388, clips: 415 },
      { name: "TikTok", views: 790_950, clips: 627 },
      { name: "YouTube Shorts", views: 425_965, clips: 1_155 },
    ],
    engagementPct: 1.7,
    // Distinct clippers who posted for the campaign, from the dashboard on Dec 16, 2026.
    extraStat: { label: "Clippers", value: "285" },
    source: `${DASHBOARD} Ongoing, numbers as of December 16, 2026.`,
    outcomes: [],
    highlight: "Live since October: 2.7M views in German, every clip reviewed",
    tag: "legal",
    headline: "A class action in 30 seconds, in German, without a single false promise.",
    challenge:
      "Meta-Klage helps people in Germany check, for free, whether they can claim compensation from Meta over how their personal data was tracked on Facebook and Instagram. It needed reach in Germany, in German, without one clip overpromising what a lawsuit can deliver.",
    read:
      "In legal, a viral clip that overpromises does more damage than no clip at all. Reach only counts when the hook is true and the people watching can actually sign up.",
    play:
      "Clippers work only from Meta-Klage's own footage, for an audience in Germany, with the Meta-Klage logo on every video and the sign-up link in every bio. Every clip is reviewed before it is paid.",
    playPoints: [
      "Hooks must be factually correct: no promise that everyone gets money, no euro amounts",
      "Accurate German subtitles, kept away from faces",
      "Most of the audience has to be in Germany, or the clip is not paid",
      "At least 1% engagement before a clip is approved",
    ],
    outcome:
      "So far 2,750,303 views from 2,197 clips across Instagram Reels, TikTok and YouTube Shorts. 397 clips met every rule and were approved, 1,276 are in review and 524 were turned down. Only approved clips are paid; the views include every clip posted.",
    next: "New scripted shorts, streamer clips and creator footage are on the way, and each drop opens a new round of clips.",
    // Big visual: the portrait Andrea sent on Dec 16; the small icon is the blue mark from the Meta-Klage logo.
    visual: { kind: "portrait", src: "/clients/metaklage.webp", avatar: "/clients/metaklage-avatar.webp", width: 820, height: 900 },
    publicApproved: true,
  },
];

export const publicCampaigns = campaigns.filter((c) => c.publicApproved);

export function getCampaign(slug: string) {
  return publicCampaigns.find((c) => c.slug === slug);
}


// Cost per 1,000 views as displayed: dollars by default, or the campaign's own label.
export function cpmText(c: Campaign) {
  if (c.cpmUsd !== undefined) return `$${c.cpmUsd.toFixed(2)}`;
  return c.cpmLabel;
}
