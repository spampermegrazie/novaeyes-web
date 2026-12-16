// Campaign results, aligned with the live case study pages.
// Numbers come from NovaEyes campaign dashboards and final campaign reports. Never add a number
// here that isn't in one of them. Dashboard campaigns were checked against the dashboard database
// on Dec 16, 2026 (views include every clip posted for the campaign, paid or not).

// A case study section: a question or a step as the heading, then plain paragraphs and/or short
// points, optional figures (a small stat row) and optional media.
export type Figure = { value: string; label: string };
export type StoryVideo = { src: string; poster: string; label: string; landscape?: boolean };
export type StoryMedia =
  | { kind: "videos"; items: StoryVideo[] }
  | { kind: "people"; items: { name: string; img: string; note: string }[] }
  | { kind: "page"; name: string; img: string; note: string; stats: Figure[]; links: { label: string; href: string }[] };
export type StorySection = {
  heading: string;
  // Steps of the system we ran, numbered on the page.
  step?: number;
  body?: string[];
  points?: string[];
  figures?: Figure[];
  media?: StoryMedia;
};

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
  // The headline business result, shown large on the case study (e.g. Spotify listeners before and after).
  spotlight?: { label: string; from?: string; to: string; note?: string };
  // Long-form case study, rendered on /case-studies/[slug].
  story?: StorySection[];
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
    spotlight: {
      label: "Spotify monthly listeners",
      from: "170K",
      to: "650K",
      note: "3.8 times in about two months. Much of the output used his songs and lyrics, so the campaign also worked as a streaming engine.",
    },
    story: [
      {
        heading: "Who is Alex Schor?",
        body: [
          "Alex Schor is an English-speaking hip-hop artist and creator. His content is built on strong hooks and short storytelling, and he releases his music on Spotify and the other major streaming services. He is also building Heavy Influence, an app that lets creators post a video to every platform with one click, and has more than a million followers across platforms.",
        ],
      },
      {
        heading: "What was the problem?",
        body: [
          "Effort was not the issue. Alex already posted around 90 times a month on his main page. The ceiling was distribution: one page can only reach so many people. He needed more reach without more work on his side.",
          "The campaign had two goals: make people familiar with Alex ahead of the Heavy Influence launch, and turn that attention into streams.",
        ],
      },
      {
        heading: "The content engine",
        step: 1,
        body: [
          "Instead of one fixed format, clippers worked from a set of repeatable formats that can be made fast and at volume. Production stayed quick by reusing the same editing style and rotating the topics and angles on top of it.",
        ],
        points: [
          "Music edits built on Alex's own songs and lyrics",
          "Sports, car, success and movie edits",
          "Streamer reactions and mentality edits",
          "Hook reactions to trending Reels and TikToks",
          "Hot takes built to start a debate in the comments",
        ],
      },
      {
        heading: "The distribution engine",
        step: 2,
        body: [
          "Clips went out across Instagram, TikTok and YouTube through our creator network. Every clipper was paid per view, so the whole network had a reason to make clips that performed, not just clips that got posted.",
        ],
      },
      {
        heading: "Conversion and optimization",
        step: 3,
        body: [
          "Views only matter if they turn into something. Alex was tagged in every clip and the song name was in every caption. When a viewer asked in the comments what the song was, the answer came fast, so a curious viewer could find the track without searching for it.",
        ],
        points: [
          "Format selection: more volume on the formats that held attention",
          "Comment potential: clips that start a debate get more distribution",
          "Fast iteration: post at volume, read the winners, scale the winners",
        ],
      },
      {
        heading: "Alex Core: dedicated pages from zero",
        body: [
          "Alongside the network, we launched and grew dedicated pages for Alex from scratch, building an audience on Instagram and TikTok that follows his content directly.",
        ],
        media: {
          kind: "page",
          name: "Alex Core",
          img: "/case-studies/alex-schor/alex-core.webp",
          note: "Dedicated pages for Alex on Instagram and TikTok",
          stats: [
            { value: "0", label: "Followers at launch" },
            { value: "670K", label: "Followers grown" },
          ],
          links: [
            { label: "Instagram", href: "https://www.instagram.com/alex_core111/" },
            { label: "TikTok", href: "https://www.tiktok.com/@alex_core11" },
          ],
        },
      },
      {
        heading: "What were the results?",
        points: [
          "189,974,866 views across 2,444 clips in four months",
          "$0.13 per 1,000 views",
          "Spotify monthly listeners grew from 170K to 650K, 3.8 times, in about two months",
          "670K followers on the Alex Core pages, grown from zero",
        ],
        figures: [
          { value: "$24,286", label: "Paid out to clippers" },
          { value: "77,731", label: "Views per clip" },
          { value: "$9.94", label: "Cost per clip" },
          { value: "7,822", label: "Views per $1" },
        ],
      },
    ],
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
    spotlight: {
      label: "Revenue impact",
      to: "$700K",
      note: "Estimated, from ticket and pay-per-view sales across BRAVE 100 and BRAVE 101.",
    },
    story: [
      {
        heading: "Who is BRAVE CF?",
        body: [
          "BRAVE Combat Federation is a global MMA promotion based in Bahrain, founded in 2016. We started working with BRAVE in mid-September 2025, while they were planning content for BRAVE 100 on November 7, the largest event the organization had ever held.",
        ],
      },
      {
        heading: "What did BRAVE need?",
        body: [
          "As fight week got closer, BRAVE's in-house team hit a ceiling on how much content it could put out. They needed far more clips in front of far more people, fast, without hiring a bigger team. We ran three programs side by side.",
        ],
      },
      {
        heading: "The view rewards program",
        body: ["Clippers were paid per view and worked across three campaigns at the same time:"],
        points: [
          "Archive content: years of BRAVE fight footage cut into new clips, so the brand stayed visible every day",
          "The president: a campaign built around BRAVE President Mohammad Shahid, the vision behind BRAVE and why BRAVE 100 mattered",
          "BRAVE 100 itself: behind-the-scenes fighter footage, storylines, the fight card and the build-up in the final weeks",
        ],
        figures: [
          { value: "43,463,970", label: "Views" },
          { value: "3,815", label: "Clips" },
          { value: "$6,025", label: "Paid out" },
          { value: "$0.14", label: "Per 1,000 views" },
        ],
        media: {
          kind: "videos",
          items: [
            { src: "/case-studies/brave-cf/view-rewards-1.mp4", poster: "/case-studies/brave-cf/view-rewards-1.webp", label: "A clip from the view rewards program" },
            { src: "/case-studies/brave-cf/view-rewards-2.mp4", poster: "/case-studies/brave-cf/view-rewards-2.webp", label: "A clip from the view rewards program" },
          ],
        },
      },
      {
        heading: "The Clip Games",
        body: [
          "For the live event we ran a competition we called the Clip Games. Clippers cut the event in real time, so clips went out while interest was at its peak. Each clipper was ranked on a points system for volume, views and quality, and the top-ranked clippers got a fixed payout.",
          "The cost per 1,000 views was higher than the rest of the campaign, in exchange for speed on fight night and a cost that was fixed and capped in advance.",
        ],
        figures: [
          { value: "1,836,671", label: "Views" },
          { value: "879", label: "Clips" },
          { value: "$2,200", label: "Paid out" },
          { value: "$1.20", label: "Per 1,000 views" },
        ],
        media: {
          kind: "videos",
          items: [
            { src: "/case-studies/brave-cf/clip-games-1.mp4", poster: "/case-studies/brave-cf/clip-games-1.webp", label: "A fight night clip from the Clip Games" },
            { src: "/case-studies/brave-cf/clip-games-2.mp4", poster: "/case-studies/brave-cf/clip-games-2.webp", label: "A fight night clip from the Clip Games" },
          ],
        },
      },
      {
        heading: "Creator collaborations",
        body: [
          "We also ran editing competitions with established editors and CGI artists. The WernerVFX challenge was built to get many cinematic BRAVE 100 trailers in a cost-efficient way. It drew top editors and produced several high-quality versions.",
          "The Florin Flammer collaboration was built for creative depth rather than raw views. His CGI community produced visual pieces BRAVE could reuse in promos, after-movies and long-term brand content.",
        ],
        figures: [
          { value: "6,699,359", label: "Views" },
          { value: "553", label: "Clips" },
          { value: "$2,850", label: "Paid out" },
          { value: "$0.43", label: "Per 1,000 views" },
        ],
        media: {
          kind: "videos",
          items: [
            {
              src: "/case-studies/brave-cf/wernervfx-trailer.mp4",
              poster: "/case-studies/brave-cf/wernervfx-trailer.webp",
              label: "A BRAVE 100 trailer from the WernerVFX challenge, first 45 seconds",
              landscape: true,
            },
            { src: "/case-studies/brave-cf/florin-flammer-1.mp4", poster: "/case-studies/brave-cf/florin-flammer-1.webp", label: "CGI piece from the Florin Flammer community" },
            { src: "/case-studies/brave-cf/florin-flammer-2.mp4", poster: "/case-studies/brave-cf/florin-flammer-2.webp", label: "CGI piece from the Florin Flammer community" },
          ],
        },
      },
      {
        heading: "What were the results?",
        points: [
          "52,131,046 views across 5,247 clips in six weeks",
          "$0.21 per 1,000 views, with $11,075.52 paid out to clippers",
          "An estimated $700K in revenue impact from ticket and pay-per-view sales across BRAVE 100 and BRAVE 101",
        ],
      },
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
    story: [
      {
        heading: "What did Oktagon want?",
        body: [
          "Oktagon 94 was a stadium show in Frankfurt and the biggest night on their calendar. The goal was reach, not ticket sales. They wanted the event to feel like a moment people talked about, with the Oktagon name in front of as many people as possible before and after fight night.",
        ],
      },
      {
        heading: "How did the campaign run?",
        body: [
          "Clippers started two days before fight night and kept going for sixteen days after it. They cut fights, walkouts and the biggest moments into short clips for YouTube Shorts, TikTok and Instagram Reels, with Oktagon tagged in every caption and named in the text hook.",
          "The broadcaster kept the biggest fight footage to itself for the first seven days, so those moments could only go out from day 7. Every clip was reviewed before it could earn, and clippers were only paid on approved clips.",
        ],
      },
      {
        heading: "What were the results?",
        points: [
          "20,833,959 views across 5,297 clips",
          "€0.36 per 1,000 views",
          "454,813 likes, comments and shares",
          "Inside the 15M to 25M views we projected before launch, with more clips than projected",
          "Buying the same views as ads, at a typical €10 to €30 per 1,000, would have cost 21 to 63 times more",
        ],
      },
      {
        heading: "Where did the views come from?",
        body: [
          "YouTube Shorts brought 14.88 million views, 71% of the total. TikTok brought 5.27 million and had the best engagement at 4.3%, about twice the campaign average. Instagram Reels brought 0.68 million. On average a Short got ten times the views of a Reel.",
        ],
      },
      {
        heading: "What happened on day 7?",
        body: [
          "October 3 was the first day the fight footage was free to use. Clips posted that day brought in 6.49 million views, and 5.79 million of them came from a single YouTube Short. From day 7 on, the campaign added 10.94 million views in six days, more than half of the total.",
        ],
      },
      {
        heading: "Is it normal that a few clips get most of the views?",
        body: [
          "Yes. The top 100 clips made up 77% of all views. Most clips stay small and a few take off, and nobody can tell in advance which ones will. That is why a campaign posts a lot.",
          "It also shows how paying per approved clip works out. Most of the payouts went to 258 approved clips. The other 5,039 clips were never paid and still brought in 6.92 million views.",
        ],
      },
      {
        heading: "What would we do differently?",
        points: [
          "Start five to seven days before the event, not two. The first two days brought 2% of the views.",
          "Brief clippers on the day 7 footage before the event, so it goes out the moment the window ends.",
          "Put fewer clips on Instagram and more on Shorts and TikTok.",
          "Keep a budget running between events, so clippers stay on the campaign instead of moving on.",
        ],
      },
    ],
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
    spotlight: {
      label: "Revenue impact",
      to: "$186K to $267K",
      note: "From digital product sales over four months.",
    },
    story: [
      {
        heading: "Who is Rob The Bank?",
        body: [
          "Rob The Bank, Robert Oliver, is an entrepreneur and creator. He built The Genius Brand, an Amazon supplement company, and sold it for eight figures at 28. Today he runs Top Shelf Grind, a functional coffee brand, and sells digital products including courses on ecommerce and personal branding. His audience follows him for raw, unfiltered takes on business, discipline and lifestyle.",
        ],
      },
      {
        heading: "Why a different playbook?",
        body: [
          "Most of our campaigns win on volume and speed. Rob's brand is built on authenticity and a very specific look, so flooding feeds with clips would have hurt it. We ran a quality-first campaign instead, where every clip had to match his tone, energy and message before it went out.",
          "The goal was not views for their own sake. It was to send attention back to Rob's main Instagram and his digital products, and turn it into sales.",
        ],
      },
      {
        heading: "A branded page network",
        step: 1,
        body: [
          "Instead of posting through an existing network, we built dedicated fan pages from scratch, each fully branded to Rob with consistent visuals, tone and messaging. That gave us complete control over how he showed up on every platform.",
        ],
      },
      {
        heading: "A curated content strategy",
        step: 2,
        body: ["Content ran in three lines, each showing a different side of Rob's brand:"],
        points: [
          "Motivation: clips from his speeches, podcast appearances and takes on discipline, money and mindset",
          "Story: his path from building and selling The Genius Brand to launching Top Shelf Grind",
          "Lifestyle: his day to day, the cars, the travel and the work behind it",
        ],
      },
      {
        heading: "The attention funnel",
        step: 3,
        body: [
          "Every clip was treated as the top of a funnel. Bios, captions and pinned comments on every page pointed to Rob's main profile and his product links, so a viewer could go from a clip to a purchase in a few taps.",
        ],
        media: {
          kind: "page",
          name: "RTB REELZ",
          img: "/case-studies/rob-the-bank/rtb-reelz.webp",
          note: "The main page we built for Rob, on TikTok, Instagram and YouTube",
          stats: [
            { value: "4K+", label: "Followers" },
            { value: "2M+", label: "Likes" },
          ],
          links: [
            { label: "TikTok", href: "https://www.tiktok.com/@rtb.reelz" },
            { label: "Instagram", href: "https://www.instagram.com/rtblifestyle_" },
            { label: "YouTube", href: "https://www.youtube.com/@rtbreelz" },
          ],
        },
      },
      {
        heading: "What were the results?",
        points: [
          "9M+ views from 430 hand-picked clips between April and July 2025",
          "$186,143 to $267,905 in revenue impact from digital product sales",
          "RTB REELZ, built from scratch, reached 4K+ followers and 2M+ likes",
        ],
      },
    ],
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
    story: [
      {
        heading: "Who is Ahmed Amwell?",
        body: [
          "Ahmed Amwell is a Dubai-based entrepreneur and the founder of Luxury Supercar Rentals Dubai. Starting out in Sydney, Australia, he built a fleet of more than 100 exotic cars and an audience of over 2 million followers on Instagram and over 2 million on TikTok. His YouTube channel covers supercar deals, real estate and the lifestyle around them.",
        ],
      },
      {
        heading: "What was the problem?",
        body: [
          "Ahmed had a full YouTube catalog and an audience that already knew him. What he did not have was a way to push that content past the people who had already found him. The short-form potential in hours of supercar reveals and business moments was sitting unused.",
        ],
      },
      {
        heading: "Source",
        step: 1,
        body: [
          "Nothing new was filmed. We went through his archive and pulled the strongest moments: supercar walkarounds and reveals, raw business takes and deal breakdowns, and Dubai lifestyle moments built to stop a scroll.",
        ],
      },
      {
        heading: "Surface",
        step: 2,
        body: [
          "Each moment was cut for YouTube Shorts, Instagram Reels and TikTok, with tighter hooks and pacing built for short-form retention.",
        ],
      },
      {
        heading: "Saturate",
        step: 3,
        body: [
          "Clippers posted on their own pages and output ramped up fast: 5 clips on day one, then around 90 to 100 clips a day from day four through the second week. Every clip was reviewed before it could earn, and clippers were only paid on approved clips.",
        ],
      },
      {
        heading: "What were the results?",
        points: [
          "8,000,170 views across 1,701 clips in 26 days",
          "$0.31 per 1,000 views",
          "129,200 likes, comments and shares",
          "4,703 views per clip on average",
          "The best clip, a YouTube Short, reached 425,565 views",
        ],
      },
      {
        heading: "Where did the views come from?",
        body: [
          "YouTube Shorts brought 5.91 million views, 74% of the total, from 1,087 clips. Instagram Reels brought 1.14 million and TikTok 0.94 million. TikTok had the best engagement at 2.6%, against 1.5% on Shorts and Reels.",
        ],
      },
      {
        heading: "How much of it was paid for?",
        body: [
          "Only 150 of the 1,701 clips were paid. The other 1,551 never earned anything and still brought in 4.2 million views, more than half the total. That is how paying per approved clip works: the campaign pays for the clips that make it, and every other clip is extra reach.",
        ],
      },
    ],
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
    spotlight: {
      label: "Family Ties YouTube channel",
      to: "+2M views",
      note: "Extra views on the show's own channel, driven by the clips.",
    },
    story: [
      {
        heading: "Who is Family Ties?",
        body: [
          "Family Ties is a weekly podcast hosted by brothers Manny, Jed and Tobi Brown, Tobi being one of the Sidemen. It mixes football, family and everyday conversation, runs on the chemistry between the three of them, and has a loyal, highly engaged audience on YouTube and social.",
        ],
      },
      {
        heading: "Which episodes did we clip?",
        body: [
          "The brief was to get as much reach as possible out of very little source material. We worked from five guest episodes.",
        ],
        media: {
          kind: "people",
          items: [
            { name: "Big Zuu", img: "/case-studies/family-ties/big-zuu.webp", note: "Episode 8. BAFTA-winning chef, rapper and TV presenter, known for Big Zuu's Big Eats." },
            { name: "JME", img: "/case-studies/family-ties/jme.webp", note: "Episode 13. Grime artist and co-founder of Boy Better Know." },
            { name: "Harry Pinero", img: "/case-studies/family-ties/harry-pinero.webp", note: "Episode 29. Comedian and presenter, known for his viral street interviews." },
            { name: "Max Khadar", img: "/case-studies/family-ties/max-khadar.webp", note: "Episode 30. Content creator and personality." },
            { name: "Calfreezy", img: "/case-studies/family-ties/calfreezy.webp", note: "Episode 42. YouTuber from the Sidemen extended universe, known for football and lifestyle content." },
          ],
        },
      },
      {
        heading: "Source",
        step: 1,
        body: [
          "Clippers pulled the strongest moments from each episode: the funniest exchanges, the most relatable stories and the debates most likely to stop a scroll.",
        ],
      },
      {
        heading: "Surface",
        step: 2,
        body: [
          "Those moments were cut for fast feeds, with stronger hooks, tighter pacing and formats built for TikTok and Instagram Reels. Instead of betting on a handful of edits, the show got hundreds of angles on the same five episodes, each with a chance to reach a different audience.",
        ],
      },
      {
        heading: "Saturate",
        step: 3,
        body: [
          "The clips went out across a wide network of pages over 19 days, so the show kept showing up in the feeds where its audience already spends time. Every clip was reviewed before it could earn, and 495 were approved.",
        ],
      },
      {
        heading: "What were the results?",
        points: [
          "7,235,433 views across 1,083 clips in 19 days",
          "$0.41 per 1,000 views, on a $3,000 budget",
          "522,404 likes, comments and shares, a 7.2% engagement rate",
          "The best clip reached 1,336,269 views on TikTok",
          "2M+ additional views on the Family Ties YouTube channel",
        ],
      },
      {
        heading: "Where did the views come from?",
        body: [
          "TikTok brought 5.08 million views, 70% of the total, with 9.1% engagement. Instagram Reels brought 2.16 million at 2.7%. Podcast moments built around a reaction or a debate do especially well on TikTok, where the comments become part of the clip.",
        ],
      },
      {
        heading: "Is it normal that a few clips get most of the views?",
        body: [
          "Yes. The top 10 clips made up 53% of all views, and clips posted on March 22 alone brought in 1.74 million. Nobody can tell in advance which clip will break out, which is why a campaign posts hundreds of them.",
        ],
      },
    ],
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
    story: [
      {
        heading: "Who is Sparkle?",
        body: [
          "Sparkle is a Chicago R&B artist whose career started at the top. Her 1998 debut album reached number 3 on the Billboard 200, went gold, and produced Be Careful, a duet that held number 1 on Billboard's Hot R&B Airplay chart for six weeks. A long legal battle cost her the momentum that should have followed. In 2022 she returned with the Obstacle Course EP, her most personal work.",
        ],
      },
      {
        heading: "What was the problem?",
        body: [
          "A gold-certified artist with a Billboard number 1 had about 27,000 Instagram followers when the campaign launched. The music and the voice were there. The audience that would connect with them had simply never heard them. Two singles from the EP, Easy and We Are Ready, had no distribution behind them.",
        ],
      },
      {
        heading: "Why audio clipping?",
        body: [
          "Audio clipping is the most direct way to promote a song: the clip exists to get the track heard. Easy has an opening that stops a scroll, and We Are Ready carries the kind of emotional weight that earns a second listen. The campaign was kept tight: 119 clips, two songs, five days, on a $1,000 budget.",
        ],
      },
      {
        heading: "Source",
        step: 1,
        body: [
          "Clippers picked the strongest moments in both songs: the hooks, the chord changes and the lines most likely to make someone ask what they were listening to.",
        ],
      },
      {
        heading: "Surface",
        step: 2,
        body: [
          "119 clips were built around those moments, with the artist and track name on every clip, so a viewer could find the song without searching for it.",
        ],
      },
      {
        heading: "Saturate",
        step: 3,
        body: [
          "The clips went out over five days, almost all on Instagram Reels, where the songs clearly landed. Every clip was reviewed before it could earn.",
        ],
      },
      {
        heading: "What were the results?",
        points: [
          "5,118,917 views across 119 clips",
          "$0.20 per 1,000 views on a $1,000 budget",
          "43,016 views per clip on average",
          "199,548 likes, comments and shares, a 3.9% engagement rate",
          "93% of the views came from clips posted on May 27 and 28",
        ],
      },
      {
        heading: "What does it show?",
        body: [
          "A focused music campaign does not need a big budget to move. When the songs fit the format, a small number of well-made clips on one platform can put an artist in front of millions of people who had never heard her. The next step from here is a longer campaign that keeps the songs in feeds for weeks, not days.",
        ],
      },
    ],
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
    story: [
      {
        heading: "What was the brief?",
        body: [
          "Erinnerung is a German rap song about love and loss, with its own music video. The client asked us to lean into the love theme, and the one thing that mattered most was that every edit matched the mood of the song.",
        ],
      },
      {
        heading: "How did the campaign run?",
        body: [
          "Clippers worked from a set of formats built around the song, with the artist name and song title on screen in every clip:",
        ],
        points: [
          "Music video edits with the lyrics on screen",
          "Couple edits in the style of famous celebrity couples",
          "Chat slideshows that go from love messages to a breakup",
          "Late night drive POV clips with the lyrics",
          "Sad edits built around well-known film scenes",
        ],
      },
      {
        heading: "What were the results?",
        points: [
          "3,172,152 views across 559 clips in 24 days",
          "€0.79 per 1,000 views",
          "131,391 likes, comments and shares, a 4.1% engagement rate",
          "Instagram Reels brought 2.9 million views, 91% of the total",
        ],
      },
      {
        heading: "Why was the start slow?",
        body: [
          "The first ten days brought in 168,161 views from 204 clips. It took that long to find the formats that fit the song. Once they were clear, the campaign moved: the final seven days brought in 2.19 million views, 69% of the total, and the cost per 1,000 views came down from €1.50 at the start to €0.79 by the end.",
        ],
      },
      {
        heading: "What would we do differently?",
        points: [
          "Test formats with a small group of clippers before the full launch, so the slow start happens before the budget does.",
          "Put more of the budget on Instagram Reels, where this song clearly worked, and less on TikTok.",
          "Run longer. The campaign was still speeding up when it ended, and it missed the €0.50 target because of the first ten days.",
        ],
      },
    ],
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
