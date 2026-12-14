import "server-only";
import { cookies } from "next/headers";
import { dayPart, type DayPart } from "./day";

/** The viewer's part of the day as best the server can tell: their timezone cookie, else Rome. */
export async function serverDayPart(now = Date.now()): Promise<DayPart> {
  const raw = (await cookies()).get("ne_tz")?.value;
  let tz = "Europe/Rome";
  try {
    if (raw) {
      const t = decodeURIComponent(raw);
      new Intl.DateTimeFormat("en-GB", { timeZone: t });
      tz = t;
    }
  } catch {}
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(now));
  return dayPart(hour);
}
