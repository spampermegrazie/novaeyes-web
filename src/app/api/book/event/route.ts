import { getCalEvent } from "@/lib/cal";

// The event's length, location and booking questions, for calendars rendered without them
// (the one inside the reach estimator). The /book page gets them on the server.
export async function GET() {
  const event = await getCalEvent();
  if (!event) return Response.json({ error: "The calendar is not reachable right now." }, { status: 502 });
  return Response.json({ event });
}
