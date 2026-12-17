import { estimate, formatCompact, formatRange, formatUsd, type EstimateInput } from "@/lib/estimator";
import { backend } from "@/lib/dashboard/backend";
import { facts } from "@/content/facts";
import { marketingDecision } from "@/lib/consent";
import { cancelEmail, emailConfigured, sendEmail } from "@/lib/email";
import { estimateEmail, estimateFollowup, notifyAddress, siteUrl } from "@/lib/email-templates";

// Lead capture for the reach estimator.
// Storage: the `leads` table in the NovaEyes Supabase project, through the dashboard backend
// (POST api/leads, the same BACKEND_URL and BACKEND_ANON_KEY the dashboard uses). Master admins
// see and export them at /app/admin/leads. Email: Resend, sent only when RESEND_API_KEY and
// LEADS_FROM_EMAIL are set: the estimate, an alert to NovaEyes, and one follow-up held for 3 days.
//
// In production a lead that can't be saved shows the visitor an error (so they email us instead);
// it is never dropped silently. Only local development unlocks the estimate without saving.

type Body = {
  email?: string;
  company?: string;
  newsletter?: boolean;
  website?: string; // honeypot
  source?: string;
  input?: EstimateInput;
  attribution?: Record<string, string>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const consent = (b: Body) => marketingDecision(request.headers, b.newsletter);
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Bots fill the hidden field. Pretend success so they learn nothing.
  if (body.website) return Response.json({ ok: true });

  const email = body.email?.trim().toLowerCase() ?? "";
  const company = body.company?.trim() ?? "";
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return Response.json({ error: "Enter a valid email." }, { status: 400 });
  }
  if (!company || company.length > 200) {
    return Response.json({ error: "Enter your company or artist name." }, { status: 400 });
  }

  let result;
  try {
    if (!body.input) throw new Error("missing input");
    result = estimate(body.input);
  } catch {
    return Response.json({ error: "Invalid estimate input." }, { status: 400 });
  }

  const lead = {
    email,
    company,
    ...consent(body),
    source: body.source ?? "reach-estimator",
    estimate_input: body.input,
    estimate_result: {
      views: result.views,
      budget_usd: result.budgetUsd,
      cpm_usd: result.cpmUsd,
      clips: result.clips,
      likes: result.likes,
      shares: result.shares,
      comments: result.comments,
      engagement_pct: result.engagementPct,
      niche: result.niche.id,
    },
    attribution: body.attribution ?? {},
  };

  const allowUnsaved = process.env.NODE_ENV !== "production";
  const headline =
    result.mode === "budget"
      ? `${formatRange(result.views, formatCompact)} estimated views for ${formatUsd(result.budgetUsd.low)}`
      : `${formatRange(result.budgetUsd, formatUsd)} estimated budget for ${formatCompact(result.views.low)} views`;

  // The one follow-up, held by Resend for 3 days. Cancelled if they book, write in, or move stage.
  let followup: { id: string; at: string } | null = null;
  if (emailConfigured()) {
    const at = new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();
    const f = estimateFollowup({ company, headline });
    const sent = await sendEmail({ to: email, replyTo: facts.email, subject: f.subject, text: f.text, scheduledAt: at });
    if (sent.ok && sent.id) followup = { id: sent.id, at };
  }

  let stored = false;
  try {
    await backend<{ id: string }>("api/leads", {
      method: "POST",
      body: { ...lead, followup_email_id: followup?.id, followup_at: followup?.at },
    });
    stored = true;
  } catch (e) {
    console.error("[leads] could not save lead:", e instanceof Error ? e.message : e);
    if (followup) await cancelEmail(followup.id);
    if (!allowUnsaved) return Response.json({ error: "We could not save your request. Email us instead." }, { status: 502 });
  }

  // The estimate email answers the lead's own request, so it goes out now.
  let emailed = false;
  if (emailConfigured()) {
    const mail = estimateEmail({
      company,
      lines: [
        headline,
        `Niche: ${result.niche.label}`,
        `CPM range: ${formatRange(result.cpmUsd, formatUsd)}`,
        `Estimated clips: ${formatRange(result.clips, (n) => n.toLocaleString("en-US"))}`,
        `Estimated likes: ${formatRange(result.likes, formatCompact)}`,
        `Estimated shares: ${formatRange(result.shares, formatCompact)}`,
        `Estimated comments: ${formatRange(result.comments, formatCompact)}`,
        `Engagement rate: ${result.engagementPct}%`,
      ],
    });
    // Replies go to the real inbox, not the sending subdomain (which has no inbox).
    emailed = (await sendEmail({ to: email, replyTo: facts.email, ...mail })).ok;

    // A heads-up for NovaEyes, so a new lead gets a reply the same day.
    const a = lead.attribution as Record<string, string | undefined>;
    const cameFrom = a.utm_source ? [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(" / ") : a.referrer || "Direct";
    await sendEmail({
      to: notifyAddress(),
      replyTo: email,
      subject: `New lead: ${company}`,
      text: [
        `${company} (${email}) just unlocked an estimate.`,
        "",
        headline,
        `Niche: ${result.niche.label}`,
        `Came from: ${cameFrom}${a.landing_page ? `, landed on ${a.landing_page}` : ""}`,
        `Marketing emails: ${lead.newsletter_consent ? (lead.marketing_basis === "notice" ? `yes, by notice (${lead.country})` : "yes, ticked the box") : "no"}`,
        followup ? "A follow-up goes to them in 3 days unless they book or write in first." : "",
        "",
        `All leads: ${siteUrl()}/app/admin/leads`,
      ]
        .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
        .join("\n"),
    });
  }

  return Response.json({ ok: true, stored, emailed });
}
