import type { Metadata } from "next";

// The NovaEyes dashboard (admin now, client portal next). Private: never indexed.
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | NovaEyes Dashboard" },
  robots: { index: false, follow: false },
};

export default function DashboardRoot({ children }: LayoutProps<"/app">) {
  return <div className="relative flex min-h-screen flex-1 flex-col bg-bg">{children}</div>;
}
