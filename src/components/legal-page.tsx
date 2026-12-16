import type { ReactNode } from "react";
import { CONTAINER, PageHeader } from "@/components/page-kit";
import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { facts } from "@/content/facts";

export type LegalSection = { heading: string; body: ReactNode };

/** Who runs the site, in one line: operator, address and VAT number when they are filled in. */
export function legalIdentity() {
  const { operator, address, vatNumber } = facts.legal;
  return [`${facts.name}, run by ${operator}`, address || facts.location, vatNumber ? `VAT ${vatNumber}` : null]
    .filter(Boolean)
    .join(", ");
}

/** A plain legal page: header, last-updated line, then sections of prose. */
export function LegalPage({
  path,
  title,
  lead,
  updated,
  sections,
}: {
  path: string;
  title: string;
  lead: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: title, path }])} />
      <PageHeader crumbs={[{ name: "Home", href: "/" }, { name: title }]} title={`${title}.`} lead={<p>{lead}</p>} />
      <div className={`${CONTAINER} pb-24`}>
        <p className="text-sm text-muted">Last updated {updated}</p>
        <div className="mt-6 max-w-3xl">
          {sections.map((s) => (
            <section key={s.heading} className="border-t border-line py-10">
              <h2 className="text-2xl tracking-tight">{s.heading}</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-fg/80 [&_a]:text-fg [&_a]:underline [&_a]:decoration-line [&_a]:underline-offset-4 [&_a:hover]:text-accent [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
