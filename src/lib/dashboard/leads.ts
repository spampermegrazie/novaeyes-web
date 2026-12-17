import { estimatorConfig } from "@/content/estimator-config";
import type { Lead, LeadStage } from "./admin-data";

// Plain helpers for showing and exporting leads (no client or server-only code, so both can use them).

export const LEAD_STAGES: { id: LeadStage; label: string }[] = [
  { id: "estimate_requested", label: "New" },
  { id: "call_booked", label: "Call booked" },
  { id: "no_show", label: "No-show" },
  { id: "call_done", label: "Call done" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];

export const stageLabel = (s: string) => LEAD_STAGES.find((x) => x.id === s)?.label ?? s;

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M` : n >= 1_000 ? `${Math.round(n / 1_000)}K` : String(Math.round(n));
const range = (r: { low: number; high: number } | undefined, f: (n: number) => string) =>
  !r ? "" : r.low === r.high ? f(r.low) : `${f(r.low)} to ${f(r.high)}`;

export function nicheLabel(l: Lead) {
  const id = l.estimate_input?.nicheId ?? l.estimate_result?.niche;
  return estimatorConfig.niches.find((n) => n.id === id)?.label ?? id ?? "";
}

/** What the visitor typed in: a budget or a view target. */
export function askedFor(l: Lead) {
  const i = l.estimate_input;
  if (!i) return "";
  return i.mode === "views" ? `${compact(i.targetViews ?? 0)} views` : `${usd(i.budgetUsd ?? 0)} budget`;
}

/** What the estimator showed them: views for a budget, or the budget for a view target. */
export function estimateShown(l: Lead) {
  const r = l.estimate_result;
  if (!r) return "";
  return l.estimate_input?.mode === "views" ? `${range(r.budget_usd, usd)} budget` : `${range(r.views, compact)} views`;
}

/** Where they came from: campaign tags first, then the referring site, then direct. */
export function sourceOf(l: Lead) {
  const a = l.attribution ?? {};
  if (a.utm_source) return [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(" / ");
  if (a.referrer) {
    try {
      return new URL(a.referrer).hostname.replace(/^www\./, "");
    } catch {
      return a.referrer;
    }
  }
  return "Direct";
}

/** Why we may send this lead marketing email, in words. */
export function marketingLabel(l: Lead) {
  if (!l.newsletter_consent) return "No";
  if (l.marketing_basis === "notice") return `Notice on the form${l.country ? ` (${l.country})` : ""}`;
  return `Ticked the box${l.country ? ` (${l.country})` : ""}`;
}

/** The booking questions, as one line: the answers in the order Cal asked them. */
export function bookingAnswers(l: Lead) {
  const a = l.booking?.answers ?? {};
  return Object.values(a)
    .map((v) => (v === true ? "Yes" : String(v)))
    .filter(Boolean)
    .join(" / ");
}

const CSV_COLUMNS: [string, (l: Lead) => string | number | boolean | null | undefined][] = [
  ["Date", (l) => l.created_at],
  ["Email", (l) => l.email],
  ["Company", (l) => l.company],
  ["Name", (l) => l.name],
  ["Phone", (l) => l.phone],
  ["Stage", (l) => stageLabel(l.stage)],
  ["Call booked for", (l) => l.booked_for],
  ["Link", (l) => l.booking?.answers?.link as string | undefined],
  ["Brief", (l) => l.booking?.answers?.brief as string | undefined],
  ["Budget (booking)", (l) => l.booking?.answers?.budget as string | undefined],
  ["Other answers", (l) => {
    const rest = Object.entries(l.booking?.answers ?? {}).filter(([k]) => !["link", "brief", "budget"].includes(k));
    return rest.map(([k, v]) => `${k}: ${v === true ? "Yes" : v}`).join(" / ");
  }],
  ["Question", (l) => l.inquiry?.message],
  ["Budget (question)", (l) => l.inquiry?.budget],
  ["Link (question)", (l) => l.inquiry?.link],
  ["Question sent from", (l) => l.inquiry?.page],
  ["Niche", nicheLabel],
  ["Mode", (l) => l.estimate_input?.mode],
  ["Budget asked (USD)", (l) => l.estimate_input?.budgetUsd],
  ["Views asked", (l) => l.estimate_input?.targetViews],
  ["Views low", (l) => l.estimate_result?.views?.low],
  ["Views high", (l) => l.estimate_result?.views?.high],
  ["Budget low (USD)", (l) => l.estimate_result?.budget_usd?.low],
  ["Budget high (USD)", (l) => l.estimate_result?.budget_usd?.high],
  ["Marketing emails", (l) => (l.newsletter_consent ? "Yes" : "No")],
  ["Marketing basis", (l) => marketingLabel(l)],
  ["Country", (l) => l.country],
  ["Source", (l) => l.source],
  ["UTM source", (l) => l.attribution?.utm_source],
  ["UTM medium", (l) => l.attribution?.utm_medium],
  ["UTM campaign", (l) => l.attribution?.utm_campaign],
  ["UTM term", (l) => l.attribution?.utm_term],
  ["UTM content", (l) => l.attribution?.utm_content],
  ["Referrer", (l) => l.attribution?.referrer],
  ["Landing page", (l) => l.attribution?.landing_page],
  ["Notes", (l) => l.notes],
];

const cell = (v: unknown) => {
  if (v === null || v === undefined) return "";
  const s = String(v);
  // Quote every field that needs it, and defuse spreadsheet formulas from typed-in values.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function leadsCsv(leads: Lead[]) {
  const rows = [CSV_COLUMNS.map(([h]) => h), ...leads.map((l) => CSV_COLUMNS.map(([, f]) => f(l)))];
  return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

/** How many leads came in during the last `days` days. */
export function countSince(leads: Lead[], days: number) {
  const cutoff = Date.now() - days * 86_400_000;
  return leads.filter((l) => Date.parse(l.created_at) >= cutoff).length;
}
