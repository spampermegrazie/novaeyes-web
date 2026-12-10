// Class strings for dashboard inputs and buttons. Kept out of the client files so server pages can use them too.

export const INPUT =
  "w-full border-b border-line bg-transparent py-2.5 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent disabled:opacity-50";

export const BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2 font-display text-xs font-semibold text-fg transition-[border-color,background-color,color] hover:border-muted/60 hover:bg-white/[0.03] disabled:cursor-wait disabled:opacity-60";
export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full border border-accent/60 bg-accent/15 px-4 py-2 font-display text-xs font-semibold text-fg shadow-[0_0_20px_rgb(var(--glow)/0.2)] transition-[background-color,box-shadow] hover:bg-accent/25 hover:shadow-[0_0_26px_rgb(var(--glow)/0.35)] disabled:cursor-wait disabled:opacity-60";
export const BTN_DANGER =
  "inline-flex items-center justify-center gap-2 rounded-full border border-red-500/30 px-4 py-2 font-display text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/10 disabled:cursor-wait disabled:opacity-60";
