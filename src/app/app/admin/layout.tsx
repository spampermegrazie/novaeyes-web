import Link from "next/link";
import { Logo } from "@/components/brand";
import { SideNav, TopNav, type NavItem } from "@/components/dashboard/nav";
import { AdminsIcon, ClientsIcon, FinanceIcon, FormIcon, OutIcon, SiteIcon } from "@/components/dashboard/icons";
import { requireAdmin } from "@/lib/dashboard/session";
import { logout } from "../login/actions";

// Every admin page sits behind the login, so this segment renders per request.
export const instant = false;

const NAV: NavItem[] = [{ href: "/app/admin", label: "Clients", icon: <ClientsIcon />, prefixes: ["/app/admin/client"] }];

// Company-wide areas only the master admin sees (the api refuses them to everyone else too).
const MASTER_NAV: NavItem[] = [
  { href: "/app/admin/finance", label: "Finance", icon: <FinanceIcon /> },
  { href: "/app/admin/admins", label: "Admins", icon: <AdminsIcon /> },
  { href: "/app/admin/onboarding", label: "Onboarding form", icon: <FormIcon /> },
];

export default async function AdminLayout({ children }: LayoutProps<"/app/admin">) {
  const { admin } = await requireAdmin();
  const master = admin.role === "super_admin";
  const nav = master ? [...NAV, ...MASTER_NAV] : NAV;

  return (
    <div className="flex min-h-screen flex-1">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-bg-raised/40 px-4 py-6 lg:flex">
        <Link href="/app/admin" aria-label="Dashboard home" className="px-3 text-fg">
          <Logo />
        </Link>
        <p className="mt-10 px-3 font-label text-[9px] tracking-[0.14em] text-muted uppercase">{master ? "Master admin" : "Admin"}</p>
        <nav aria-label="Dashboard" className="mt-3">
          <SideNav items={nav} />
        </nav>

        <div className="mt-auto space-y-1 border-t border-line pt-4">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2 font-display text-sm font-semibold text-muted transition-colors hover:text-fg">
            <span className="h-4 w-4">
              <SiteIcon />
            </span>
            Website
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2 font-display text-sm font-semibold text-muted transition-colors hover:text-fg">
              <span className="h-4 w-4">
                <OutIcon />
              </span>
              Sign out
            </button>
          </form>
          <div className="px-3 pt-3">
            <p className="truncate text-sm font-semibold">{admin.name}</p>
            <p className="truncate text-xs text-muted">{admin.email}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* phone and tablet top bar */}
        <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/80 backdrop-blur-xl lg:hidden">
          <div className="flex h-14 items-center justify-between px-6">
            <Link href="/app/admin" aria-label="Dashboard home" className="text-fg">
              <Logo />
            </Link>
            <form action={logout}>
              <button className="font-display text-xs font-semibold text-muted hover:text-fg">Sign out</button>
            </form>
          </div>
          <nav aria-label="Dashboard">
            <TopNav items={nav} />
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-10 pb-24 sm:px-10 lg:px-12 lg:pt-14">{children}</main>
      </div>
    </div>
  );
}
