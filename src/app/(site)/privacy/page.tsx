import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalIdentity, type LegalSection } from "@/components/legal-page";
import { facts } from "@/content/facts";

// Plain-language privacy policy for an EU (Italian) business under the GDPR.
// Keep it in step with what the site actually does: forms in components/reach-estimator.tsx and
// app/api/leads, booking in components/booking-calendar.tsx and app/api/book, analytics in (site)/layout.tsx,
// dashboard cookies in proxy.ts and lib/dashboard. Change UPDATED whenever the text changes.
const UPDATED = "December 17, 2026";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${facts.name} collects, uses and protects personal data on nova-eyes.com, in the client dashboard and when you book a call.`,
  alternates: { canonical: "/privacy" },
};

const mail = <a href={`mailto:${facts.email}`}>{facts.email}</a>;

const sections: LegalSection[] = [
  {
    heading: "Who is responsible for your data",
    body: (
      <>
        <p>
          The data controller is {legalIdentity()}. For anything about your personal data, email {mail}. We reply within 30 days, and
          usually much sooner.
        </p>
      </>
    ),
  },
  {
    heading: "What we collect and why",
    body: (
      <>
        <p>We only collect what we need to answer you and to run campaigns.</p>
        <ul>
          <li>
            <strong>Reach estimates and contact forms.</strong> Your name, email, company, phone number if you give it, the budget or view
            target you enter, the estimate we show you, your question if you send one, and how you found us (the page you landed on, the site that sent you and any
            campaign tags in the link). We use it to send your estimate, answer your question and send one follow-up about your request a few
            days later, which we cancel if you book a call or write to us first. Legal basis: steps you asked for before a contract, and our
            legitimate interest in replying to business enquiries.
          </li>
          <li>
            <strong>Marketing emails.</strong> New case studies and CPM benchmarks, about once a month. In the EU and EEA, the UK,
            Switzerland, Canada, Australia and New Zealand you only get them if you tick the box on the form (legal basis: your consent).
            Elsewhere the form tells you that you will get them (legal basis: our legitimate interest in telling business contacts about
            similar services). We work out the country from your connection when you send the form. Every marketing email has an
            unsubscribe link, and you can also just reply or write to us to stop them.
          </li>
          <li>
            <strong>Booking a call.</strong> Your name, email, the time you pick and your answers to the booking questions. Our calendar sends them to Cal.com, which schedules the call and sends the invite, and we keep a copy to prepare the call. We email you a reminder the day before and an
            hour before, and a link to pick a new time if you miss the call. Legal basis: steps you asked for before a contract.
          </li>
          <li>
            <strong>Client dashboard.</strong> Account details (name, username, email), sign-in sessions and the campaign data we report to
            you. We email your login when an account is created and a reset link when you ask for one. Legal basis: our contract with you or
            your company.
          </li>
          <li>
            <strong>Website statistics.</strong> Page views counted by Vercel Web Analytics, in aggregate, without cookies and without
            following you across other sites. Legal basis: our legitimate interest in knowing which pages are useful.
          </li>
          <li>
            <strong>Security logs.</strong> Our hosting provider keeps technical request data, such as IP addresses, for a short time to keep
            the site secure and working. Legal basis: legitimate interest.
          </li>
        </ul>
        <p>We do not sell personal data, and we do not use it for automated decisions about you.</p>
      </>
    ),
  },
  {
    heading: "Cookies and browser storage",
    body: (
      <>
        <p>
          The public website sets no cookies and stores nothing in your browser for tracking or advertising. How you found us is kept in
          memory only while you browse and is gone when you close or reload the page.
        </p>
        <p>
          The client dashboard uses a few cookies that it needs to work: sign-in session cookies, a flag that tells the site you are
          signed in, and your time zone so greetings and dates show correctly. They are not used for anything else.
        </p>
        <p>
          The booking calendar on the <Link href="/book">book a call</Link> page is our own and sets no cookies. It reads open times from
          Cal.com through our server, so your browser does not load anything from Cal.com.
        </p>
        <p>
          Some case studies play video clips through Wistia, and so does the video on the page you see after booking a call. On case
          studies nothing loads from Wistia until you press play; on the booking page the player loads with the page. The player runs
          with viewer tracking turned off, and Wistia may store a small amount of data in your browser to play the video, under its own
          privacy policy.
        </p>
      </>
    ),
  },
  {
    heading: "Who we share data with",
    body: (
      <>
        <p>We use a small number of providers who process data for us, under contract and only for the purposes above:</p>
        <ul>
          <li>Vercel, which hosts the website (servers in Frankfurt)</li>
          <li>Supabase, our database (servers in Frankfurt)</li>
          <li>Resend, which sends our emails</li>
          <li>Cal.com, which runs call booking</li>
          <li>Wistia, which plays the video clips in some case studies and the video after booking a call</li>
          <li>Google Workspace, our email</li>
          <li>Cloudflare, which stores campaign videos shown in the dashboard</li>
        </ul>
        <p>
          Some of these companies are based in the United States. Where data leaves the European Economic Area, it is protected by the
          EU-US Data Privacy Framework or the European Commission&apos;s standard contractual clauses.
        </p>
      </>
    ),
  },
  {
    heading: "How long we keep it",
    body: (
      <ul>
        <li>Enquiries and estimates: up to 24 months after our last contact, unless you become a client.</li>
        <li>Client accounts and campaign data: for as long as we work together, then as long as Italian law requires for our records.</li>
        <li>Invoices and accounting records: 10 years, as Italian tax law requires.</li>
        <li>Marketing emails: until you unsubscribe.</li>
      </ul>
    ),
  },
  {
    heading: "Your rights",
    body: (
      <>
        <p>
          You can ask to see the data we hold about you, correct it, delete it, limit how we use it, get a copy to take elsewhere, or object
          to how we use it. Where we rely on your consent, you can withdraw it at any time. Email {mail} and we will act on it.
        </p>
        <p>
          You can also complain to the Italian data protection authority, the{" "}
          <a href="https://www.garanteprivacy.it" rel="noopener">
            Garante per la protezione dei dati personali
          </a>
          , or to the authority in the country where you live.
        </p>
      </>
    ),
  },
  {
    heading: "Changes to this policy",
    body: <p>When we change this policy, we update the date at the top of this page. If a change matters for clients, we tell them by email.</p>,
  },
];

export default function Privacy() {
  return (
    <LegalPage
      path="/privacy"
      title="Privacy policy"
      lead={`How ${facts.name} handles personal data on this website, in the client dashboard and when you book a call. In short: we collect what we need to answer you and run campaigns, we never sell it, and the public site does not track you with cookies.`}
      updated={UPDATED}
      sections={sections}
    />
  );
}
