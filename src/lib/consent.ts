// Marketing email consent, by the visitor's country.
//
// "opt-in": the EU and EEA, the UK, Switzerland, Canada, Australia and New Zealand require consent
// before marketing email, so these visitors see an unticked box and only get marketing if they tick it.
// "notice": everywhere else (for example the United States, where the law works on opt-out), the
// form says they will get the monthly email, and every marketing email carries an unsubscribe link.
// An unknown country counts as opt-in, the safe side.
//
// The form shows the right version from /api/geo, but the server decides again from the request
// when it saves the lead, so the browser can't change the basis.

const OPT_IN = new Set([
  // EU
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // EEA, UK, Switzerland
  "IS", "LI", "NO", "GB", "CH",
  // Consent laws for commercial email
  "CA", "AU", "NZ",
]);

export type MarketingMode = "opt-in" | "notice";

export function marketingMode(country: string | null | undefined): MarketingMode {
  const c = (country ?? "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(c) && !OPT_IN.has(c) ? "notice" : "opt-in";
}

/** Vercel's country header for the request (two letters), or null off Vercel. */
export const requestCountry = (headers: Headers) => headers.get("x-vercel-ip-country");

/** What to store with a lead: whether they get marketing, on what basis, and where they were. */
export function marketingDecision(headers: Headers, ticked: unknown) {
  const country = requestCountry(headers);
  const mode = marketingMode(country);
  const yes = mode === "notice" || ticked === true;
  return { newsletter_consent: yes, marketing_basis: yes ? (mode === "notice" ? "notice" : "opt_in") : null, country: country ?? null };
}

export const MARKETING_OFFER = "new case studies and CPM benchmarks, about once a month";
