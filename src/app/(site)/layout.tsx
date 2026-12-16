import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AttributionCapture } from "@/components/attribution-capture";
import { JsonLd, organizationJsonLd } from "@/components/json-ld";
import { Analytics } from "@vercel/analytics/next";

// The public website: every marketing page shares this header and footer.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <AttributionCapture />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      {/* Vercel Web Analytics: page views without cookies, so no consent banner is needed for it. */}
      <Analytics />
    </>
  );
}
