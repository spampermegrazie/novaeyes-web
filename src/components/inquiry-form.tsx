"use client";

// A short question form for people who are not ready to book a call. Lives under the calendar on
// /book and at the top of the footer everywhere else. Posts to /api/inquiry, which saves a lead and,
// once email is set up, alerts NovaEyes and sends the person an automatic reply.

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { facts } from "@/content/facts";
import { getAttribution } from "@/lib/attribution";
import { INQUIRY_BUDGETS, INQUIRY_LIMITS } from "@/lib/inquiry";
import { Chips, Field, INPUT } from "./form-bits";
import { MarketingConsent } from "./marketing-consent";
import { ShinyButton } from "./ui/shiny-button";

export function InquiryForm({ id = "inquiry" }: { id?: string }) {
  const [email, setEmail] = useState("");
  const [link, setLink] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [field, setField] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setField("");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, link, budget, message, newsletter: marketing, website: honeypot, page: window.location.pathname, attribution: getAttribution() }),
      });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: string };
      if (!res.ok || !d.ok) {
        setField(d.field ?? "");
        setError(d.error || `We could not send that. Email us at ${facts.email}.`);
        return;
      }
      setSent(true);
    } catch {
      setError(`We could not send that. Email us at ${facts.email}.`);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="py-2">
        <p className="flex items-center gap-3 font-display text-2xl font-semibold tracking-tight">
          <span aria-hidden className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_rgb(var(--glow))]" />
          Sent.
        </p>
        <p className="mt-3 max-w-md leading-relaxed text-muted">
          You will hear back at {email} within 24 hours. If it is urgent, write to{" "}
          <a href={`mailto:${facts.email}`} className="text-fg underline underline-offset-4">
            {facts.email}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="@container" aria-describedby={error ? `${id}-error` : undefined}>
      <div className="grid gap-x-8 gap-y-7 @xl:grid-cols-2">
        <Field label="Work email" required error={field === "email"}>
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
        </Field>
        <Field label="Your website or main social account" required error={field === "link"}>
          <input
            required
            maxLength={INQUIRY_LIMITS.link}
            placeholder="instagram.com/yourbrand"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className={INPUT}
          />
        </Field>
        <div className="@xl:col-span-2">
          <Chips name={`${id}-budget`} label="Distribution budget" options={INQUIRY_BUDGETS} value={budget} onChange={setBudget} required error={field === "budget"} />
        </div>
        <div className="@xl:col-span-2">
          <Field label="Your question" required error={field === "message"}>
            <textarea
              required
              rows={3}
              maxLength={INQUIRY_LIMITS.message}
              placeholder="Pricing, how it works, whether your content fits. Anything."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${INPUT} resize-none`}
            />
          </Field>
        </div>
      </div>
      <MarketingConsent checked={marketing} onChange={setMarketing} className="mt-7" />
      {/* Honeypot: hidden from people, filled by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden />
      {error && (
        <p id={`${id}-error`} className="mt-6 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <ShinyButton type="submit" disabled={busy}>
          {busy ? "Sending" : "Send question"}
        </ShinyButton>
        <p className="text-xs text-muted">
          A person replies within 24 hours.{" "}
          <Link href="/privacy" className="text-fg/80 underline underline-offset-4 hover:text-fg">
            Privacy
          </Link>
        </p>
      </div>
    </form>
  );
}
