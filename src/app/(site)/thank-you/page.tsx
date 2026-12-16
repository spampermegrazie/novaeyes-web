import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookedTime } from "@/components/booked-time";

// The booking calendar sends people here after a booking (same path as the live site).
export const metadata: Metadata = {
  title: "Thank You",
  description: "Thanks for booking a call with NovaEyes. We will be in touch shortly.",
  alternates: { canonical: "/thank-you" },
  robots: { index: false, follow: true },
};

export default function ThankYou() {
  return (
    <section className="mx-auto max-w-3xl px-4 pt-32 pb-32 text-center sm:px-6">
      <h1 className="text-5xl font-bold tracking-tight">You are booked.</h1>
      <Suspense fallback={null}>
        <BookedTime />
      </Suspense>
      <p className="mt-6 text-lg text-muted">
        A calendar invite with the meeting link is on its way from Cal.com. Bring the content you want to push, and we will come with a view estimate and a
        campaign outline.
      </p>
      <Link href="/case-studies" className="font-display font-semibold mt-10 inline-block rounded-xl border border-line px-6 py-3 text-sm hover:border-muted/50">
        See what we have delivered
      </Link>
    </section>
  );
}
