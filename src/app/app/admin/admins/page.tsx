import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminControls, NewAdmin } from "@/components/dashboard/master-forms";
import { PageTitle, Pill } from "@/components/dashboard/ui";
import { listAdmins } from "@/lib/dashboard/admin-data";
import { listClients } from "@/lib/dashboard/data";
import { requireAdmin } from "@/lib/dashboard/session";

export const metadata: Metadata = { title: "Admins" };
export const instant = false;

export default async function AdminsPage() {
  await connection();
  const [{ admin: me }, admins, clients] = await Promise.all([requireAdmin(), listAdmins(), listClients()]);
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const opts = clients.map((c) => ({ id: c.id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-12">
      <PageTitle title="Admins" muted="Who can sign in to this dashboard, and which clients they see." aside={<NewAdmin clients={opts} />} />
      <ul className="divide-y divide-white/[0.05] overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
        {admins.map((a) => {
          const master = a.role === "super_admin";
          return (
            <li key={a.id} className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <span className="min-w-0 sm:flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-display font-semibold">{a.name}</span>
                  <Pill on={master}>{master ? "Master admin" : "Admin"}</Pill>
                  {a.id === me.id && <span className="text-xs text-muted">you</span>}
                </span>
                <span className="mt-1 block truncate text-xs text-muted">{a.email}</span>
                {!master && (
                  <span className="mt-2 block text-xs text-muted">
                    {a.client_ids.length === 0 ? "No clients yet" : a.client_ids.map((id) => names.get(id) ?? "Deleted client").join(", ")}
                  </span>
                )}
              </span>
              <AdminControls clients={opts} admin={{ id: a.id, name: a.name, email: a.email, role: a.role, client_ids: a.client_ids }} self={a.id === me.id} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
