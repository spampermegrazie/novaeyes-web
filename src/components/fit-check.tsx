import Link from "next/link";
import { facts } from "@/content/facts";
import { ShinyButton } from "./ui/shiny-button";

// Homepage: is NovaEyes a fit? Two columns, read in five seconds. No inputs, no score: a fit on the left,
// not a fit on the right, one call to action underneath. Everything is plain HTML so search and AI can quote it.

const FIT = ["You own video worth clipping", "You want millions of views", "You want to pay per verified view", `You can spend ${facts.minimumBudgetLabel} or more`];

const NOT_FIT = [`Your budget is under ${facts.minimumBudgetLabel}`, "You need guaranteed sales", "Views must land on your own account", "You do not own the content"];

function Mark({ yes }: { yes: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
        yes ? "border-accent/60 bg-accent/15 text-accent shadow-[0_0_14px_rgb(var(--glow)/0.35)]" : "border-line text-muted"
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {yes ? <path d="m3.5 8.5 3 3 6-7" /> : <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />}
      </svg>
    </span>
  );
}

function Column({ yes, title, items }: { yes: boolean; title: string; items: string[] }) {
  return (
    <div className="relative bg-bg p-6 sm:p-10">
      {yes && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_0%_0%,rgb(var(--glow)/0.14),transparent)]"
        />
      )}
      <h3 className="relative">
        <span className={`font-label text-[10px] tracking-[0.14em] uppercase ${yes ? "text-accent" : "text-muted"}`}>{title}</span>
      </h3>
      <ul className="relative mt-6">
        {items.map((t) => (
          <li key={t} className="flex items-center gap-4 border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0">
            <Mark yes={yes} />
            <span className={`text-base sm:text-lg ${yes ? "text-fg" : "text-muted"}`}>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FitCheck() {
  return (
    <section id="is-novaeyes-a-fit" className="mx-auto max-w-6xl px-6 pb-24 sm:px-10 lg:px-12">
      <p className="font-label text-[10px] tracking-[0.14em] text-muted uppercase">Fit check</p>
      <h2 className="mt-4 max-w-3xl text-3xl tracking-tight text-balance sm:text-4xl">
        Is NovaEyes a fit? <span className="text-muted">The short answer.</span>
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2">
        <Column yes title="A fit if" items={FIT} />
        <Column yes={false} title="Not a fit if" items={NOT_FIT} />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <ShinyButton href="/book" className="px-5 py-2.5 text-sm">
          Book a 15-minute reach audit
        </ShinyButton>
        <Link href="/reach-estimator" className="font-display text-sm font-semibold text-accent transition-colors hover:text-fg">
          Estimate your reach →
        </Link>
      </div>
    </section>
  );
}
