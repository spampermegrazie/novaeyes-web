import { facts } from "@/content/facts";

// Every automatic email's wording, in one place, written the way Andrea writes to clients:
// Hey + first name, short lines, one idea each, one proof point at most, one link, an easy ask,
// signed just Andrea. Lowercase subjects, like a person typing them. No headings, no bullet
// lists, no sign-off block. The admin Emails page previews these with sample data.

/** Where links in emails point. SITE_URL until nova-eyes.com points at this site, then the domain. */
export const siteUrl = () => (process.env.SITE_URL || facts.url).replace(/\/$/, "");

const first = (name?: string | null) => (name ?? "").trim().split(/\s+/)[0] || "";
const hey = (name?: string | null) => (first(name) ? `Hey ${first(name)},` : "Hey,");
const lines = (...l: (string | false | null | undefined)[]) => l.filter((x): x is string => typeof x === "string").join("\n");

export type Mail = { subject: string; text: string };

/** One campaign that matches what they do, said the way you'd say it on a call. */
export function proofFor(niche?: string | null): string {
  const u = siteUrl();
  switch (niche) {
    case "sports":
      return `For Oktagon MMA we did 24.7M views in 19 days around their Frankfurt stadium show: ${u}/case-studies/oktagon-mma`;
    case "podcast":
      return `For Family Ties, the Sidemen podcast, 5 episodes turned into 7.2M views and 2M+ extra views on their main channel: ${u}/case-studies/family-ties`;
    case "music":
      return `For Alex Schor we did 189.9M views and his Spotify went from 170K to 650K monthly listeners: ${u}/case-studies/alex-schor`;
    case "creator":
      return `For Ahmed Amwell we turned videos he'd already made into 9.2M views in under a month: ${u}/case-studies/ahmed-amwell`;
    default:
      return `For BRAVE CF we did 52.1M views in 6 weeks: ${u}/case-studies/brave-cf`;
  }
}

// Leads

export function estimateEmail(p: { company: string; headline: string; details: string[] }): Mail {
  return {
    subject: `your estimate for ${p.company}`,
    text: lines(
      "Hey,",
      "",
      `Here's what the estimator came up with for ${p.company}: ${p.headline}.`,
      "",
      ...p.details,
      "",
      "These are ranges from our past campaigns, so the real number depends on your content and who you want to reach.",
      `If you want real numbers, jump on a quick call and I'll look at your actual content: ${siteUrl()}/book`,
      "",
      "Andrea",
    ),
  };
}

export function estimateFollowup(p: { company: string; headline: string; niche?: string | null }): Mail {
  return {
    subject: `quick one about ${p.company}`,
    text: lines(
      "Hey,",
      "",
      `Saw you ran an estimate for ${p.company} a few days ago (${p.headline}).`,
      proofFor(p.niche),
      "",
      `Worth 30 minutes to see what that looks like with your content? ${siteUrl()}/book`,
      "Or just reply here if you've got questions.",
      "",
      "Andrea",
    ),
  };
}

export function inquiryReply(): Mail {
  return {
    subject: "got your message",
    text: lines(
      "Hey,",
      "",
      "Got your message, I'll get back to you within a day.",
      `If it's easier to talk it through, grab a slot here: ${siteUrl()}/book`,
      "",
      "Andrea",
    ),
  };
}

export function noShowEmail(p: { name?: string | null }): Mail {
  return {
    subject: "missed you today",
    text: lines(
      hey(p.name),
      "",
      "Looks like we missed each other today, no worries.",
      `Grab another slot whenever works: ${siteUrl()}/book`,
      "",
      "Andrea",
    ),
  };
}

// Calls

export function reminderDayBefore(p: { name?: string | null; when: string; meetUrl?: string | null; rescheduleUrl: string }): Mail {
  return {
    subject: "talk tomorrow",
    text: lines(
      hey(p.name),
      "",
      `Just a reminder we're talking ${p.when}.`,
      p.meetUrl ? `Link: ${p.meetUrl}` : "The Meet link is in your calendar invite.",
      "",
      "If you've got content you want to push, have it open, makes it way easier to give you real numbers.",
      `Something came up? Move it here: ${p.rescheduleUrl}`,
      "",
      "Andrea",
    ),
  };
}

export function reminderHourBefore(p: { name?: string | null; time: string; meetUrl?: string | null }): Mail {
  return {
    subject: "see you in an hour",
    text: lines(
      hey(p.name),
      "",
      `See you at ${p.time}.`,
      p.meetUrl ? `Link: ${p.meetUrl}` : "The Meet link is in your calendar invite.",
      "",
      "Andrea",
    ),
  };
}

// Client dashboard logins

export function clientWelcome(p: { name?: string | null; clientName?: string | null; login: string; tempPassword: string }): Mail {
  return {
    subject: "your NovaEyes dashboard",
    text: lines(
      hey(p.name),
      "",
      `Your dashboard${p.clientName ? ` for ${p.clientName}` : ""} is ready. Every clip, the views and the spend, updated as they come in.`,
      "",
      `Login: ${siteUrl()}/app/login`,
      `Username: ${p.login}`,
      `Temporary password: ${p.tempPassword}`,
      "",
      "It'll ask you to set your own password the first time you sign in.",
      "",
      "Andrea",
    ),
  };
}

export function tempPasswordEmail(p: { name?: string | null; login: string; tempPassword: string }): Mail {
  return {
    subject: "new dashboard password",
    text: lines(
      hey(p.name),
      "",
      "I reset your dashboard password, here's a temporary one:",
      "",
      `Login: ${siteUrl()}/app/login`,
      `Username: ${p.login}`,
      `Temporary password: ${p.tempPassword}`,
      "",
      "You'll pick your own when you sign in.",
      "",
      "Andrea",
    ),
  };
}

export function passwordResetEmail(p: { name?: string | null; link: string }): Mail {
  return {
    subject: "reset your dashboard password",
    text: lines(
      hey(p.name),
      "",
      "Here's the link to set a new password for your NovaEyes dashboard:",
      p.link,
      "",
      "Works once, for one hour. If you didn't ask for this, ignore it and nothing changes.",
      "",
      "Andrea",
    ),
  };
}

// Alerts to NovaEyes

export const notifyAddress = () => process.env.LEADS_NOTIFY_EMAIL || facts.email;
