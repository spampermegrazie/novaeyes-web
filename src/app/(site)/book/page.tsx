import type { Metadata } from "next";
import { BookingCalendar } from "@/components/booking-calendar";
import { InquiryIntro } from "@/components/footer-inquiry";
import { InquiryForm } from "@/components/inquiry-form";
import { getCalEvent } from "@/lib/cal";
import { CONTAINER, PageHeader, Rule } from "@/components/page-kit";

export const metadata: Metadata = {
  title: "Book a 30-Minute Reach Audit",
  description: "Book a 30-minute call with NovaEyes. We look at your content and tell you what a clipping campaign could deliver.",
  alternates: { canonical: "/book" },
};

const WHAT = [
  { t: "30 minutes", b: "We look at your content, your goals and your budget." },
  { t: "A clear answer", b: "What a campaign could deliver, at what cost per 1,000 views, for which audience." },
  { t: "Live in 24 hours", b: "If you go ahead, the campaign launches within 24 hours of the onboarding call." },
];

export default async function Book() {
  const event = await getCalEvent();
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Home", href: "/" }, { name: "Book a call" }]}
        title="Book a 30-minute reach audit."
        lead={<p>Bring the content you want to push. You leave with a view estimate, a CPM range and a campaign outline.</p>}
        after={
          <ul className="mt-12 grid max-w-4xl grid-cols-1 gap-10 sm:grid-cols-3">
            {WHAT.map((x, i) => (
              <li key={x.t} className="min-w-0">
                <Rule on={i === 0} />
                <p className="mt-5 font-display font-semibold">{x.t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{x.b}</p>
              </li>
            ))}
          </ul>
        }
      />
      <section className={`${CONTAINER} pb-24`}>
        <BookingCalendar event={event} />
      </section>
      <section className={`${CONTAINER} pb-24`}>
        <div className="grid gap-10 border-t border-line pt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20 lg:pt-20">
          <InquiryIntro id="book-inquiry" />
          <InquiryForm id="book-q" />
        </div>
      </section>
    </>
  );
}
