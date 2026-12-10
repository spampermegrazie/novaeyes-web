import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientTabs } from "@/components/dashboard/client-tabs";
import { BTN } from "@/components/dashboard/styles";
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
    <div>
      <Link href="/app/admin" className="inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-muted transition-colors hover:text-fg">
        <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 3.5 5.5 8l4.5 4.5" />
        </svg>
        Clients
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-[2rem] leading-tight tracking-[-0.03em] break-words sm:text-[2.5rem]">{client.name}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[15px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${client.is_active ? "bg-accent" : "bg-muted/60"}`} />
              {client.is_active ? "Active" : "Paused"}
            </span>
            {client.email && <span className="truncate">{client.email}</span>}
            {client.fetch_videos === false && <span>Video downloads off</span>}
          </p>
        </div>
        <a href={`/app/admin/client/${id}/export`} className={BTN}>
          <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
          </svg>
          Export CSV
        </a>
      </div>
      <div className="mt-8 mb-10">
        <ClientTabs clientId={id} />
      </div>
      {children}
    </div>
  );
}
