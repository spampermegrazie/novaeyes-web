import type { Metadata } from "next";
import { connection } from "next/server";
import { TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle } from "@/components/dashboard/ui";
import { OpenDocument } from "@/components/portal/document-open";
import { listDocuments } from "@/lib/dashboard/client-data";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Documents" };
export const instant = false;

const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const kind = (mime: string, name: string) => (name.split(".").pop() || mime.split("/").pop() || "file").toUpperCase().slice(0, 4);

export default async function PortalDocuments() {
  await connection();
  const { session } = await requireClient();
  const docs = (await listDocuments(session.id)).sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="space-y-8">
      <PageTitle title="Documents" muted="Contracts, briefs and anything else your account manager shares with you." />
      {docs.length === 0 ? (
        <Empty>Nothing shared yet.</Empty>
      ) : (
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          {docs.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
              <span className="flex min-w-0 flex-1 items-center gap-4">
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] font-display text-[10px] font-bold text-muted">
                  {kind(d.mime_type, d.name)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-[15px] font-semibold">{d.name}</span>
                  <span className="block text-[13px] text-muted">
                    {size(d.file_size)}, added {new Date(d.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </span>
              </span>
              <span className="shrink-0">
                <OpenDocument id={d.id} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
