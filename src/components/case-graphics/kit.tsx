import type { ReactNode } from "react";
import { CONTAINER, SectionHead } from "@/components/page-kit";
import { InView } from "./in-view";

// The frame every case study graphic sits in, in the homepage's section style: a small label,
// a heading that states the finding (plain part, muted part), the graphic, and its source.

export const fmt = (n: number) => n.toLocaleString("en-US");
export const fmtM = (n: number, d = 2) => `${(n / 1_000_000).toFixed(d)}M`;

export function Frame({
  title,
  muted,
  source,
  children,
}: {
  title: ReactNode;
  muted?: ReactNode;
  source: string;
  children: ReactNode;
}) {
  return (
    <section aria-label="The result" className={`${CONTAINER} py-20 sm:py-24`}>
      <SectionHead eyebrow="The result" title={title} muted={muted} />
      <InView className="mt-12 sm:mt-14">{children}</InView>
      <p className="mt-8 max-w-2xl text-xs leading-relaxed text-muted">{source}</p>
    </section>
  );
}

/** A big figure with a small label under it. */
export function Stat({ value, label, accent = false }: { value: ReactNode; label: string; accent?: boolean }) {
  return (
    <div className="min-w-0">
      <p className={`font-display text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${accent ? "text-accent" : ""}`}>{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );
}
