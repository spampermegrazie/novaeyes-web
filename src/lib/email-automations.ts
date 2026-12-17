import {
  clientWelcome,
  estimateEmail,
  estimateFollowup,
  inquiryReply,
  noShowEmail,
  passwordResetEmail,
  reminderDayBefore,
  reminderHourBefore,
  siteUrl,
  tempPasswordEmail,
  type Mail,
} from "./email-templates";

// The list the admin Emails page shows: every email the site sends on its own, who gets it and when.
// sample() fills the real wording with example data, for the preview and the send-test button.

export type Automation = {
  id: string;
  group: "Leads" | "Calls" | "Client dashboard";
  name: string;
  to: string;
  when: string;
  /** What has to be set up for it to send. */
  needs: "email" | "email+cal";
  /** email_log key prefix, when each send is logged. */
  logKey?: string;
  sample: () => Mail;
};

const alertSample = (subject: string, body: string[]): Mail => ({ subject, text: [...body, "", `All leads: ${siteUrl()}/app/admin/leads`].join("\n") });

export const AUTOMATIONS: Automation[] = [
  {
    id: "estimate",
    group: "Leads",
    name: "Reach estimate",
    to: "The lead",
    when: "The moment they unlock an estimate on the reach estimator.",
    needs: "email",
    sample: () =>
      estimateEmail({
        company: "Example FC",
        lines: ["29.4M to 88.2M estimated views for $15,000", "Niche: Sports", "CPM range: $0.17 to $0.51", "Engagement rate: 2.1%"],
      }),
  },
  {
    id: "estimate-alert",
    group: "Leads",
    name: "New lead alert",
    to: "You",
    when: "With every estimate. Reply goes straight to the lead.",
    needs: "email",
    sample: () => alertSample("New lead: Example FC", ["Example FC (marco@example-fc.it) just unlocked an estimate.", "", "29.4M to 88.2M estimated views for $15,000"]),
  },
  {
    id: "followup",
    group: "Leads",
    name: "Estimate follow-up",
    to: "The lead",
    when: "3 days after the estimate. Cancelled if they book, send a question, or you move their stage first.",
    needs: "email",
    sample: () => estimateFollowup({ company: "Example FC", headline: "29.4M to 88.2M estimated views for $15,000" }),
  },
  {
    id: "inquiry",
    group: "Leads",
    name: "Question auto-reply",
    to: "The lead",
    when: "The moment they send a question from the footer or the book page.",
    needs: "email",
    sample: () => inquiryReply("We run a weekly podcast, 90 minutes an episode. Do you work with podcasts that size?"),
  },
  {
    id: "inquiry-alert",
    group: "Leads",
    name: "New question alert",
    to: "You",
    when: "With every question. Reply goes straight to the person who asked.",
    needs: "email",
    sample: () => alertSample("New inquiry: youtube.com/@podcastco", ["lena@podcastco.example asked a question on the website. Reply to this email to answer them.", "", "We run a weekly podcast, 90 minutes an episode. Do you work with podcasts that size?"]),
  },
  {
    id: "no-show",
    group: "Leads",
    name: "No-show rebook",
    to: "The lead",
    when: "When you set a lead to No-show. Once per lead.",
    needs: "email",
    logKey: "noshow",
    sample: () => noShowEmail({ name: "Marco Rossi" }),
  },
  {
    id: "remind-day",
    group: "Calls",
    name: "Day-before reminder",
    to: "Whoever booked",
    when: "24 hours before the call, if it was booked at least 30 hours ahead. Follows Cal: cancelled or moved calls are handled.",
    needs: "email+cal",
    logKey: "remind-day",
    sample: () =>
      reminderDayBefore({ name: "Marco Rossi", when: "tomorrow, Friday, Dec 18 at 2:30 PM GMT+1", meetUrl: "https://meet.google.com/abc-defg-hij", rescheduleUrl: "https://cal.com/reschedule/example" }),
  },
  {
    id: "remind-hour",
    group: "Calls",
    name: "One-hour reminder",
    to: "Whoever booked",
    when: "About an hour before the call (checked every 10 minutes).",
    needs: "email+cal",
    logKey: "remind-hour",
    sample: () => reminderHourBefore({ name: "Marco Rossi", time: "2:30 PM GMT+1", meetUrl: "https://meet.google.com/abc-defg-hij" }),
  },
  {
    id: "welcome",
    group: "Client dashboard",
    name: "Dashboard login",
    to: "The client",
    when: "When you or a client creates a dashboard login.",
    needs: "email",
    sample: () => clientWelcome({ name: "Patrick", clientName: "Oktagon MMA", login: "patrick@example.com", tempPassword: "EXAMPLE-ONLY" }),
  },
  {
    id: "temp-password",
    group: "Client dashboard",
    name: "Password reset by you",
    to: "The client",
    when: "When you press Reset password on a client login.",
    needs: "email",
    sample: () => tempPasswordEmail({ name: "Patrick", login: "patrick@example.com", tempPassword: "EXAMPLE-ONLY" }),
  },
  {
    id: "forgot",
    group: "Client dashboard",
    name: "Forgot password link",
    to: "The client",
    when: "When a client asks for it on the sign-in page. The link works once, for one hour.",
    needs: "email",
    sample: () => passwordResetEmail({ name: "Patrick", link: `${siteUrl()}/app/reset?token=example` }),
  },
];
