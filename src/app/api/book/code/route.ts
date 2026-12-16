import { getCalEvent, sendCalCode } from "@/lib/cal";

// Sends the one-time code Cal asks for when the event verifies the booker's email.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = body.email?.trim().toLowerCase() ?? "";
  if (!EMAIL_RE.test(email) || email.length > 254) return Response.json({ error: "Enter a valid email." }, { status: 400 });
  const event = await getCalEvent();
  if (!event) return Response.json({ error: "The calendar is not reachable right now." }, { status: 502 });
  try {
    const sent = await sendCalCode(email, event.id);
    if (!sent) return Response.json({ error: "We could not send the code. Check the email and try again." }, { status: 502 });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[book] code", err);
    return Response.json({ error: "We could not send the code. Try again in a minute." }, { status: 502 });
  }
}
