// Which kind of campaign someone is after, from a booking answer or the estimator's niche.
// Drives the pre-call page (campaigns like theirs, the video) and the {proof} line in the booking emails.

export type Niche = "sports" | "music" | "podcast" | "creator" | "product";

export const NICHES: Niche[] = ["sports", "music", "podcast", "creator", "product"];

/** Reads a free-text or option label ("Sports or combat sports", "Podcast") into a niche. Null when unclear. */
export function nicheFrom(text: unknown): Niche | null {
  if (typeof text !== "string") return null;
  const t = text.toLowerCase();
  if (NICHES.includes(t as Niche)) return t as Niche;
  if (/sport|mma|fight|boxing|combat|football|soccer|league|club/.test(t)) return "sports";
  if (/music|song|single|album|artist|rap|label/.test(t)) return "music";
  if (/podcast|show|episode/.test(t)) return "podcast";
  if (/creator|personal brand|influencer|youtube channel|streamer/.test(t)) return "creator";
  if (/brand|product|app|startup|saas|ecommerce|e-commerce|logo/.test(t)) return "product";
  return null;
}
