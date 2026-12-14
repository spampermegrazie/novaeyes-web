import { PillNav } from "./nav";

const TABS = [
  { slug: "", label: "Overview" },
  { slug: "campaigns", label: "Campaigns" },
  { slug: "submissions", label: "Submissions" },
  { slug: "analytics", label: "Analytics" },
  { slug: "creators", label: "Creators" },
  { slug: "documents", label: "Documents" },
  { slug: "reports", label: "Reports" },
  { slug: "team", label: "Team" },
  { slug: "feedback", label: "Feedback" },
  { slug: "settings", label: "Settings" },
];

/** The sections of one client's workspace. */
export function ClientTabs({ clientId }: { clientId: string }) {
  const base = `/app/admin/client/${clientId}`;
  return <PillNav label="Client sections" items={TABS.map((t) => (t.slug ? { href: `${base}/${t.slug}`, label: t.label } : { href: base, label: t.label, exact: true }))} />;
}
