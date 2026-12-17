import type { Niche } from "@/lib/niche";

// The pre-call page (/thank-you): what the video is, what it covers, and which campaigns to show,
// per kind of campaign. The booking calendar adds ?for=<niche> from the booking answers; without it
// the general version shows. To give a niche its own video, set its wistia id here.

export type PrecallVersion = {
  /** Wistia media id of the video. */
  wistia: string;
  lead: string;
  /** Case study slugs, best match first. */
  campaigns: string[];
};

const GENERAL_VIDEO = "ci5t6tbqwh";

export const PRECALL: Record<Niche | "general", PrecallVersion> = {
  general: {
    wistia: GENERAL_VIDEO,
    lead: "5 minutes on how we get clients millions of views, so on the call we skip the basics and go straight into your plan.",
    campaigns: ["alex-schor", "brave-cf"],
  },
  sports: {
    wistia: GENERAL_VIDEO,
    lead: "5 minutes on how we get fight nights and clubs millions of views, so on the call we go straight into the plan for your events.",
    campaigns: ["oktagon-mma", "brave-cf"],
  },
  music: {
    wistia: GENERAL_VIDEO,
    lead: "5 minutes on how we push songs to millions of views, so on the call we go straight into the plan for your release.",
    campaigns: ["alex-schor", "dardan"],
  },
  podcast: {
    wistia: GENERAL_VIDEO,
    lead: "5 minutes on how we turn episodes into millions of views, so on the call we go straight into the plan for your show.",
    campaigns: ["family-ties", "ahmed-amwell"],
  },
  creator: {
    wistia: GENERAL_VIDEO,
    lead: "5 minutes on how we turn videos you already made into millions of views, so on the call we go straight into your plan.",
    campaigns: ["ahmed-amwell", "rob-the-bank"],
  },
  product: {
    wistia: GENERAL_VIDEO,
    lead: "5 minutes on how clips that point at one link sell products, so on the call we go straight into the plan for yours.",
    campaigns: ["rob-the-bank", "brave-cf"],
  },
};

/** What the video goes through, in plain words. */
export const PRECALL_TOPICS = [
  { t: "Why hiring editors doesn't scale", b: "Fixed costs, limited output, and no guarantee anyone watches." },
  { t: "Paying for views, not effort", b: "You pay per 1,000 verified views from the audience you pick. A clip that flops costs nothing." },
  { t: "One video, hundreds of clips", b: "Every strong moment gets cut, captioned and posted by a different account." },
  { t: "Why volume makes reach predictable", b: "With thousands of accounts posting, a hit stops being luck." },
];

export const PRECALL_PREP = [
  { t: "Watch the video", b: "5 minutes. It saves us 15 on the call." },
  { t: "Have your content open", b: "The videos, episodes or songs you want pushed. Links are fine." },
  { t: "Know your budget range", b: "A range is enough. It decides the reach we can plan for." },
  { t: "Bring whoever signs off", b: "If someone else approves budget, invite them. One call instead of two." },
];
