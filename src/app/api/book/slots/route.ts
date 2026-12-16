import type { NextRequest } from "next/server";
import { getCalSlots } from "@/lib/cal";

// Open times for the booking calendar, between two days (inclusive) in the visitor's time zone.
const DAY = /^\d{4}-\d{2}-\d{2}$/;

function validZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const start = p.get("start") ?? "";
  const end = p.get("end") ?? "";
  const tz = p.get("tz") ?? "UTC";
  if (!DAY.test(start) || !DAY.test(end) || !validZone(tz)) {
    return Response.json({ error: "Invalid range." }, { status: 400 });
  }
  const span = (Date.parse(end) - Date.parse(start)) / 86400000;
  if (!(span >= 0 && span <= 62)) return Response.json({ error: "Invalid range." }, { status: 400 });

  try {
    const slots = await getCalSlots(start, end, tz);
    if (!slots) return Response.json({ error: "The calendar is not reachable right now." }, { status: 502 });
    // A short shared cache: many visitors look at the same month, availability changes slowly.
    return Response.json({ slots }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
  } catch (err) {
    console.error("[book] slots", err);
    return Response.json({ error: "The calendar is not reachable right now." }, { status: 502 });
  }
}
