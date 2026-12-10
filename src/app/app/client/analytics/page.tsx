import type { Metadata } from "next";
import { connection } from "next/server";
import { AnalyticsView } from "@/components/dashboard/analytics-view";
import { PageTitle } from "@/components/dashboard/ui";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Analytics" };
export const instant = false;

export default async function PortalAnalytics({ searchParams }: PageProps<"/app/client/analytics">) {
  await connection();
  const [{ session }, sp] = await Promise.all([requireClient(), searchParams]);
  return (
    <div className="space-y-8">
      <PageTitle title="Analytics" muted="Views, engagement and review status, by campaign, platform and date." />
      <AnalyticsView clientId={session.id} sp={sp} base="/app/client/analytics" />
    </div>
  );
}
