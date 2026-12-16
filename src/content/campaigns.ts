// Campaign results, aligned with the live case study pages.
// Numbers come from NovaEyes campaign dashboards and final campaign reports. Never add a number
// here that isn't in one of them. Dashboard campaigns were checked against the dashboard database
// on Dec 16, 2026 (views include every clip posted for the campaign, paid or not).

// Clips played through Wistia (media ids from the NovaEyes Wistia account), with our own poster frame.
export type WistiaClip = { id: string; poster: string; label: string; landscape?: boolean };

// The category tag shown with an icon on the case study cards and pages.
export type TagId = "music" | "combat-sports" | "podcast" | "creator";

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
  // The case study page, kept short: the brief, what we did (a paragraph and up to four points),
  // one closing line with its own heading, and videos where we have them.
  brief: string;
  approach: string;
  points?: string[];
  lesson?: { heading: string; text: string };
  videos?: WistiaClip[];
  // Homepage visual: a tinted cut-out portrait for people, a white logo for brands.
  // Files live in public/clients. avatar is the small round image in the list.
  visual?: { kind: "portrait" | "logo"; src: string; avatar: string; width: number; height: number };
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
    brief:
      "Alex Schor, an English-speaking hip-hop artist and creator, already posted about 90 times a month on his own page. The ceiling was distribution, not effort. The goals: make people familiar with him ahead of his Heavy Influence app launch, and turn that attention into streams.",
    approach:
      "Clippers worked from six repeatable formats and posted across Instagram, TikTok and YouTube, paid per view. Every clip tagged Alex and named the song, so a curious viewer could find the track in seconds. Alongside the network we grew dedicated Alex Core fan pages from zero to 670K followers.",
    points: [
      "Music edits built on his own songs and lyrics",
      "Sports, car, success and movie edits",
      "Streamer reactions, mentality edits and hot takes",
      "More volume on whatever held attention, less on the rest",
    ],
    lesson: {
      heading: "Why it worked",
      text: "Many clips carried his own songs, so the views did not stop at awareness. They turned into listeners: his Spotify monthly listeners went from 170K to 650K in about two months.",
    },
    visual: { kind: "portrait", src: "/clients/alex.webp", avatar: "/clients/alex-avatar.webp", width: 670, height: 900 },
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
    outcomes: ["An estimated $700K in revenue impact across BRAVE 100 and BRAVE 101"],
    highlight: "An estimated $700K in revenue impact",
    tag: "combat-sports",
    brief:
      "BRAVE Combat Federation, the global MMA promotion based in Bahrain, was preparing BRAVE 100 on November 7, 2025, the biggest event in its history. Its in-house team had hit a ceiling on how much content it could put out before fight week.",
    approach:
      "We ran three programs side by side in the six weeks before fight night, each built for a different job: reach, speed on the night and creative quality.",
    points: [
      "View rewards: archive, president and BRAVE 100 build-up clips, paid per view",
      "The Clip Games: live clipping on fight night, ranked on points, with fixed payouts",
      "Creator collaborations: trailer and CGI challenges with WernerVFX and Florin Flammer",
    ],
    lesson: {
      heading: "Bottom line",
      text: "52,131,046 views from 5,247 clips at $0.21 per 1,000 views, and an estimated $700K in revenue impact from ticket and pay-per-view sales across BRAVE 100 and BRAVE 101.",
    },
    videos: [
      { id: "ayyis4hk4x", poster: "/case-studies/brave-cf/view-rewards-1.webp", label: "A clip from the view rewards program" },
      { id: "t4bslzto8b", poster: "/case-studies/brave-cf/view-rewards-2.webp", label: "A clip from the view rewards program" },
      { id: "dg0oxmmg07", poster: "/case-studies/brave-cf/clip-games-1.webp", label: "A fight night clip from the Clip Games" },
      { id: "56xsw9q0o3", poster: "/case-studies/brave-cf/clip-games-2.webp", label: "A fight night clip from the Clip Games" },
      { id: "j4ki5az936", poster: "/case-studies/brave-cf/wernervfx-trailer.webp", label: "A BRAVE 100 trailer from the WernerVFX challenge", landscape: true },
      { id: "8pmo6bcdkz", poster: "/case-studies/brave-cf/florin-flammer-1.webp", label: "CGI piece from the Florin Flammer community" },
      { id: "gmv4mlsysv", poster: "/case-studies/brave-cf/florin-flammer-2.webp", label: "CGI piece from the Florin Flammer community" },
    ],
    visual: { kind: "logo", src: "/clients/brave-logo.png", avatar: "/clients/brave-avatar.webp", width: 1200, height: 268 },
    publicApproved: true,
  },
  {
    // Source: Oktagon 94 campaign report (Oct 19, 2026), same numbers as the dashboard.
    // Never publish the budget or how it splits; the CPM below is on what went to creators.
    slug: "oktagon-mma",
    client: "Oktagon MMA",
    category: "Sports, combat sports",
    vertical: "combat-sports",
    summary:
      "We ran short-form distribution for Oktagon 94, the MMA stadium show at Deutsche Bank Park in Frankfurt. 5,297 clips across YouTube Shorts, TikTok and Instagram Reels brought in 20.8 million views in 19 days.",
    views: 20_833_959,
    viewsLabel: "20.8M",
    cpmLabel: "€0.36",
    clips: 5_297,
    timeframe: "19 days",
    period: "September 24 to October 12, 2026",
    platforms: [
      { name: "YouTube Shorts", views: 14_881_055, clips: 2_376 },
      { name: "TikTok", views: 5_271_391, clips: 1_811 },
      { name: "Instagram Reels", views: 681_513, clips: 1_110 },
    ],
    engagementPct: 2.2,
    source: DASHBOARD,
    outcomes: ["20.8M views, inside the 15M to 25M we projected before launch", "One YouTube Short reached 5,788,676 views on its own"],
    highlight: "Inside the 15M to 25M views we projected before launch",
    tag: "combat-sports",
    brief:
      "Oktagon 94 was a stadium show at Deutsche Bank Park in Frankfurt and the biggest night on Oktagon's calendar. The goal was reach: put the Oktagon name in front of as many people as possible around fight night.",
    approach:
      "Clippers started two days before the event and kept going for sixteen days after it, cutting fights, walkouts and the biggest moments for YouTube Shorts, TikTok and Instagram Reels. The broadcaster held the biggest fight footage for seven days, so those clips could only go out from day 7.",
    points: [
      "20,833,959 views across 5,297 clips in 19 days",
      "Inside the 15M to 25M views we projected before launch",
      "One YouTube Short reached 5,788,676 views on its own",
      "YouTube Shorts brought 71% of all views",
    ],
    lesson: {
      heading: "What we would change",
      text: "Start five to seven days before the event instead of two, brief clippers on the day 7 footage in advance, and keep a budget running between events so clippers stay on the campaign.",
    },
    visual: { kind: "logo", src: "/clients/oktagon-logo.png", avatar: "/clients/oktagon-avatar.webp", width: 600, height: 600 },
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
    views: 9_000_000,
    viewsLabel: "9M+",
    clips: 430,
    timeframe: "4 months",
    period: "April to July 2025",
    source: FINAL,
    outcomes: ["$186K to $267K in revenue impact"],
    highlight: "$186K to $267K in revenue impact",
    tag: "creator",
    brief:
      "Rob The Bank, Robert Oliver, built and sold an Amazon supplement company, runs the coffee brand Top Shelf Grind and sells courses on ecommerce and personal branding. His brand lives on authenticity, so flooding feeds with clips would have hurt it.",
    approach:
      "We ran a quality-first campaign on fan pages we built from scratch, fully branded to Rob and led by RTB REELZ. Every clip was checked against his tone before it went out, and every bio, caption and pinned comment pointed to his main Instagram and his product links.",
    points: [
      "Motivation: his speeches, podcast appearances and takes on money and mindset",
      "Story: from building The Genius Brand to launching Top Shelf Grind",
      "Lifestyle: the cars, the travel and the work behind it",
    ],
    lesson: {
      heading: "Bottom line",
      text: "9M+ views from 430 hand-picked clips between April and July 2025, and $186K to $267K in revenue impact from digital product sales.",
    },
    visual: { kind: "portrait", src: "/clients/robthebank.webp", avatar: "/clients/robthebank-avatar.webp", width: 778, height: 542 },
    publicApproved: true,
  },
  {
    slug: "ahmed-amwell",
    client: "Ahmed Amwell",
    category: "Business, luxury lifestyle",
    vertical: "business",
    summary:
      "We turned the YouTube catalog of Dubai supercar entrepreneur Ahmed Amwell into 8 million views across YouTube Shorts, Instagram Reels and TikTok, from 1,701 clips in 26 days.",
    views: 8_000_170,
    viewsLabel: "8.0M",
    cpmUsd: 0.31,
    clips: 1_701,
    timeframe: "26 days",
    period: "April 25 to May 20, 2026",
    platforms: [
      { name: "YouTube Shorts", views: 5_914_112, clips: 1_087 },
      { name: "Instagram Reels", views: 1_143_189, clips: 365 },
      { name: "TikTok", views: 942_869, clips: 249 },
    ],
    engagementPct: 1.6,
    source: DASHBOARD,
    outcomes: [],
    highlight: "An existing YouTube catalog turned into 8M short-form views",
    tag: "creator",
    brief:
      "Ahmed Amwell is a Dubai-based entrepreneur and the founder of Luxury Supercar Rentals Dubai, with over 2 million followers on both Instagram and TikTok. His YouTube catalog of supercar deals and business moments was only reaching people who already followed him.",
    approach:
      "Nothing new was filmed. Clippers cut his existing YouTube videos into short clips for YouTube Shorts, Instagram Reels and TikTok, reaching about 100 clips a day by day four. Every clip was reviewed, and only approved clips were paid.",
    points: [
      "8,000,170 views across 1,701 clips in 26 days",
      "$0.31 per 1,000 views",
      "The best clip, a YouTube Short, reached 425,565 views",
    ],
    lesson: {
      heading: "Why it cost so little",
      text: "Only 150 of the 1,701 clips were paid. The other 1,551 never earned anything and still brought in 4.2 million views, more than half the total.",
    },
    visual: { kind: "portrait", src: "/clients/ahmed.webp", avatar: "/clients/ahmed-avatar.webp", width: 785, height: 900 },
    publicApproved: true,
  },
  {
    slug: "family-ties",
    client: "Family Ties",
    category: "Entertainment, podcast",
    vertical: "podcast",
    summary:
      "We clipped five episodes of the Family Ties podcast, with Tobi Brown of the Sidemen, into 1,083 short clips. They brought in 7.2 million views in 19 days.",
    views: 7_235_433,
    viewsLabel: "7.2M",
    cpmUsd: 0.41,
    spendUsd: 3_000,
    clips: 1_083,
    timeframe: "19 days",
    period: "March 12 to 30, 2026",
    platforms: [
      { name: "TikTok", views: 5_076_880, clips: 654 },
      { name: "Instagram Reels", views: 2_158_553, clips: 429 },
    ],
    engagementPct: 7.2,
    source: DASHBOARD,
    outcomes: ["2M+ additional views on the Family Ties YouTube channel"],
    highlight: "2M+ additional YouTube views",
    tag: "podcast",
    brief:
      "Family Ties is a weekly podcast hosted by brothers Manny, Jed and Tobi Brown, Tobi being one of the Sidemen. The brief: get as much reach as possible out of five guest episodes, with Big Zuu, JME, Harry Pinero, Max Khadar and Calfreezy.",
    approach:
      "Clippers pulled the funniest exchanges, the most relatable stories and the debates most likely to stop a scroll, and cut them for TikTok and Instagram Reels. Instead of betting on a handful of edits, the show got hundreds of angles on the same five episodes.",
    points: [
      "7,235,433 views across 1,083 clips in 19 days",
      "$0.41 per 1,000 views on a $3,000 budget",
      "7.2% engagement, 9.1% on TikTok",
      "2M+ extra views on the Family Ties YouTube channel",
    ],
    lesson: {
      heading: "Why post so many clips",
      text: "The top 10 clips brought 53% of all views. Nobody can tell in advance which clip will break out, so volume is how a campaign finds the winners.",
    },
    visual: { kind: "portrait", src: "/clients/familyties.webp", avatar: "/clients/familyties-avatar.webp", width: 900, height: 581 },
    publicApproved: true,
  },
  {
    slug: "sparkle",
    client: "Sparkle",
    category: "Music, R&B",
    vertical: "music",
    summary:
      "We took two singles from Sparkle's Obstacle Course EP, Easy and We Are Ready, and ran a short audio clipping campaign. 119 clips brought in 5.1 million views on a $1,000 budget.",
    views: 5_118_917,
    viewsLabel: "5.1M",
    cpmUsd: 0.2,
    spendUsd: 1_000,
    clips: 119,
    timeframe: "5 days",
    period: "May 25 to 29, 2026",
    platforms: [
      { name: "Instagram Reels", views: 5_099_928, clips: 109 },
      { name: "TikTok", views: 18_989, clips: 10 },
    ],
    engagementPct: 3.9,
    source: DASHBOARD,
    outcomes: [],
    highlight: "43,016 average views per clip",
    tag: "music",
    brief:
      "Sparkle is a Chicago R&B artist whose gold debut album reached number 3 on the Billboard 200. In 2022 she returned with the Obstacle Course EP, but at launch she had about 27,000 Instagram followers, and two of its singles, Easy and We Are Ready, had no distribution behind them.",
    approach:
      "A tight audio clipping campaign: 119 clips built around the hooks of both songs, with the artist and track name on every clip, posted over five days, almost all on Instagram Reels.",
    points: [
      "5,118,917 views on a $1,000 budget",
      "$0.20 per 1,000 views",
      "43,016 views per clip on average",
    ],
    lesson: {
      heading: "What it shows",
      text: "A small music campaign can move fast when the songs fit the format. 93% of the views came from clips posted on just two days.",
    },
    visual: { kind: "portrait", src: "/clients/sparkle.webp", avatar: "/clients/sparkle-avatar.webp", width: 356, height: 510 },
    publicApproved: true,
  },
  {
    // Written from the dashboard (client m73lab, campaign Dardan - Erinnerung). Hidden until Andrea gives the OK to publish.
    slug: "dardan",
    client: "Dardan",
    category: "Music, German rap",
    vertical: "music",
    summary:
      "We ran a music clipping campaign for Erinnerung, the single and music video by German rapper Dardan. 559 clips brought in 3.2 million views in 24 days, mostly on Instagram Reels.",
    views: 3_172_152,
    viewsLabel: "3.2M",
    cpmLabel: "€0.79",
    clips: 559,
    timeframe: "24 days",
    period: "September 2 to 25, 2026",
    platforms: [
      { name: "Instagram Reels", views: 2_900_343, clips: 282 },
      { name: "TikTok", views: 271_809, clips: 277 },
    ],
    engagementPct: 4.1,
    source: DASHBOARD,
    outcomes: [],
    highlight: "69% of the views came in the final week",
    tag: "music",
    brief:
      "Erinnerung is a German rap song about love and loss by Dardan, with its own music video. The client asked us to lean into the love theme, and every edit had to match the mood of the song.",
    approach:
      "Clippers worked from formats built around the song, with the artist name and song title on screen in every clip, mostly on Instagram Reels and TikTok.",
    points: [
      "Music video edits with the lyrics on screen",
      "Couple edits and chat slideshows that go from love to a breakup",
      "Late night drive POV clips with the lyrics",
    ],
    lesson: {
      heading: "What we would change",
      text: "The first ten days were slow while we found the formats that fit. Next time we test formats with a small group of clippers first, so the slow start happens before the budget does.",
    },
    visual: { kind: "portrait", src: "/clients/dardan.webp", avatar: "/clients/dardan-avatar.webp", width: 640, height: 571 },
    publicApproved: false,
  },
];

export const publicCampaigns = campaigns.filter((c) => c.publicApproved);

export function getCampaign(slug: string) {
  return publicCampaigns.find((c) => c.slug === slug);
}

export const totalPublicViews = publicCampaigns.reduce((sum, c) => sum + c.views, 0);

// Cost per 1,000 views as displayed: dollars by default, or the campaign's own label.
export function cpmText(c: Campaign) {
  if (c.cpmUsd !== undefined) return `$${c.cpmUsd.toFixed(2)}`;
  return c.cpmLabel;
}
