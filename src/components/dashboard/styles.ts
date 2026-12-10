// Class strings for dashboard surfaces, inputs and buttons. Kept out of the client files so server
// pages can use them too. One surface (the tile), quiet filled buttons, the site's underline inputs.

/**
 * The one surface: a softly raised tile, no hairline grid. glow-tile (globals.css) lights its edge
 * where the pointer is, so every widget built on TILE or <Tile> gets the glow, now and later.
 */
export const TILE = "rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile";

export const INPUT =
  "w-full border-b border-white/10 bg-transparent py-2.5 text-[15px] outline-none transition-colors placeholder:text-muted/60 focus:border-accent disabled:opacity-50";

const BTN_BASE =
  "inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 font-display text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60";

export const BTN = `${BTN_BASE} bg-white/[0.07] text-fg hover:bg-white/[0.11]`;
export const BTN_PRIMARY = `${BTN_BASE} bg-accent text-white hover:bg-[#5491f7]`;
export const BTN_DANGER = `${BTN_BASE} bg-red-500/10 text-red-300 hover:bg-red-500/[0.16]`;
