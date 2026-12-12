// Safe on client and server.

/** Hours as a short duration: 40 min, 18 h, 3.2 days. */
export function duration(hours: number | null) {
  if (hours === null || !Number.isFinite(hours)) return "n/a";
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  const days = hours / 24;
  return `${days < 10 ? days.toFixed(1) : Math.round(days)} days`;
}
