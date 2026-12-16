import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { inter, label, manrope } from "@/lib/fonts";
import { facts } from "@/content/facts";

export const metadata: Metadata = {
  metadataBase: new URL(facts.url),
  title: {
    default: "NovaEyes: Performance-Based Clipping Agency",
    template: "%s | NovaEyes",
  },
  description: facts.oneLiner,
  // No og:url here: a layout-level url would point every page's og:url at the homepage.
  openGraph: {
    type: "website",
    siteName: facts.name,
  },
  twitter: { card: "summary_large_image" },
  // No canonical here either: every page sets its own, and a layout-level one would also land on the 404 page.
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} ${label.variable} ${GeistMono.variable} h-full antialiased`}>
      {/* Header, footer and site-wide tags live in (site)/layout.tsx; the dashboard at /app has its own shell. */}
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
