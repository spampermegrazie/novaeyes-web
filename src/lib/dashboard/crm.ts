import type { Lead } from "./admin-data";
import { sourceOf } from "./leads";

// The sales side of the Leads page: what needs doing today, how leads move through the pipeline,
// and which sources turn into calls. Plain functions over the lead list, no server code.

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

export type Range = "30" | "90" | "all";
export const RANGES: { id: Range; label: string }[] = [
  { id: "30", label: "30 days" },
  { id: "90", label: "90 days" },
  { id: "all", label: "All time" },
];

export function inRange(leads: Lead[], range: Range, now = Date.now()) {
  if (range === "all") return leads;
  const cutoff = now - Number(range) * DAY;
  return leads.filter((l) => Date.parse(l.created_at) >= cutoff);
}

const booked = (l: Lead) => !!l.booked_for || ["call_booked", "no_show", "call_done", "won"].includes(l.stage);
const showed = (l: Lead) => ["call_done", "won"].includes(l.stage) || (l.stage === "lost" && !!l.booked_for);
const callPassed = (l: Lead, now: number) => !!l.booked_for && Date.parse(l.booked_for) < now;

export const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : null);
export const pctText = (p: number | null) => (p === null ? "n/a" : `${p}%`);

export type Funnel = {
  leads: number;
  booked: number;
  showed: number;
  won: number;
  noShows: number;
  /** Calls booked or done that still need a decision. */
  open: number;
  rates: { book: number | null; show: number | null; win: number | null; overall: number | null; noShow: number | null };
};

export function funnel(leads: Lead[]): Funnel {
  const b = leads.filter(booked);
  const s = leads.filter(showed);
  const w = leads.filter((l) => l.stage === "won");
  const ns = leads.filter((l) => l.stage === "no_show");
  return {
    leads: leads.length,
    booked: b.length,
    showed: s.length,
    won: w.length,
    noShows: ns.length,
    open: leads.filter((l) => l.stage === "call_booked" || l.stage === "call_done").length,
    rates: {
      book: pct(b.length, leads.length),
      show: pct(s.length, s.length + ns.length),
      win: pct(w.length, s.length),
      overall: pct(w.length, leads.length),
      // Of the calls whose outcome is known (attended or no-show).
      noShow: pct(ns.length, s.length + ns.length),
    },
  };
}

export type SourceRow = { source: string; leads: number; booked: number; won: number; bookRate: number | null };

/** Where leads came from (campaign tags, then referring site, then direct), and how each converts. */
export function bySource(leads: Lead[]): SourceRow[] {
  const map = new Map<string, Lead[]>();
  for (const l of leads) {
    const k = sourceOf(l);
    map.set(k, [...(map.get(k) ?? []), l]);
  }
  return [...map.entries()]
    .map(([source, ls]) => {
      const b = ls.filter(booked).length;
      return { source, leads: ls.length, booked: b, won: ls.filter((l) => l.stage === "won").length, bookRate: pct(b, ls.length) };
    })
    .sort((a, b) => b.leads - a.leads);
}

/** How leads arrived: the estimator, the question form or straight into the calendar. */
export function byEntry(leads: Lead[]) {
  const label = (l: Lead) => (l.source === "inquiry" ? "Question form" : l.source === "booking" ? "Booked directly" : "Reach estimator");
  const map = new Map<string, Lead[]>();
  for (const l of leads) map.set(label(l), [...(map.get(label(l)) ?? []), l]);
  return [...map.entries()]
    .map(([entry, ls]) => ({ entry, leads: ls.length, booked: ls.filter(booked).length, bookRate: pct(ls.filter(booked).length, ls.length) }))
    .sort((a, b) => b.leads - a.leads);
}

export type Todo = { id: string; tone: "urgent" | "do" | "info"; title: string; detail: string; leads: Lead[] };

