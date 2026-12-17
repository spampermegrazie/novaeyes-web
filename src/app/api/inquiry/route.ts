import { backend } from "@/lib/dashboard/backend";
import { facts } from "@/content/facts";
import { publicCampaigns } from "@/content/campaigns";
import { INQUIRY_BUDGETS, INQUIRY_LIMITS } from "@/lib/inquiry";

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
    await backend("api/leads", {
      method: "POST",
      body: { kind: "inquiry", email, company: link, inquiry: { link, budget, message, page }, attribution },
    });
  } catch (e) {
    console.error("[inquiry] not saved:", e instanceof Error ? e.message : e);
    if (process.env.NODE_ENV === "production") {
      return Response.json({ error: `We could not send that. Email us at ${facts.email}.` }, { status: 502 });
    }
  }

  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.LEADS_FROM_EMAIL;
  if (resendKey && from) {
    const send = (payload: Record<string, unknown>) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, ...payload }),
      });
    const cameFrom = attribution.utm_source
      ? [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign].filter(Boolean).join(" / ")
      : attribution.referrer || "Direct";

    const [alert, reply] = await Promise.all([
      send({
        to: process.env.LEADS_NOTIFY_EMAIL || facts.email,
        reply_to: email,
        subject: `New inquiry: ${link}`,
        text: [
          `${email} asked a question on the website. Reply to this email to answer them.`,
          "",
          message,
          "",
          `Website or social: ${link}`,
          `Budget: ${budget}`,
          `Sent from: ${page || "the website"}`,
          `Came from: ${cameFrom}`,
          "",
          `All leads: ${facts.url}/app/admin/leads`,
        ].join("\n"),
      }),
      send({
        to: email,
        reply_to: facts.email,
        subject: "We got your question",
        text: autoReply(message),
      }),
    ]);
    if (!alert.ok) console.error("[inquiry] alert email failed", alert.status);
    if (!reply.ok) console.error("[inquiry] reply email failed", reply.status);
  }

  return Response.json({ ok: true });
}

function autoReply(message: string) {
  const cases = [...publicCampaigns]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3)
    .map((c) => `- ${c.client}: ${c.viewsLabel} views. ${facts.url}/case-studies/${c.slug}`);
  return [
    "Thanks for reaching out to NovaEyes.",
    "",
    "A person reads every message here, and you will hear back within 24 hours, usually sooner.",
    "",
    `The short version of how we work: you send the content you want pushed, our network of ${facts.clippersLabel} clippers turns it into short clips on TikTok, Instagram, YouTube and X, and you pay for verified views.`,
    `How it works: ${facts.url}/how-it-works`,
    "",
    "A few campaigns we ran:",
    ...cases,
    "",
    `Want answers faster? Book a 30-minute reach audit: ${facts.url}/book`,
    "",
    facts.founder,
    `Founder, ${facts.name}`,
    "",
    "Your message:",
    ...message.split("\n").map((l) => `> ${l}`),
  ].join("\n");
}
