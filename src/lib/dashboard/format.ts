// Number formatting shared by the dashboard (server and client).

const compactFmt = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const fullFmt = new Intl.NumberFormat("en-US");

export const compact = (n: number) => compactFmt.format(n);
export const full = (n: number) => fullFmt.format(Math.round(n));

export function money(n: number, symbol = "$") {
  const digits = Math.abs(n) < 100 && !Number.isInteger(n) ? 2 : 0;
  const abs = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${n < 0 ? "-" : ""}${symbol}${abs}`;
}

export function cpmLabel(v: number | null, symbol = "$") {
  return v === null ? "n/a" : `${symbol}${v.toFixed(2)}`;
}

export function pct(part: number, whole: number) {
  return whole > 0 ? Math.round((part / whole) * 100) : null;
}

export function ago(iso: string | null) {
  if (!iso) return "No activity";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years > 1 ? "s" : ""} ago`;
}
