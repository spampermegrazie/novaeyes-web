import type { Metadata } from "next";
import { connection } from "next/server";
import { CreatorsView } from "@/components/dashboard/creators-view";
import { getRollup } from "@/lib/dashboard/data";

export const metadata: Metadata = { title: "Creators" };
export const instant = false;

// This client's clippers, per campaign if picked, and how fast their clips get reviewed.
export default async function ClientCreators({ params, searchParams }: PageProps<"/app/admin/client/[id]/creators">) {
  await connection();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const campaigns = await getRollup({ clientId: id });
  return <CreatorsView sp={sp} base={`/app/admin/client/${id}/creators`} clientId={id} campaigns={campaigns.map((c) => ({ id: c.campaign_id, name: c.name }))} />;
}
