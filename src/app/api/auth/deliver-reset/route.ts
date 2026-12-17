import { backend } from "@/lib/dashboard/backend";
import { facts } from "@/content/facts";
import { sendEmail } from "@/lib/email";
import { passwordResetEmail, siteUrl } from "@/lib/email-templates";

// Called by the backend's auth function right after someone asks for a password reset, with the
// one-time token. We trade the token for the address it belongs to (the backend answers this once
// per token) and email the link. Nobody else learns the token: the person asking never sees it.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { token?: unknown };
  const token = typeof body.token === "string" && /^[a-f0-9]{64}$/.test(body.token) ? body.token : "";
  if (!token) return Response.json({ ok: false }, { status: 400 });
  let to: { email: string; name?: string };
  try {
    to = await backend<{ email: string; name?: string }>("auth/client-reset-lookup", { method: "POST", body: { token } });
  } catch {
    return Response.json({ ok: false }, { status: 404 });
  }
  const r = await sendEmail({
    to: to.email,
    replyTo: facts.email,
    ...passwordResetEmail({ name: to.name, link: `${siteUrl()}/app/reset?token=${token}` }),
  });
  return Response.json({ ok: r.ok });
}
