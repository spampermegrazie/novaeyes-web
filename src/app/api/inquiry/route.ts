import { backend } from "@/lib/dashboard/backend";
import { facts } from "@/content/facts";
import { cancelEmails, emailConfigured, sendEmail } from "@/lib/email";
import { inquiryReply, notifyAddress, siteUrl } from "@/lib/email-templates";
import { INQUIRY_BUDGETS, INQUIRY_LIMITS } from "@/lib/inquiry";
import { marketingDecision } from "@/lib/consent";

// The inquiry form (under the calendar on /book, and in the footer everywhere else).
// Storage: the `leads` table, source "inquiry", through the dashboard backend, so it shows up at
// /app/admin/leads with the other leads. Email, only when RESEND_API_KEY and LEADS_FROM_EMAIL are set:
// an alert to LEADS_NOTIFY_EMAIL (or the public contact address) that you can answer with Reply,
// and a short automatic reply to the person, so they hear back the moment they send it.

type Body = {
  email?: string;
  link?: string;
  budget?: string;
  message?: string;
  newsletter?: boolean;
  page?: string;
  website?: string; // honeypot
  attribution?: Record<string, string>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Bots fill the hidden field. Pretend success so they learn nothing.
  if (body.website) return Response.json({ ok: true });

  const email = clip(body.email, 254).toLowerCase();
  const link = clip(body.link, INQUIRY_LIMITS.link);
  const budget = clip(body.budget, 60);
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!EMAIL_RE.test(email)) return Response.json({ error: "Enter a valid email.", field: "email" }, { status: 400 });
  if (!link) return Response.json({ error: "Add your website or main social account.", field: "link" }, { status: 400 });
  if (!(INQUIRY_BUDGETS as readonly string[]).includes(budget)) {
    return Response.json({ error: "Pick a budget, or Not sure yet.", field: "budget" }, { status: 400 });
  }
  if (message.length < 2) return Response.json({ error: "Write your question.", field: "message" }, { status: 400 });
  if (message.length > INQUIRY_LIMITS.message) {
    return Response.json({ error: `Keep it under ${INQUIRY_LIMITS.message.toLocaleString("en-US")} characters.`, field: "message" }, { status: 400 });
  }

  const attribution: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "landing_page", "referrer"]) {
    const v = clip(body.attribution?.[k], 500);
    if (v) attribution[k] = v;
  }
  const page = clip(body.page, 300);

  try {
    const saved = await backend<{ cancel?: string[] }>("api/leads", {
      method: "POST",
      body: { kind: "inquiry", email, company: link, inquiry: { link, budget, message, page }, attribution, ...marketingDecision(request.headers, body.newsletter) },
    });
    // They wrote in: the 3-day estimate follow-up would now be noise.
    await cancelEmails(saved?.cancel);
  } catch (e) {
    console.error("[inquiry] not saved:", e instanceof Error ? e.message : e);
    if (process.env.NODE_ENV === "production") {
      return Response.json({ error: `We could not send that. Email us at ${facts.email}.` }, { status: 502 });
    }
  }

  if (emailConfigured()) {
    const cameFrom = attribution.utm_source
      ? [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign].filter(Boolean).join(" / ")
      : attribution.referrer || "Direct";
    await Promise.all([
      sendEmail({
        to: notifyAddress(),
        replyTo: email,
        subject: `new question: ${link}`,
        text: [
          `${email} sent a question from the site. Hit reply to answer them, the promise is within 24 hours.`,
          "",
          message,
          "",
          `Website or social: ${link}`,
          `Budget: ${budget}`,
          `Sent from: ${page || "the website"}`,
          `Came from: ${cameFrom}`,
          "",
          `All leads: ${siteUrl()}/app/admin/leads`,
        ].join("\n"),
      }),
      sendEmail({ to: email, replyTo: facts.email, ...inquiryReply() }),
    ]);
  }

  return Response.json({ ok: true });
}
