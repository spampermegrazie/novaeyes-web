"use client";

import { useState } from "react";
import Link from "next/link";
import { facts } from "@/content/facts";
import { MARK_PATH, MARK_VIEWBOX } from "./brand";
import { ShinyButton } from "./ui/shiny-button";

// Homepage: a ten-second fit check, in one calm panel. Tap the pills that are true, the ring fills and
// the verdict changes. Deal breakers sit underneath as a single line. Everything is in the server HTML.

const CRITERIA = [
  { id: "content", label: "I have video worth clipping" },
  { id: "scale", label: "I want millions of views" },
  { id: "performance", label: "I want to pay per verified view" },
  { id: "budget", label: `I can spend ${facts.minimumBudgetLabel} or more` },
  { id: "rights", label: "I own the content" },
];

const DEAL_BREAKERS = [`a budget under ${facts.minimumBudgetLabel}`, "you need guaranteed sales", "views must land on your own account"];

function verdictFor(score: number) {
  if (score === 0) return { title: "Tap what is true", body: "Five checks, ten seconds." };
  if (score <= 2) return { title: "Not a fit yet", body: "Clipping works best when most of these are true." };
  if (score <= 4) return { title: "Close. Worth a call.", body: "We can tell you in 15 minutes." };
  return { title: "You are a fit", body: "Book a reach audit and we plan the campaign." };
}

export function FitCheck() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const score = CRITERIA.filter((c) => on[c.id]).length;
  const verdict = verdictFor(score);
  const R = 40;
  const C = 2 * Math.PI * R;

  return (
    <section id="is-novaeyes-a-fit" className="mx-auto max-w-6xl px-6 pb-24 sm:px-10 lg:px-12">
      <p className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">Fit check</p>
      <h2 className="mt-4 max-w-3xl text-3xl tracking-tight text-balance sm:text-4xl">
        Is NovaEyes a fit? <span className="text-muted">Find out in ten seconds.</span>
      </h2>

      <div className="relative mt-10 overflow-hidden rounded-3xl border border-line bg-bg-raised/30">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.3),transparent)] transition-opacity duration-500 lg:right-[8%]"
          style={{ opacity: 0.2 + (score / CRITERIA.length) * 0.8 }}
        />
        <div className="relative grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-center lg:gap-16">
          {/* the checks */}
          <div className="min-w-0">
            <p className="text-sm text-muted">Tap what is true for you</p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {CRITERIA.map((c) => {
                const checked = !!on[c.id];
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() => setOn((s) => ({ ...s, [c.id]: !s[c.id] }))}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2.5 text-left text-sm transition-[border-color,background-color,color,box-shadow] duration-300 ${
                        checked
                          ? "border-accent/70 bg-accent/10 text-fg shadow-[0_0_20px_rgb(var(--glow)/0.2)]"
                          : "border-line bg-bg/60 text-fg/80 hover:border-muted/50 hover:text-fg"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                          checked ? "border-accent bg-accent text-accent-ink" : "border-muted/50"
                        }`}
                      >
                        <svg viewBox="0 0 16 16" className={`h-2.5 w-2.5 transition-opacity ${checked ? "opacity-100" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m3.5 8.5 3 3 6-7" />
                        </svg>
                      </span>
                      {c.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-7 text-sm leading-relaxed text-muted">
              <span className="mr-2 font-label text-[9px] tracking-[0.14em] uppercase">Not a fit if</span>
              {DEAL_BREAKERS.join(", ")}.
            </p>
          </div>

          {/* the verdict */}
          <div className="flex items-center gap-6 border-t border-line pt-8 lg:flex-col lg:gap-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-14 lg:text-center">
            <div className="relative h-24 w-24 shrink-0 lg:h-28 lg:w-28">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r={R} fill="none" stroke="var(--line)" strokeWidth="5" />
                <circle
                  cx="50"
                  cy="50"
                  r={R}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - score / CRITERIA.length)}
                  className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                  style={{ filter: score ? "drop-shadow(0 0 5px rgb(59 130 246 / 0.8))" : "none" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <svg viewBox={MARK_VIEWBOX} className={`h-2.5 w-auto transition-opacity duration-300 ${score === CRITERIA.length ? "opacity-100" : "opacity-40"}`} aria-hidden>
                  <path fillRule="evenodd" d={MARK_PATH} fill="var(--fg)" />
                </svg>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums" aria-live="polite">
                  {score}
                  <span className="text-sm text-muted">/{CRITERIA.length}</span>
                </p>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold tracking-tight">{verdict.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{verdict.body}</p>
              <div className="mt-4 flex lg:justify-center">
                {score >= 3 ? (
                  <ShinyButton href="/book" className="px-5 py-2.5 text-sm">
                    Book a reach audit
                  </ShinyButton>
                ) : (
                  <Link href="/reach-estimator" className="font-display text-sm font-semibold text-accent transition-colors hover:text-fg">
                    Estimate your reach →
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
