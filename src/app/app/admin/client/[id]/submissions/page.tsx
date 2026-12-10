import type { Metadata } from "next";
import { connection } from "next/server";
import { ClipsView } from "@/components/dashboard/clips-view";

export const metadata: Metadata = { title: "Submissions" };
export const instant = false;

export default async function SubmissionsPage({ params, searchParams }: PageProps<"/app/admin/client/[id]/submissions">) {
  await connection();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  return <ClipsView clientId={id} sp={sp} base={`/app/admin/client/${id}/submissions`} />;
}
