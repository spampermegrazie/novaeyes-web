import type { Metadata } from "next";
import { connection } from "next/server";
import { DocumentActions, DocumentUpload } from "@/components/dashboard/documents";
import { Empty } from "@/components/dashboard/ui";
import { publicStorageConfig } from "@/lib/dashboard/backend";
import { listDocuments } from "@/lib/dashboard/client-data";

export const metadata: Metadata = { title: "Documents" };
export const instant = false;

function size(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default async function DocumentsPage({ params }: PageProps<"/app/admin/client/[id]/documents">) {
  await connection();
  const { id } = await params;
  const docs = await listDocuments(id);
  const { anonKey } = publicStorageConfig();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-md text-sm text-muted">Contracts, briefs and reports the client can open and download from their portal. Up to 50MB per file.</p>
        <DocumentUpload clientId={id} anonKey={anonKey} />
      </div>
      {docs.length === 0 ? (
        <Empty>No documents shared with this client yet.</Empty>
      ) : (
        <ul className="divide-y divide-white/[0.05] overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
          {docs.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="min-w-0 sm:flex-1">
                <span className="block truncate font-display font-semibold">{d.name}</span>
                <span className="block text-xs text-muted">
                  {size(Number(d.file_size))}, added {new Date(d.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </span>
              <span className="shrink-0">
                <DocumentActions id={d.id} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