/** What needs a person, most urgent first. Empty when the pipeline is clean. */
export function todos(leads: Lead[], now = Date.now()): Todo[] {
  const out: Todo[] = [];
  const age = (l: Lead) => now - Date.parse(l.created_at);
  const byCall = (a: Lead, b: Lead) => Date.parse(a.booked_for ?? "") - Date.parse(b.booked_for ?? "");

  const questions = leads.filter((l) => l.inquiry?.message && l.stage === "estimate_requested");
  const lateQuestions = questions.filter((l) => age(l) > DAY);
  if (lateQuestions.length) {
    out.push({
      id: "questions-late",
      tone: "urgent",
      title: `${lateQuestions.length} ${lateQuestions.length === 1 ? "question is" : "questions are"} past the 24 hours the site promises`,
      detail: "Reply by email, then move each one to a stage so it leaves this list.",
      leads: lateQuestions,
    });
  }
  const freshQuestions = questions.filter((l) => age(l) <= DAY);
  if (freshQuestions.length) {
    out.push({
      id: "questions",
      tone: "do",
      title: `Answer ${freshQuestions.length} new ${freshQuestions.length === 1 ? "question" : "questions"}`,
      detail: "The site promises a reply within 24 hours. A fast, specific answer books more calls than any follow-up.",
      leads: freshQuestions,
    });
  }

  const unresolved = leads.filter((l) => l.stage === "call_booked" && callPassed(l, now) && now - Date.parse(l.booked_for!) > HOUR).sort(byCall);
  if (unresolved.length) {
    out.push({
      id: "calls-unresolved",
      tone: "urgent",
      title: `${unresolved.length} ${unresolved.length === 1 ? "call has" : "calls have"} passed without an outcome`,
      detail: "Mark each one Call done or No-show. No-show emails them a rebook link automatically.",
      leads: unresolved,
    });
  }

  const upcoming = leads.filter((l) => l.stage === "call_booked" && l.booked_for && Date.parse(l.booked_for) >= now && Date.parse(l.booked_for) - now < 7 * DAY).sort(byCall);
  if (upcoming.length) {
    out.push({
      id: "calls-upcoming",
      tone: "info",
      title: `${upcoming.length} ${upcoming.length === 1 ? "call" : "calls"} in the next 7 days`,
      detail: "Open each one before the call: their answers, their estimate and where they came from. Reminders go out the day before and an hour before.",
      leads: upcoming,
    });
  }

  const decisions = leads.filter((l) => l.stage === "call_done" && now - Date.parse(l.updated_at) > 3 * DAY);
  if (decisions.length) {
    out.push({
      id: "decisions",
      tone: "do",
      title: `${decisions.length} ${decisions.length === 1 ? "call is" : "calls are"} waiting on a decision for 3+ days`,
      detail: "Send the proposal or a short check-in, then mark Won or Lost. Deals left in Call done go cold.",
      leads: decisions,
    });
  }

  const noShows = leads.filter((l) => l.stage === "no_show" && now - Date.parse(l.updated_at) > 2 * DAY && now - Date.parse(l.updated_at) < 14 * DAY);
  if (noShows.length) {
    out.push({
      id: "no-shows",
      tone: "do",
      title: `${noShows.length} ${noShows.length === 1 ? "no-show hasn't" : "no-shows haven't"} rebooked`,
      detail: "They got the automatic rebook email. One short personal message from you is the last try before Lost.",
      leads: noShows,
    });
  }

  const quiet = leads.filter(
    (l) => l.source === "reach-estimator" && l.stage === "estimate_requested" && !l.booked_for && !l.followup_email_id && age(l) > 4 * DAY && age(l) < 30 * DAY,
  );
  if (quiet.length) {
    out.push({
      id: "estimates-quiet",
      tone: "do",
      title: `${quiet.length} estimate ${quiet.length === 1 ? "lead went" : "leads went"} quiet after the follow-up`,
      detail: "Look at the budget they entered. Worth a personal email if they fit, otherwise mark Lost to keep the list honest.",
      leads: quiet,
    });
  }

  const pending = leads.filter((l) => l.followup_email_id && l.followup_at && Date.parse(l.followup_at) > now);
  if (pending.length) {
    out.push({
      id: "followups",
      tone: "info",
      title: `${pending.length} automatic ${pending.length === 1 ? "follow-up is" : "follow-ups are"} scheduled`,
      detail: "Each goes 3 days after the estimate, unless the lead books, writes in or you move their stage first.",
      leads: pending,
    });
  }
  return out;
}

/** Plain-language reading of the numbers. Says so when there is too little data to read anything. */
export function insights(f: Funnel, sources: SourceRow[]): string[] {
  if (f.leads < 10) return [`${f.leads} ${f.leads === 1 ? "lead" : "leads"} in this period. Under 10, the rates below are noise; read them once you have more.`];
  const out: string[] = [];
  if (f.rates.book !== null) {
    if (f.rates.book < 15) out.push(`Only ${f.rates.book}% of leads book a call. The gap is between the estimate and the calendar: answer questions faster and make the booking link the next step in every email.`);
    else if (f.rates.book >= 30) out.push(`${f.rates.book}% of leads book a call. That is strong; more traffic to the estimator is the lever now.`);
    else out.push(`${f.rates.book}% of leads book a call.`);
  }
  if (f.showed + f.noShows >= 4 && f.rates.noShow !== null && f.rates.noShow >= 25) {
    out.push(`${f.rates.noShow}% of calls are no-shows. Reminders already go out; a short personal confirmation the day before cuts this further.`);
  }
  if (f.showed >= 4 && f.rates.win !== null) {
    out.push(f.rates.win < 20 ? `${f.rates.win}% of held calls close. Look at what the lost ones had in common: budget, niche or timing.` : `${f.rates.win}% of held calls close.`);
  }
  const best = sources.filter((s) => s.leads >= 5).sort((a, b) => (b.bookRate ?? 0) - (a.bookRate ?? 0))[0];
  if (best && best.bookRate) out.push(`Best source by booking rate: ${best.source}, ${best.bookRate}% of its ${best.leads} leads booked.`);
  return out;
}

/** The single next step for one lead, for its detail page. */
export function nextStep(l: Lead, now = Date.now()): string {
  const age = now - Date.parse(l.created_at);
  if (l.stage === "call_booked" && l.booked_for) {
    return Date.parse(l.booked_for) > now
      ? "Call coming up. Read their answers and estimate below, and open their link before you join."
      : "The call time has passed. Mark it Call done or No-show (No-show emails them a rebook link).";
  }
  if (l.stage === "call_done") return "Send the proposal or a check-in, then mark Won or Lost.";
  if (l.stage === "no_show") return "They got the rebook email. If they haven't rebooked in 2 days, write to them yourself, then mark Lost if nothing comes back.";
  if (l.stage === "won") return "Won. Create their client account so they can follow the campaign.";
  if (l.stage === "lost") return "Lost. Note why below, it shows patterns over time.";
  if (l.inquiry?.message) return age > DAY ? "Their question is past 24 hours. Reply now." : "Reply to their question by email within 24 hours.";
  if (l.followup_email_id && l.followup_at) return "The automatic follow-up goes out in a few days unless they book first. Write yourself if they look like a strong fit.";
  return "No booking yet. If the budget fits, a short personal email beats waiting.";
}
