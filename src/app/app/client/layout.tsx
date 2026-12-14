import Link from "next/link";
import { Logo } from "@/components/brand";
import { AccountMenu } from "@/components/dashboard/account-menu";
import { AnalyticsIcon, CampaignIcon, ClientsIcon, ClipsIcon, DocumentIcon, FormIcon, HomeIcon, KeyIcon, ReportIcon, ShareIcon } from "@/components/dashboard/icons";
import { PillNav } from "@/components/dashboard/nav";
import { PendingVeil } from "@/components/dashboard/soft-nav";
import { CheckIn } from "@/components/portal/checkin";
import { GlowPointer } from "@/components/ui/glow-pointer";
import { listOnboarding } from "@/lib/dashboard/client-data";
import { displayName, requireClient } from "@/lib/portal/session";
import { clientLogout } from "../login/actions";

// The client portal: a slim bar with the NovaEyes mark, the client's name and their account, then the
// sections as a row of pills, like a client's workspace on the admin side. No sidebar. Every page sits
// behind the client sign-in, so it renders per request.
export const instant = false;

type Section = { href: string; label: string; icon: React.ReactNode; exact?: boolean };

const SECTIONS: Section[] = [
  { href: "/app/client", label: "Home", icon: <HomeIcon />, exact: true },
  { href: "/app/client/campaigns", label: "Campaigns", icon: <CampaignIcon /> },
  { href: "/app/client/clips", label: "Clips", icon: <ClipsIcon /> },
  { href: "/app/client/analytics", label: "Analytics", icon: <AnalyticsIcon /> },
  { href: "/app/client/documents", label: "Documents", icon: <DocumentIcon /> },
  { href: "/app/client/reports", label: "Reports", icon: <ReportIcon /> },
  { href: "/app/client/team", label: "Team", icon: <ClientsIcon /> },
  { href: "/app/client/share", label: "Share", icon: <ShareIcon /> },
];
const ONBOARDING: Section = { href: "/app/client/onboarding", label: "Onboarding", icon: <FormIcon /> };
const ACCOUNT = { href: "/app/client/account", label: "Account", icon: <KeyIcon /> };

export default async function ClientPortalLayout({ children }: LayoutProps<"/app/client">) {
  const [{ session }, forms] = await Promise.all([requireClient(), listOnboarding("").catch(() => [])]);
  const pendingForms = forms.filter((f) => f.status === "pending" && !f.submitted_at).length;
  const sections = pendingForms > 0 ? [...SECTIONS.slice(0, 4), ONBOARDING, ...SECTIONS.slice(4)] : SECTIONS;
  const name = displayName(session);
  const menu = {
    name,
    email: session.user?.email || session.user?.username || session.username || "",
    role: session.name,
    links: [...sections, ACCOUNT].map(({ href, label, icon }) => ({ href, label, icon })),
    signOut: clientLogout,
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <GlowPointer />
      <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[72rem] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[4.5rem] lg:px-12">
          <Link href="/app/client" aria-label={`${session.name}, home`} className="flex min-w-0 items-center gap-3 text-fg">
            <Logo />
            <span aria-hidden className="hidden h-5 w-px bg-white/15 sm:block" />
            <span className="hidden truncate font-display text-[14px] font-semibold text-muted sm:block">{session.name}</span>
          </Link>
          <AccountMenu id="account-menu-top" media="(max-width: 63.99rem)" compact className="w-[10rem] lg:hidden" {...menu} />
          <AccountMenu media="(min-width: 64rem)" className="hidden w-[15rem] lg:block" {...menu} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[72rem] flex-1 px-5 pt-4 pb-24 sm:px-8 lg:px-12 lg:pt-6">
        {session.is_active && (
          <div className="mb-10">
            <PillNav label="Portal" items={sections.map(({ href, label, exact }) => ({ href, label, exact }))} />
          </div>
        )}
        {!session.is_active ? (
          <div className="mt-6 rounded-[1.75rem] bg-white/[0.035] px-6 py-14 text-center ring-1 ring-white/[0.05] ring-inset">
            <h1 className="text-[1.75rem] tracking-[-0.02em]">Your account is paused</h1>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">Your account manager can switch it back on. Nothing has been deleted.</p>
          </div>
        ) : (
          <>
            {session.user?.must_change_password && (
              <Link
                href="/app/client/account?first=1"
                className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] bg-accent/10 px-6 py-4 ring-1 ring-accent/25 ring-inset transition-colors hover:bg-accent/15"
              >
                <span className="text-[15px]">You are using a temporary password. Pick your own.</span>
                <span className="font-display text-[13px] font-semibold text-accent">Set it now</span>
              </Link>
            )}
            <PendingVeil>{children}</PendingVeil>
          </>
        )}
      </main>
      {session.is_active && <CheckIn />}
    </div>
  );
}
