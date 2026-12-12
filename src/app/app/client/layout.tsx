import Link from "next/link";
import { Logo } from "@/components/brand";
import { AccountMenu } from "@/components/dashboard/account-menu";
import { AnalyticsIcon, CampaignIcon, ClientsIcon, ClipsIcon, DocumentIcon, FormIcon, HomeIcon, KeyIcon, ReportIcon, ShareIcon } from "@/components/dashboard/icons";
import { SideNav, TopNav, type NavItem } from "@/components/dashboard/nav";
import { PendingVeil } from "@/components/dashboard/soft-nav";
import { CheckIn } from "@/components/portal/checkin";
import { GlowPointer } from "@/components/ui/glow-pointer";
import { listOnboarding } from "@/lib/dashboard/client-data";
import { displayName, requireClient } from "@/lib/portal/session";
import { clientLogout } from "../login/actions";

// The client portal: the same calm shell as the admin side, with the client's own pages. Every page
// sits behind the client sign-in, so it renders per request.
export const instant = false;

const NAV: NavItem[] = [
  { href: "/app/client", label: "Home", icon: <HomeIcon /> },
  { href: "/app/client/campaigns", label: "Campaigns", icon: <CampaignIcon />, prefixes: ["/app/client/campaigns/"] },
  { href: "/app/client/clips", label: "Clips", icon: <ClipsIcon /> },
  { href: "/app/client/analytics", label: "Analytics", icon: <AnalyticsIcon /> },
];
const MORE: NavItem[] = [
  { href: "/app/client/documents", label: "Documents", icon: <DocumentIcon /> },
  { href: "/app/client/reports", label: "Reports", icon: <ReportIcon /> },
  { href: "/app/client/team", label: "Team", icon: <ClientsIcon /> },
  { href: "/app/client/share", label: "Share", icon: <ShareIcon /> },
];
const ONBOARDING: NavItem = { href: "/app/client/onboarding", label: "Onboarding", icon: <FormIcon /> };
const ACCOUNT = { href: "/app/client/account", label: "Account", icon: <KeyIcon /> };

export default async function ClientPortalLayout({ children }: LayoutProps<"/app/client">) {
  const [{ session }, forms] = await Promise.all([requireClient(), listOnboarding("").catch(() => [])]);
  const pendingForms = forms.filter((f) => f.status === "pending" && !f.submitted_at).length;
  const main = pendingForms > 0 ? [...NAV, ONBOARDING] : NAV;
  const all = [...main, ...MORE];
  const name = displayName(session);
  const menu = { name, email: session.user?.email || session.user?.username || session.username || "", role: session.name, links: [...all, ACCOUNT].map(({ href, label, icon }) => ({ href, label, icon })), signOut: clientLogout };

  return (
    <div className="flex min-h-screen flex-1">
      <GlowPointer />
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col px-4 py-7 lg:flex">
        <Link href="/app/client" aria-label="Home" className="px-3 text-fg">
          <Logo />
        </Link>
        <nav aria-label="Portal" className="mt-10 space-y-6">
          <SideNav items={main} />
          <div>
            <p className="px-3 pb-1.5 font-display text-[12px] font-semibold text-muted/70">{session.name}</p>
            <SideNav items={MORE} />
          </div>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* phone and tablet top bar */}
        <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
            <Link href="/app/client" aria-label="Home" className="shrink-0 text-fg">
              <Logo />
            </Link>
            <AccountMenu id="account-menu-top" media="(max-width: 63.99rem)" compact className="w-[10rem]" {...menu} />
          </div>
          <nav aria-label="Portal">
            <TopNav items={all} />
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[72rem] flex-1 px-5 pt-8 pb-24 sm:px-8 lg:px-12 lg:pt-7">
          <div className="mb-10 hidden justify-end lg:flex">
            <AccountMenu media="(min-width: 64rem)" {...menu} />
          </div>
          {!session.is_active ? (
            <div className="rounded-[1.75rem] bg-white/[0.035] px-6 py-14 text-center ring-1 ring-white/[0.05] ring-inset">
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
                  <span className="font-display text-[13px] font-semibold text-[#7cb3ff]">Set it now</span>
                </Link>
              )}
              <PendingVeil>{children}</PendingVeil>
            </>
          )}
        </main>
      </div>
      {session.is_active && <CheckIn />}
    </div>
  );
}
