import Link from "next/link";
import { locations } from "@/content/locations";
import { verticalLinks } from "@/content/facts";

// Rows of plain links (markets, services) so every location and service page is linked from the pages
// that carry the most weight. Plain text, no chips: they should read as a quiet index, not a feature.

type Item = { href: string; label: string };

function LinkRow({ label, items, className = "" }: { label: string; items: Item[]; className?: string }) {
  return (
    <div className={`flex flex-wrap items-baseline gap-x-5 gap-y-2 ${className}`}>
      <span className="w-full font-label text-[10px] tracking-[0.14em] text-muted uppercase sm:mr-2 sm:w-auto">{label}</span>
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="font-display text-sm font-semibold text-fg/75 transition-colors hover:text-accent">
          {i.label}
        </Link>
      ))}
      <Link href="/solutions" className="font-display text-sm font-semibold text-accent transition-colors hover:text-fg">
        All solutions →
      </Link>
    </div>
  );
}

const MARKETS: Item[] = locations.map((l) => ({ href: `/clipping-agency/${l.slug}`, label: l.name === "United Arab Emirates" ? "UAE" : l.name }));

export function MarketsRow({ className = "pb-24", label = "Campaigns for audiences in" }: { className?: string; label?: string }) {
  return (
    <nav aria-label="Campaign markets" className={`mx-auto max-w-6xl px-6 sm:px-10 lg:px-12 ${className}`}>
      <LinkRow label={label} items={MARKETS} />
    </nav>
  );
}

/** Bottom of service and location pages: the other services and the markets, as two quiet rows. */
export function MoreLinks({ exclude, servicesLabel = "Other kinds of content", className = "pb-8" }: { exclude?: string; servicesLabel?: string; className?: string }) {
  const services = verticalLinks.filter((v) => v.href !== exclude).map((v) => ({ href: v.href, label: v.label }));
  return (
    <nav aria-label="More solutions" className={`mx-auto max-w-6xl px-6 sm:px-10 lg:px-12 ${className}`}>
      <div className="space-y-5 border-t border-line pt-8">
        <LinkRow label={servicesLabel} items={services} />
        <LinkRow label="Campaigns for audiences in" items={MARKETS} />
      </div>
    </nav>
  );
}
