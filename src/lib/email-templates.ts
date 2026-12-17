import { facts } from "@/content/facts";

// Every automatic email's wording, in one place. Plain text, written as Andrea, short, one or two
// links at most. The admin Emails page previews these with sample data.

/** Where links in emails point. SITE_URL until nova-eyes.com points at this site, then the domain. */
export const siteUrl = () => (process.env.SITE_URL || facts.url).replace(/\/$/, "");

const SIGN = [facts.founder, `Founder, ${facts.name}`, facts.url.replace(/^https?:\/\//, "")].join("\n");
const first = (name?: string | null) => (name ?? "").trim().split(/\s+/)[0] || "";
const hi = (name?: string | null) => (first(name) ? `Hi ${first(name)},` : "Hi,");

export type Mail = { subject: string; text: string };

// Leads

export function estimateEmail(p: { company: string; lines: string[] }): Mail {
  return {
    subject: "Your NovaEyes reach estimate",
    text: [
      `Here is your NovaEyes reach estimate for ${p.company}.`,
      "",
      ...p.lines,
      "",
      "Based on ranges from past campaigns, not a guarantee.",
      "",
      `Want the exact plan? Book a 30-minute reach audit: ${siteUrl()}/book`,
      "",
      SIGN,
    ].join("\n"),
  };
}

export function estimateFollowup(p: { company: string; headline: string }): Mail {
  return {
    subject: `Your estimate for ${p.company}`,
    text: [
      "Hi,",
      "",
      `A few days ago you ran a reach estimate for ${p.company}: ${p.headline}.`,
      "",
      "Those numbers are ranges. On a 30-minute call I look at your actual content and turn them into a plan: which moments to clip, which platforms, what it costs per 1,000 views for your audience.",
      "",
      `Pick a time here: ${siteUrl()}/book`,
      "",
      "Or just reply to this email with your questions.",
      "",
      SIGN,
    ].join("\n"),
  };
}

export function inquiryReply(message: string): Mail {
  return {
    subject: "We got your question",
    text: [
      "Thanks for reaching out to NovaEyes.",
      "",
      "A person reads every message here, and you will hear back within 24 hours, usually sooner.",
      "",
      `While you wait, here are the campaigns we have run, with the numbers: ${siteUrl()}/case-studies`,
      "",
      `Want answers faster? Book a 30-minute reach audit: ${siteUrl()}/book`,
      "",
      SIGN,
      "",
      "Your message:",
      ...message.split("\n").map((l) => `> ${l}`),
    ].join("\n"),
  };
}

export function noShowEmail(p: { name?: string | null }): Mail {
  return {
    subject: "Missed you today",
    text: [
      hi(p.name),
      "",
      "Looks like today's call didn't work out. No problem, it happens.",
      "",
      `Pick a new time here: ${siteUrl()}/book`,
      "",
      "Or reply with two times that suit you and I'll send the invite.",
      "",
      SIGN,
    ].join("\n"),
  };
}

// Calls

export function reminderDayBefore(p: { name?: string | null; when: string; meetUrl?: string | null; rescheduleUrl: string }): Mail {
  return {
    subject: "Tomorrow: your NovaEyes reach audit",
    text: [
      hi(p.name),
      "",
      `Quick reminder: we're talking ${p.when}.`,
      "",
      p.meetUrl ? `Join here: ${p.meetUrl}` : "The Google Meet link is in your calendar invite.",
      "",
      "Bring the content you want to push and any numbers you already have. You leave with a view estimate, a CPM range and a campaign outline.",
      "",
      `Need another time? ${p.rescheduleUrl}`,
      "",
      SIGN,
    ].join("\n"),
  };
}

export function reminderHourBefore(p: { name?: string | null; time: string; meetUrl?: string | null }): Mail {
  return {
    subject: `In 1 hour: NovaEyes reach audit at ${p.time}`,
    text: [
      hi(p.name),
      "",
      `We start at ${p.time}.`,
      "",
      p.meetUrl ? `Join here: ${p.meetUrl}` : "The Google Meet link is in your calendar invite.",
      "",
      "See you there.",
      "",
      SIGN,
    ].join("\n"),
  };
}

// Client dashboard logins

export function clientWelcome(p: { name?: string | null; clientName?: string | null; login: string; tempPassword: string }): Mail {
  return {
    subject: "Your NovaEyes dashboard login",
    text: [
      hi(p.name),
      "",
      `Here is your login for the NovaEyes dashboard${p.clientName ? ` for ${p.clientName}` : ""}. You can follow every campaign there: views, clips, spend and reports, updated as they come in.`,
      "",
      `Sign in: ${siteUrl()}/app/login`,
      `Username or email: ${p.login}`,
      `Temporary password: ${p.tempPassword}`,
      "",
      "You pick your own password the first time you sign in.",
      "",
      SIGN,
    ].join("\n"),
  };
}

export function tempPasswordEmail(p: { name?: string | null; login: string; tempPassword: string }): Mail {
  return {
    subject: "Your new NovaEyes dashboard password",
    text: [
      hi(p.name),
      "",
      "Your NovaEyes dashboard password was reset.",
      "",
      `Sign in: ${siteUrl()}/app/login`,
      `Username or email: ${p.login}`,
      `Temporary password: ${p.tempPassword}`,
      "",
      "You pick your own password when you sign in.",
      "",
      SIGN,
    ].join("\n"),
  };
}

export function passwordResetEmail(p: { name?: string | null; link: string }): Mail {
  return {
    subject: "Reset your NovaEyes dashboard password",
    text: [
      hi(p.name),
      "",
      "Someone asked to reset the password for your NovaEyes dashboard. If that was you, set a new one here:",
      "",
      p.link,
      "",
      "The link works once and expires in one hour. If you didn't ask for this, ignore this email and nothing changes.",
      "",
      SIGN,
    ].join("\n"),
  };
}

// Alerts to NovaEyes

export const notifyAddress = () => process.env.LEADS_NOTIFY_EMAIL || facts.email;
