import type { Campaign } from "./campaigns";

// Vertical landing pages. Facts come from the live site and the campaign dashboards.
// Writing rules: plain words, the answer first, real numbers, no claims about competitors.

export type Vertical = {
  path: string;
  name: string; // short label for links
  campaignSlugs: Campaign["slug"][];
  title: string; // <title>, the template adds "| NovaEyes"
  description: string; // meta description, under ~160 characters
  h1: string;
  lead: string[]; // first paragraphs: what it is, the proof, who it's for
  sections: { heading: string; body: string[] }[];
  steps: string[]; // how a campaign runs
  sendUs: string[]; // what the client provides
  forWho: string[];
  faqs: { q: string; a: string }[];
  // Optional: the content formats we post for this vertical (shown as tiles).
  formats?: { title: string; body: string }[];
  // Optional: related blog posts, linked from the FAQ column.
  guides?: { href: string; label: string }[];
};

export const verticals: Vertical[] = [
  {
    path: "/sports-clipping",
    name: "Sports",
    campaignSlugs: ["brave-cf", "oktagon-mma"],
    title: "Sports Clipping for Clubs, Leagues and Athletes",
    description:
      "We turn sports footage into thousands of short clips across TikTok, Reels, Shorts and X, for any sport. Your budget pays out per verified view.",
    h1: "Sports clipping",
    lead: [
      "Sports clipping means turning your match footage, highlights and behind-the-scenes video into short clips that thousands of creators post on their own pages. It works for any sport: football, basketball, tennis, motorsport, combat sports and more. Your budget pays out per verified view.",
      "Our published sports results so far come from combat sports. BRAVE CF reached 52.1 million views at $0.21 per thousand views, and Oktagon MMA reached 24.7 million views in 19 days.",
    ],
    sections: [
      {
        heading: "Which sports work as short clips?",
        body: [
          "Any sport with moments people want to see again: goals, dunks, aces, overtakes, saves and finishes. The big plays are only part of it. Reactions, press conferences, warm-ups, locker room footage and fan moments often travel just as far.",
          "Each sport has its own audience on each platform, so the same moment gets cut differently for TikTok, Reels, Shorts and X.",
        ],
      },
      {
        heading: "What about broadcast rights?",
        body: [
          "We only clip footage you own or have the rights to share. If a broadcaster or league holds the match footage, we work with what you control, such as your own cameras, training, interviews and behind the scenes, and we follow any timing rules you have, like waiting a set number of days after a match.",
        ],
      },
      {
        heading: "When should a sports campaign run?",
        body: [
          "Around the moments fans already care about: the build-up to a big match or event, the start of a season, tournaments, signings and finals. Clips posted in those windows ride interest that is already there, which is when they do the most for tickets, streams and merch.",
        ],
      },
    ],
    steps: [
      "We go through your footage and pick the moments with the strongest hooks: the big plays, the reactions and the stories around them.",
      "We brief our clippers. They cut each moment for every platform and post it on their own pages.",
      "Every week we check what is working and move the budget toward the clips and formats that perform.",
    ],
    sendUs: [
      "Match and event footage you own",
      "Highlights and recap videos",
      "Interviews, press conferences and media days",
      "Training, behind-the-scenes and fan footage",
    ],
    forWho: [
      "Clubs and teams",
      "Leagues, federations and tournaments",
      "Sports events, from marathons to motorsport",
      "Athletes building their own brand",
      "Sports media channels and podcasts",
    ],
    faqs: [
      {
        q: "Which sports do you clip?",
        a: "Any sport where you own or can share the footage, including football, basketball, tennis, motorsport, combat sports and esports. What matters is the footage, not the sport.",
      },
      {
        q: "Do you have results outside combat sports?",
        a: "Our published sports case studies are in combat sports so far: BRAVE CF and Oktagon MMA. Other sports run through the same network, the same review and the same pay per verified view.",
      },
      {
        q: "Can you clip footage our broadcaster or league owns?",
        a: "Only with permission. We use footage you own or have the rights to share, and we follow the timing rules your broadcaster or league sets.",
      },
      {
        q: "How much does a sports campaign cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Your cost per 1,000 views depends on your footage, the sport and your goals.",
      },
    ],
    guides: [
      { href: "/blog/sports-content-distribution", label: "Sports content goes viral on its own. The problem is nobody is distributing it." },
      { href: "/blog/world-cup-2026-brands-without-sponsorship", label: "You don't need a $65 million sponsorship to be in the World Cup conversation." },
    ],
  },
  {
    path: "/combat-sports-clipping",
    name: "Combat sports",
    campaignSlugs: ["brave-cf", "oktagon-mma"],
    title: "Combat Sports Clipping for MMA and Boxing",
    description:
      "We turn fight footage into thousands of short clips across TikTok, Reels, Shorts and X. BRAVE CF got 52.1M views at $0.21 CPM. You pay per verified view.",
    h1: "Combat sports clipping",
    lead: [
      "Combat sports clipping means turning your fight footage into short clips that thousands of creators post on their own pages. Your budget pays out per verified view.",
      "For BRAVE CF we did this with 5,247 clips. The campaign reached 52.1 million views in six weeks at $0.21 per thousand views.",
    ],
    sections: [
      {
        heading: "Why does fight footage work so well as short clips?",
        body: [
          "Knockouts, submissions and walkouts already last 15 to 60 seconds, so there is very little editing to do. The best moments are short by nature.",
          "Fans also go looking for highlights between events, so clips find an audience quickly. And every fight card has a build-up window, which means clips can push ticket and pay-per-view interest right when it matters.",
        ],
      },
      {
        heading: "Which platforms do the clips go out on?",
        body: [
          "TikTok, Instagram Reels, YouTube Shorts and X, all from the same footage. Fans tend to discover fighters on TikTok, follow them on Instagram and watch full breakdowns on YouTube, so one campaign reaches all of it at once.",
        ],
      },
    ],
    steps: [
      "We go through your footage and pick the moments with the strongest hooks: finishes, trash talk, walkouts and crowd reactions.",
      "We brief our clippers. They cut each moment for every platform and post it on their own pages.",
      "Every week we check what is working and move the budget toward the clips and formats that perform.",
    ],
    sendUs: [
      "Full fights from events you own",
      "Highlights and recap videos",
      "Press conferences, face-offs and interviews",
      "Walkouts, training and behind-the-scenes footage",
    ],
    forWho: [
      "MMA promotions, from regional to international",
      "Boxing, kickboxing and Muay Thai events",
      "Grappling and BJJ organizations",
      "Combat sports media channels",
      "Fighters building their own brand",
    ],
    faqs: [
      {
        q: "Do you only work with big promotions?",
        a: "No. What matters is how much strong footage you have, not how big your promotion is. Regional events with good footage they own do well.",
      },
      {
        q: "Can you clip moments our broadcaster has rights to?",
        a: "We only use footage you own, and we follow the timing rules your broadcaster sets, such as holding back finishes for a set number of days after the event.",
      },
      {
        q: "How much does a combat sports campaign cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. At the $0.21 CPM from the BRAVE CF campaign, a $3,000 view pool would buy about 14 million views, but your CPM depends on your footage and your goals.",
      },
      {
        q: "What is the $700,000 revenue figure for BRAVE CF?",
        a: "It is the revenue from the two fight nights the campaign ran around, BRAVE 100 and BRAVE 101. We do not credit it to the clips: a fight night sells for many reasons, and clipping is one of them.",
      },
    ],
  },
  {
    path: "/gaming-clipping",
    name: "Gaming",
    campaignSlugs: [],
    title: "Gaming Clipping for Game Studios and Esports",
    description:
      "We turn gameplay, trailers and updates into thousands of short clips on TikTok, Reels, Shorts and X to push wishlists and downloads. Pay per verified view.",
    h1: "Gaming clipping",
    lead: [
      "Gaming clipping means turning your gameplay, trailers, updates and esports footage into short clips that thousands of creators post on their own pages. Each clip points people to one place, like your store page, a wishlist or a pre-registration link. Your budget pays out per verified view.",
      "It works for indie and AA studios, publishers, mobile games and esports teams, at launch and for every update after it.",
    ],
    sections: [
      {
        heading: "Which game footage works best as short clips?",
        body: [
          "Moments that make people want to play: a clutch play, a funny bug, a boss fight, a satisfying build or a big reveal. Gameplay usually beats polished cinematics, because it shows what playing the game actually feels like.",
          "One trailer can become dozens of clips, and every update, season or event adds new ones.",
        ],
      },
      {
        heading: "How do clips help a game launch?",
        body: [
          "A trailer gets a few days of attention. Clips keep the game in the feed for weeks: before launch to build wishlists or pre-registrations, at launch to drive downloads, and after launch with every patch and season so players come back.",
        ],
      },
      {
        heading: "What about esports?",
        body: [
          "Plays, reactions and rivalries from matches and tournaments make strong clips. We only use footage you own or have the rights to share, and we follow the timing rules your tournament or league sets.",
        ],
      },
    ],
    steps: [
      "We go through your footage and pick the moments with the strongest hooks: plays, reveals, reactions and the funny stuff.",
      "We brief our clippers. They cut each moment for every platform and post it on their own pages, with your store or wishlist link where the platform allows.",
      "Every week we check what is working and move the budget toward the clips and formats that perform.",
    ],
    sendUs: [
      "Gameplay capture and trailers",
      "Update, season and roadmap footage",
      "Stream VODs and creator content you have the rights to",
      "Your store page, wishlist or pre-registration link",
    ],
    forWho: [
      "Indie and AA studios",
      "Publishers launching a new title",
      "Mobile games",
      "Esports teams, leagues and tournaments",
      "Gaming creators and streamers",
    ],
    formats: [
      { title: "Gameplay highlights", body: "The plays, fails and moments that show what the game feels like." },
      { title: "Trailer cuts", body: "One trailer cut into many short clips, each opening on a different hook." },
      { title: "Update and season drops", body: "New content, patches and events, clipped while players are talking about them." },
      { title: "Creator and streamer moments", body: "Reactions and highlights from streams and creator videos you have the rights to." },
      { title: "Esports plays", body: "Big plays and rivalries from matches you own or can share." },
    ],
    faqs: [
      {
        q: "Do you work with indie games or only big studios?",
        a: "Both. What matters is footage worth watching, not the size of the studio. A strong indie game with good gameplay can do very well.",
      },
      {
        q: "Can clips push wishlists, pre-registrations or downloads?",
        a: "That is what most game campaigns aim for. Each clip points to one store page or link, so you can see what the views turn into. We do not guarantee installs: you pay for verified views.",
      },
      {
        q: "Can you clip esports matches?",
        a: "Yes, if you own the footage or have the rights to share it. We follow the timing and rights rules of your tournament or league.",
      },
      {
        q: "How much does a gaming campaign cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Your cost per 1,000 views depends on your footage, your audience and your goals.",
      },
    ],
    guides: [
      { href: "/blog/game-launch-trailers-distribution", label: "You spent $2 million on a launch trailer. It got 48 hours of attention." },
      { href: "/blog/gaming-esports-content-distribution", label: "Gaming brands are sponsoring streamers and praying. There is a smarter way to buy reach." },
    ],
  },
  {
    path: "/music-clipping",
    name: "Music",
    campaignSlugs: ["alex-schor", "sparkle"],
    title: "Music Clipping for Artists and Labels",
    description:
      "Music clipping puts your song in thousands of short clips across TikTok, Reels, Shorts and X. Alex Schor grew from 170K to 650K monthly Spotify listeners.",
    h1: "Music clipping",
    lead: [
      "Music clipping means getting your song into thousands of short clips that creators post on their own pages, so people keep hearing it in their feed. Your budget pays out per verified view.",
      "For Alex Schor that meant 2,444 clips and 189.9 million views at $0.13 per thousand views. His monthly Spotify listeners went from 170,000 to 650,000.",
    ],
    sections: [
      {
        heading: "How do short clips turn into streams?",
        body: [
          "Someone hears a hook in a clip, looks the song up and streams it. When the same song shows up on hundreds of pages in the same week, that happens a lot.",
          "During the Alex Schor campaign, 480,000 new monthly listeners came in on Spotify.",
        ],
      },
      {
        heading: "Can a small budget still work?",
        body: [
          "Yes. Sparkle ran two singles from a comeback EP through a focused campaign. $1,000 bought 5.1 million views from clips posted over five days, at $0.20 per thousand views.",
        ],
      },
    ],
    steps: [
      "We pick the moments most likely to send people to your song: hooks, punchlines, freestyles and reactions.",
      "Clippers cut those moments for each platform and post them across TikTok, Reels, Shorts and X.",
      "Every week we put more budget behind the clips that are working.",
    ],
    sendUs: [
      "Music videos and visualizers",
      "Studio sessions and freestyles",
      "Behind-the-scenes and tour footage",
      "Interviews, podcast appearances and live performances",
    ],
    forWho: [
      "Independent artists with a library of content",
      "Artists with a single, EP or album coming out",
      "Labels running campaigns for several artists",
      "Personality-driven artists with freestyles, studio footage and reactions",
    ],
    faqs: [
      {
        q: "Can you guarantee more streams?",
        a: "No. Results depend on the song, the content and how the platforms behave that week. The Alex Schor numbers are a real result, not a promise.",
      },
      {
        q: "Do you work with independent artists?",
        a: "Yes. What matters is the content and whether it fits an audience, not whether you have a label.",
      },
      {
        q: "How much does a music campaign cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Our past music campaigns ran at $0.13 and $0.21 per thousand views.",
      },
      {
        q: "Do I need a music video?",
        a: "No. Studio clips, freestyles, interviews or live footage all work, as long as you own the content or have the rights to it.",
      },
    ],
  },
  {
    path: "/podcast-clipping",
    name: "Podcasts",
    campaignSlugs: ["family-ties"],
    title: "Podcast Clipping: Turn Episodes Into Reach",
    description:
      "We turn podcast episodes into hundreds of clips across TikTok, Reels, Shorts and X. 5 Family Ties episodes became 1,067 clips and 7.2M views for $3,000.",
    h1: "Podcast clipping",
    lead: [
      "Podcast clipping means turning your episodes into short clips that thousands of creators post on their own pages, so new people find your show. Your budget pays out per verified view.",
      "We did this for the Family Ties podcast with Tobi Brown. Five episodes became 1,067 clips and 7.2 million views on a $3,000 budget, and the show's YouTube channel picked up 2 million extra views.",
    ],
    sections: [
      {
        heading: "How many clips can one episode make?",
        body: [
          "A one-hour episode usually has 20 to 40 moments that work on their own. Different clippers cut the same moment in different ways, which is how five Family Ties episodes turned into 1,083 clips.",
          "You don't need to record anything new. The debates, stories and reactions your show already has are the clips.",
        ],
      },
      {
        heading: "How do clips grow the main show?",
        body: [
          "Clips are how people discover you. Someone sees a moment, wants the full conversation and goes to your channel. During the campaign, the Family Ties YouTube channel got 2 million extra views.",
        ],
      },
    ],
    steps: [
      "We go through your episodes and pick the debates, stories and reactions most likely to stop someone scrolling.",
      "Clippers cut those moments for TikTok, Reels, Shorts and X and post them on their own pages.",
      "Every week we look at what is working and push more budget behind it.",
    ],
    sendUs: ["Video episodes, edited or raw", "Your channel links, so clips can point back to the show", "Any topics or guests to keep out"],
    forWho: [
      "Shows with a library of video episodes",
      "Weekly shows with regular guests",
      "Personality-driven podcasts with loyal fans",
      "YouTube shows that want short-form reach",
      "Podcast networks with several shows",
    ],
    faqs: [
      {
        q: "How many episodes do I need to start?",
        a: "There is no fixed minimum. Family Ties started with five. More episodes give clippers more angles to work with.",
      },
      {
        q: "Does this work for audio-only podcasts?",
        a: "Clipping needs video. If your show is audio only, you would need to start recording video first, and we can suggest simple, low-cost setups.",
      },
      {
        q: "Can you guarantee more subscribers?",
        a: "No. Results depend on the show, the clips and the platforms during the campaign. The Family Ties numbers are a real result, not a promise.",
      },
      {
        q: "How much does a podcast campaign cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Family Ties ran at $0.41 per thousand views.",
      },
    ],
    guides: [
      { href: "/blog/why-podcasts-are-the-most-undervalued-distribution-asset-in-marketing-right-now", label: "Why podcasts are the most undervalued distribution asset in marketing right now" },
    ],
  },
  {
    path: "/app-and-startup-clipping",
    name: "Apps and startups",
    campaignSlugs: [],
    title: "App Clipping and TikTok Slideshows for Startups",
    description:
      "Demo clips, founder clips and TikTok slideshows posted by thousands of creators, to drive downloads and sign-ups for apps, SaaS and AI tools. Pay per verified view.",
    h1: "App and startup clipping",
    lead: [
      "App and startup clipping means getting your product in front of millions of people through short clips and TikTok slideshows that thousands of creators post on their own pages. Demos, founder clips, use cases and slideshows all point people to one place: your app store page, a sign-up link or a code. Your budget pays out per verified view.",
      "It is built for apps, SaaS and AI tools that need reach at launch and after it, without betting the budget on one ad or one influencer.",
    ],
    sections: [
      {
        heading: "What are TikTok slideshows, and why do apps use them?",
        body: [
          "A TikTok slideshow is a post made of photos or screenshots that people swipe through, usually with a line of text on each slide and a sound underneath. For apps they are a fast way to show a before and after, a list of tips that ends with your app, or a short story where your app is the answer.",
          "Slideshows take minutes to make, so the network can post many versions, test different hooks and keep the ones that work.",
        ],
      },
      {
        heading: "How do views turn into downloads and sign-ups?",
        body: [
          "Every clip and slideshow points to one place: your app store page, a sign-up link or a landing page with a code. Clippers put it where each platform allows, and we track which formats and hooks bring people through, so the budget moves to what converts.",
        ],
      },
    ],
    steps: [
      "You show us the product, who it is for and the moment it clicks. We turn that into a brief with the formats to test, including slideshows.",
      "Our clippers make clips and slideshows from your screen recordings, product shots and founder content, and post them on their own pages.",
      "Every week we check which formats and hooks bring people through and move the budget toward them.",
    ],
    sendUs: [
      "Access to the app, or a demo build",
      "Screen recordings, screenshots and brand assets",
      "Founder interviews, podcasts or launch videos, if you have them",
      "The link or code you want people to use",
    ],
    forWho: [
      "Consumer and mobile apps",
      "AI tools",
      "SaaS and productivity tools",
      "Startups launching a product or a big update",
      "Founders building in public",
    ],
    formats: [
      {
        title: "TikTok slideshows",
        body: "Swipeable photo and screenshot posts with a line of text on each slide: a before and after, a list that ends with your app, or a short story. Cheap to make in volume and easy to test.",
      },
      { title: "Demo clips", body: "Screen recordings cut to the moment the app does something people want." },
      { title: "Founder clips", body: "Short cuts from interviews, podcasts and launch videos where the founder explains the why." },
      { title: "Use-case clips", body: "Creators showing a real problem and the app solving it, in their own style." },
      { title: "Launch moments", body: "Launch days, big updates and milestones, clipped while the news is fresh." },
    ],
    faqs: [
      {
        q: "Do you make TikTok slideshows?",
        a: "Yes. Slideshows are one of the formats in app and startup campaigns, next to demo clips, founder clips and use-case clips. They are paid per verified view, the same way as video clips.",
      },
      {
        q: "Do I need existing video content?",
        a: "No. Screen recordings, screenshots and a clear brief are enough to start. Founder interviews and launch videos help if you have them.",
      },
      {
        q: "Can you guarantee downloads or sign-ups?",
        a: "No. You pay for verified views. We point every clip and slideshow at one link or code, so you can see exactly what the views turn into.",
      },
      {
        q: "How much does an app campaign cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Your cost per 1,000 views depends on the formats, your niche and your goals.",
      },
    ],
  },
  {
    path: "/logo-clipping",
    name: "Logo clipping",
    campaignSlugs: [],
    title: "Logo Clipping: Your Brand on Clips That Perform",
    description:
      "No video of your own? Logo clipping puts your logo, promo code and link on short clips that already perform, posted by creators. Pay per verified view.",
    h1: "Logo clipping",
    lead: [
      "Logo clipping puts your logo, promo code and website on short clips that already get attention, posted by thousands of creators on their own pages. Your budget pays out per verified view.",
      "It is made for brands that don't have their own video to clip. You send a logo and a link, and the clippers do the rest.",
    ],
    sections: [
      {
        heading: "How is logo clipping different from content clipping?",
        body: [
          "Content clipping cuts clips from your own videos and grows your own channels. Logo clipping puts your brand on other content that already holds attention, so the goal is awareness, brand searches and promo code use.",
        ],
      },
      {
        heading: "Why does logo clipping work?",
        body: [
          "You skip production entirely. Your brand rides on clips that are already proven to perform, instead of betting on new creative. And a promo code with a link gives viewers something to do, which you can track.",
        ],
      },
    ],
    steps: [
      "You send your logo, promo code, link and placement rules.",
      "Clippers add your brand to clips that already perform in your audience's niche and post them on their own pages.",
      "Every week we check which pages and formats bring the most views and code use, and shift budget there.",
    ],
    sendUs: [
      "Your logo in high resolution, ideally with a transparent background",
      "A promo code, if you have one",
      "The website or landing page to send people to",
      "Brand guidelines for how and where the logo can appear",
    ],
    forWho: [
      "Supplement and wellness brands without video production",
      "Apps and software products",
      "VPNs and consumer software",
      "Any brand that wants awareness and promo code use without making video",
    ],
    faqs: [
      {
        q: "Do I need my own video content?",
        a: "No. Logo clipping is made for brands without a content library. Your logo, code and link go on clips that already perform.",
      },
      {
        q: "How much does logo clipping cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Across our past campaigns, CPMs ranged from $0.13 to $0.41 per thousand views.",
      },
      {
        q: "How do I measure results?",
        a: "Views are tracked per clip in your campaign dashboard. Promo code use and visits from your link show you what those views turned into.",
      },
    ],
    guides: [
      { href: "/blog/billboards-vs-performance-clipping", label: "You are paying billboard prices for views nobody can prove happened" },
    ],
  },
  {
    path: "/product-clipping",
    name: "Product clipping",
    campaignSlugs: [],
    title: "Product Clipping: Creator Demos and Unboxings",
    description:
      "Product clipping gets creators to show your product in new short clips: demos, unboxings and reactions, posted across thousands of pages. Pay per verified view.",
    h1: "Product clipping",
    lead: [
      "Product clipping means creators make new short clips with your product in them: using it, unboxing it or reacting to it. Those clips go out across TikTok, Reels, Shorts and X on thousands of pages, and your budget pays out per verified view.",
      "It is for brands that have a product but no video library to clip from.",
    ],
    sections: [
      {
        heading: "How is product clipping different from logo clipping?",
        body: [
          "Logo clipping puts your logo on content that already exists. Product clipping puts the product itself in the clip, so people see it being used.",
        ],
      },
      {
        heading: "Why show the product instead of a logo?",
        body: [
          "Seeing a product in use answers questions a logo can't. Unboxings, demos and reactions are also formats that already do well on short-form platforms, so the clips fit right into the feed.",
        ],
      },
      {
        heading: "How do creators get the product?",
        body: [
          "We coordinate sending samples to the creators in the campaign. For apps and other digital products, we give them access instead.",
        ],
      },
    ],
    steps: [
      "We agree on the angles and the key points every clip should show.",
      "Creators make clips with your product and post them on their own pages.",
      "Every week we see which formats and pages perform and put more budget behind them.",
    ],
    sendUs: [
      "Product samples, or access to your digital product",
      "Brand guidelines and the key points to get across",
      "A promo code and link, if you have them",
      "Any disclosures your product category requires",
    ],
    forWho: [
      "Supplement and wellness brands",
      "Gaming peripherals and tech accessories",
      "Apps with an interface worth showing",
      "Consumer electronics and gadgets",
      "Any product that is easier to show than to describe",
    ],
    faqs: [
      {
        q: "Do I need existing video content?",
        a: "No. Creators make new clips around your product, so you don't need a video library.",
      },
      {
        q: "Are the clips marked as sponsored?",
        a: "Yes. Clips carry the disclosures the platforms and your product category require.",
      },
      {
        q: "How much does product clipping cost?",
        a: "Campaigns start at $3,000 and you pay per verified view. NovaEyes also charges a management fee: a percentage of the budget, added on top of it or taken out of it, depending on the campaign's complexity, deadlines and scale. Across our past campaigns, CPMs ranged from $0.13 to $0.41 per thousand views.",
      },
    ],
    guides: [
      { href: "/blog/supplement-brands-influencer-marketing-alternative", label: "Supplement brands are the biggest losers in the influencer economy. Here is the alternative." },
    ],
  },
];

export function getVertical(path: string) {
  const v = verticals.find((x) => x.path === path);
  if (!v) throw new Error(`Unknown vertical ${path}`);
  return v;
}
