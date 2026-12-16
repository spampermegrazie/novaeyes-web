import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalIdentity, type LegalSection } from "@/components/legal-page";
import { facts } from "@/content/facts";

// Website terms. Campaign terms (budget, fee, deliverables) live in each client's written
// agreement; this page only covers using the site, the estimator and the dashboard.
// Change UPDATED whenever the text changes.
const UPDATED = "December 16, 2026";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The terms for using nova-eyes.com, the ${facts.name} reach estimator and the client dashboard.`,
  alternates: { canonical: "/terms" },
};

const mail = <a href={`mailto:${facts.email}`}>{facts.email}</a>;

const sections: LegalSection[] = [
  {
    heading: "Who we are",
    body: (
      <p>
        This website is run by {legalIdentity()}. You can reach us at {mail}.
      </p>
    ),
  },
  {
    heading: "Campaigns are agreed in writing",
    body: (
      <>
        <p>
          The website explains how {facts.name} works, but it is not an offer. Every campaign runs on a written agreement that sets the
          budget, the management fee, the audience, the timeline and what gets reported. If anything on this site differs from your
          agreement, the agreement wins.
        </p>
        <p>{facts.noRefunds}</p>
      </>
    ),
  },
  {
    heading: "Estimates and past results",
    body: (
      <>
        <p>
          The <Link href="/reach-estimator">reach estimator</Link> gives a range based on past campaigns. It is an estimate, not a promise
          of views, clicks, sales or any other result.
        </p>
        <p>
          The <Link href="/case-studies">case studies</Link> show real results from real campaigns. Past results do not guarantee what a new
          campaign will do, because views depend on the content, the audience, the platforms and the timing.
        </p>
      </>
    ),
  },
  {
    heading: "The client dashboard",
    body: (
      <p>
        Dashboard accounts are for our clients and the people they invite. Keep your sign-in details to yourself and tell us straight away
        if you think someone else has them. Share links you create show the data you choose to anyone who has the link, until you turn
        them off or they expire. We may suspend an account that is misused.
      </p>
    ),
  },
  {
    heading: "Content and trademarks",
    body: (
      <p>
        The text, design and code of this site belong to {facts.name}. Client names, logos and footage shown in case studies belong to
        their owners and appear with their permission. Please do not copy the site or its content without asking us first.
      </p>
    ),
  },
  {
    heading: "Liability",
    body: (
      <p>
        We work hard to keep this site accurate and available, but we cannot promise it will always be error-free or online. To the extent
        the law allows, {facts.name} is not liable for losses that come from using this website or relying on its content. Nothing here
        limits liability that the law does not allow us to limit.
      </p>
    ),
  },
  {
    heading: "Law and disputes",
    body: (
      <p>
        These terms are governed by Italian law. Business disputes go to the courts of Ferrara, Italy. If you are a consumer, you keep the
        protections the law of your own country gives you.
      </p>
    ),
  },
  {
    heading: "Changes",
    body: (
      <p>
        We may update these terms. The date at the top shows when they last changed. How we handle personal data is explained in the{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      path="/terms"
      title="Terms of use"
      lead={`The rules for using this website, the reach estimator and the client dashboard. Campaigns themselves always run on a written agreement.`}
      updated={UPDATED}
      sections={sections}
    />
  );
}
