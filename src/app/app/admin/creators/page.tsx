import type { Metadata } from "next";
import { connection } from "next/server";
import { CreatorsView } from "@/components/dashboard/creators-view";
import { PageTitle } from "@/components/dashboard/ui";
import { listClients } from "@/lib/dashboard/data";
import { requireAdmin } from "@/lib/dashboard/session";

export const metadata: Metadata = { title: "Creators" };
export const instant = false;

// Every clipper across the clients this admin can see, and how fast clips get reviewed.
export default async function CreatorsPage({ searchParams }: PageProps<"/app/admin/creators">) {
  await connection();
  const [, sp, clients] = await Promise.all([requireAdmin(), searchParams, listClients()]);
  return (
    <div className="space-y-8">
      <PageTitle title="Creators" muted="Who is clipping, how well it lands, and how fast clips get reviewed." />
      <CreatorsView sp={sp} base="/app/admin/creators" clients={clients.map((c) => ({ id: c.id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name))} />
    </div>
  );
}
