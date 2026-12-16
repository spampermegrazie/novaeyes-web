"use client";

// First-touch attribution: the UTM source and landing page a visitor arrives with,
// passed to the estimator and Cal bookings. Kept in memory only, for the length of the visit:
// nothing is written to the browser (no cookie, no localStorage), so no consent banner is needed.
// Client-side navigation keeps it; a full reload or a new visit starts over.

export type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_page?: string;
  referrer?: string;
};

// Older versions stored this in localStorage under this key; it is cleared on the next visit.
const LEGACY_KEY = "ne_attr";
let current: Attribution | null = null;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export function captureAttribution() {
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Storage blocked: nothing to clean up.
  }
  if (current) return;
  try {
    const params = new URLSearchParams(window.location.search);
    const data: Attribution = {
      landing_page: window.location.pathname,
      referrer: document.referrer || undefined,
    };
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) data[k] = v;
    }
    current = data;
  } catch {
    // Attribution is a nice-to-have, never a blocker.
  }
}

export function getAttribution(): Attribution {
  // A form can render before the layout's capture effect has run on the first page of a visit.
  if (!current && typeof window !== "undefined") captureAttribution();
  return current ?? {};
}
