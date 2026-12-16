// Shared by the booking calendar (browser) and the Cal API helpers (server): types and date math.
// Days are handled as YYYY-MM-DD strings in the visitor's chosen time zone, the way Cal returns them.

export type BookingField = {
  slug: string;
  type: "text" | "textarea" | "select" | "radio" | "number" | "url" | "phone" | "checkbox";
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
};

export type CalEvent = {
  id: number;
  title: string;
  length: number;
  location: string;
  verifyEmail: boolean;
  fields: BookingField[];
};

export type Month = { y: number; m: number }; // m is 0 to 11

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
export const daysIn = ({ y, m }: Month) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
/** Blank cells before the 1st in a Monday-first week. */
export const leadingBlanks = ({ y, m }: Month) => (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
export const addMonths = ({ y, m }: Month, n: number): Month => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 });
export const monthIndex = ({ y, m }: Month) => y * 12 + m;

export function todayIn(tz: string) {
  const key = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const [y, m, d] = key.split("-").map(Number);
  return { y, m: m - 1, d, key };
}

export function detectZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function detect12h() {
  try {
    const hc = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hourCycle;
    return hc === "h12" || hc === "h11";
  } catch {
    return false;
  }
}

export function zoneOffset(tz: string) {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
      .formatToParts(new Date())
      .find((p) => p.type === "timeZoneName");
    return part?.value ?? "";
  } catch {
    return "";
  }
}

export function allZones(current: string) {
  let list: string[] = [];
  try {
    list = Intl.supportedValuesOf("timeZone");
  } catch {
    list = [];
  }
  if (!list.includes("UTC")) list = [...list, "UTC"];
  if (!list.includes(current)) list = [current, ...list];
  return list;
}

export const zoneName = (tz: string) => tz.replace(/_/g, " ").replace(/\//g, " / ");

export function fmtTime(iso: string, tz: string, h12: boolean) {
  const opts: Intl.DateTimeFormatOptions = h12
    ? { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }
    : { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz };
  return new Intl.DateTimeFormat("en-US", opts).format(new Date(iso)).replace(/\s?([AP])M$/, (_, x) => ` ${x.toLowerCase()}m`);
}

export function fmtDay(key: string, style: "long" | "short" = "long") {
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: style,
    month: style === "long" ? "long" : "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export const fmtMonth = ({ y, m }: Month) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));

/** The day (YYYY-MM-DD) an instant falls on in a time zone. */
export const dayOf = (iso: string, tz: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

export const plusMinutes = (iso: string, min: number) => new Date(Date.parse(iso) + min * 60000).toISOString();
