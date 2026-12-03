import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientTabs } from "@/components/dashboard/client-tabs";
import { Pill } from "@/components/dashboard/ui";
import { BackendError } from "@/lib/dashboard/backend";
import { getClient } from "@/lib/dashboard/data";

export const instant = false;

async function loadClient(id: string) {
  try {
    return await getClient(id);
  } catch (e) {
    if (e instanceof BackendError && (e.status === 404 || e.status === 403 || e.status === 400)) notFound();
    throw e;
  }
}

// One client's workspace: name, status and the section tabs stay put while the sections change.
export default async function ClientLayout({ children, params }: LayoutProps<"/app/admin/client/[id]">) {
  const { id } = await params;
  const client = await loadClient(id);
  if (!client) notFound();

  return (
    <div className="space-y-10">
      <div>
        <Link href="/app/admin" className="font-display text-sm font-semibold text-muted transition-colors hover:text-fg">
          ← All clients
        </Link>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="min-w-0">
            <h1 className="text-3xl tracking-tight break-words sm:text-4xl">
              {client.name}. {client.email && <span className="text-muted">{client.email}</span>}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill on={client.is_active}>{client.is_active ? "Account active" : "Account paused"}</Pill>
              {client.fetch_videos === false && <Pill>Video downloads off</Pill>}
            </div>
          </div>
          <a
            href={`/app/admin/client/${id}/export`}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-display text-xs font-semibold transition-colors hover:border-muted/60 hover:bg-white/[0.03]"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
            </svg>
            Export CSV
          </a>
        </div>
      </div>
      <ClientTabs clientId={id} />
      {children}
    </div>
  );
}
