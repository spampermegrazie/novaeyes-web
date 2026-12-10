import type { Metadata } from "next";
import { connection } from "next/server";
import { AnalyticsView } from "@/components/dashboard/analytics-view";

export const metadata: Metadata = { title: "Analytics" };
export const instant = false;

export default async function AnalyticsPage({ params, searchParams }: PageProps<"/app/admin/client/[id]/analytics">) {
  await connection();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  return <AnalyticsView clientId={id} sp={sp} base={`/app/admin/client/${id}/analytics`} />;
}
