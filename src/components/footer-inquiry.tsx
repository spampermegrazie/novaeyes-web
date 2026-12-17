"use client";

import { usePathname } from "next/navigation";
import { facts } from "@/content/facts";
import { InquiryForm } from "./inquiry-form";

// The inquiry form at the top of the footer, on every page except the ones that already have a
// way in: /book has the calendar with this form under it, and /thank-you comes after a booking.
const SKIP = ["/book", "/thank-you"];

export function FooterInquiry() {
  const path = usePathname();
  if (SKIP.includes(path)) return null;
  return (
    <section aria-labelledby="footer-inquiry" className="border-t border-white/[0.06] bg-[#0d0d12]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-20 pb-10 sm:px-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20 lg:px-12 lg:pt-24 lg:pb-4">
        <InquiryIntro id="footer-inquiry" />
        <InquiryForm id="footer-q" />
      </div>
    </section>
  );
}

export function InquiryIntro({ id }: { id: string }) {
  return (
    <div>
      <h2 id={id} className="text-3xl tracking-tight text-balance sm:text-4xl">
        Not ready for a call? <span className="text-muted">Ask us anything.</span>
      </h2>
      <p className="mt-5 max-w-sm leading-relaxed text-muted">
        Send a question and a person writes back within 24 hours. Or email{" "}
        <a href={`mailto:${facts.email}`} className="whitespace-nowrap text-fg/85 underline decoration-white/20 underline-offset-4 hover:text-fg">
          {facts.email}
        </a>
        .
      </p>
    </div>
  );
}
