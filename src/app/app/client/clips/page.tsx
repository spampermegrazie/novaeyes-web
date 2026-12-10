import type { Metadata } from "next";
import { connection } from "next/server";
import { ClipsView } from "@/components/dashboard/clips-view";
import { PageTitle } from "@/components/dashboard/ui";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Clips" };
export const instant = false;

export default async function PortalClips({ searchParams }: PageProps<"/app/client/clips">) {
  await connection();
  const [{ session }, sp] = await Promise.all([requireClient(), searchParams]);
  return (
    <div className="space-y-8">
      <PageTitle title="Clips" muted="Every clip posted for you, with its views and review status." />
      <ClipsView clientId={session.id} sp={sp} base="/app/client/clips" portal />
    </div>
  );
}
