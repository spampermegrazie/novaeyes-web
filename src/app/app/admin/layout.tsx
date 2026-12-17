import Link from "next/link";
import { Logo } from "@/components/brand";
import { AccountMenu } from "@/components/dashboard/account-menu";
import { PendingVeil } from "@/components/dashboard/soft-nav";
import { GlowPointer } from "@/components/ui/glow-pointer";
import { SideNav, TopNav, type NavItem } from "@/components/dashboard/nav";
import { AdminsIcon, BlogIcon, ClientsIcon, FinanceIcon, FormIcon, CreatorsIcon, LeadsIcon, CalendarIcon, MailIcon } from "@/components/dashboard/icons";
import { requireAdmin } from "@/lib/dashboard/session";
import { logout } from "../login/actions";

// Every admin page sits behind the login, so this segment renders per request.
export const instant = false;

const NAV: NavItem[] = [
  { href: "/app/admin", label: "Clients", icon: <ClientsIcon />, prefixes: ["/app/admin/client"] },
  { href: "/app/admin/creators", label: "Creators", icon: <CreatorsIcon />, prefixes: ["/app/admin/creators/"] },
];

// Company-wide areas only the master admin sees (the api refuses them to everyone else too).
const MASTER_NAV: NavItem[] = [
  { href: "/app/admin/leads", label: "Leads", icon: <LeadsIcon />, prefixes: ["/app/admin/leads/"] },
  { href: "/app/admin/booking", label: "Booking", icon: <CalendarIcon /> },
  { href: "/app/admin/emails", label: "Emails", icon: <MailIcon /> },
  { href: "/app/admin/blog", label: "Blog", icon: <BlogIcon />, prefixes: ["/app/admin/blog/"] },
  { href: "/app/admin/finance", label: "Finance", icon: <FinanceIcon /> },
  { href: "/app/admin/admins", label: "Admins", icon: <AdminsIcon /> },
  { href: "/app/admin/onboarding", label: "Onboarding form", icon: <FormIcon /> },
];

export default async function AdminLayout({ children }: LayoutProps<"/app/admin">) {
  const { admin } = await requireAdmin();
  const master = admin.role === "super_admin";
  const nav = master ? [...NAV, ...MASTER_NAV] : NAV;
  const links = nav.map(({ href, label, icon }) => ({ href, label, icon }));

  return (
    <div className="flex min-h-screen flex-1">
      {/* lights the edge of every tile where the pointer is */}
      <GlowPointer />
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col px-4 py-7 lg:flex">
        <Link href="/app/admin" aria-label="Dashboard home" className="px-3 text-fg">
          <Logo />
        </Link>
        <nav aria-label="Dashboard" className="mt-10 space-y-6">
          <SideNav items={NAV} />
          {master && (
            <div>
              <p className="px-3 pb-1.5 font-display text-[12px] font-semibold text-muted/70">Company</p>
              <SideNav items={MASTER_NAV} />
            </div>
          )}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* phone and tablet top bar */}
        <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
            <Link href="/app/admin" aria-label="Dashboard home" className="shrink-0 text-fg">
              <Logo />
            </Link>
            <AccountMenu id="account-menu-top" media="(max-width: 63.99rem)" compact className="w-[10rem]" name={admin.name} email={admin.email} role={master ? "Master admin" : "Admin"} links={links} signOut={logout} />
          </div>
          <nav aria-label="Dashboard">
            <TopNav items={nav} />
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[72rem] flex-1 px-5 pt-8 pb-24 sm:px-8 lg:px-12 lg:pt-7">
          <div className="mb-10 hidden justify-end lg:flex">
            <AccountMenu media="(min-width: 64rem)" name={admin.name} email={admin.email} role={master ? "Master admin" : "Admin"} links={links} signOut={logout} />
          </div>
          <PendingVeil>{children}</PendingVeil>
        </main>
      </div>
    </div>
  );
}
