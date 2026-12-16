import type { TagId } from "@/content/campaigns";

// Category tags for case studies: one label and one line icon each, in the accent blue.

export const TAGS: Record<TagId, { label: string; icon: string }> = {
  music: {
    label: "Music",
    icon: "M9 18V5l12-2v13 M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  },
  "combat-sports": {
    label: "Combat sports",
    // A boxing glove: the fist, the thumb and the cuff.
    icon: "M7.5 14V8.5A5.5 5.5 0 0 1 13 3h.5A5.5 5.5 0 0 1 19 8.5V11a4 4 0 0 1-4 4H7.5 M7.5 9H6a2 2 0 0 0 0 4h1.5 M7.5 15h9v4.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5Z",
  },
  podcast: {
    label: "Podcast",
    icon: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3",
  },
  legal: {
    label: "Legal",
    // Scales of justice: the post, the beam and two pans.
    icon: "M12 3v18 M7 21h10 M4 7h16 M12 3l1.2 1.2 M6.5 7 3.5 13a3 3 0 0 0 6 0Z M17.5 7l-3 6a3 3 0 0 0 6 0Z",
  },
  creator: {
    label: "Creator",
    icon: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z M4 21a8 8 0 0 1 16 0 M19 3l.6 1.4L21 5l-1.4.6L19 7l-.6-1.4L17 5l1.4-.6Z",
  },
};

export function TagIcon({ tag, className = "h-3.5 w-3.5" }: { tag: TagId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={TAGS[tag].icon} />
    </svg>
  );
}

export function CaseTag({ tag }: { tag: TagId }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-fg/90">
      <span className="text-accent">
        <TagIcon tag={tag} />
      </span>
      {TAGS[tag].label}
    </span>
  );
}

/** A campaign that is still running. */
export function LiveChip() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
      <span aria-hidden className="relative flex h-1.5 w-1.5">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 motion-reduce:animate-none" />
        <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
      </span>
      Ongoing
    </span>
  );
}
