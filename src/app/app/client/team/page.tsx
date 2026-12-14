import type { Metadata } from "next";
import { connection } from "next/server";
import { TILE } from "@/components/dashboard/styles";
import { PageTitle } from "@/components/dashboard/ui";
import { AddTeammate, RemoveTeammate } from "@/components/portal/team";
import { listTeam } from "@/lib/dashboard/client-data";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Team" };
export const instant = false;

export default async function PortalTeam() {
  await connection();
  const { session } = await requireClient();
  const team = (await listTeam(session.id)).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const me = session.user?.id;

  return (
    <div className="space-y-8">
      <PageTitle title="Team" muted={`Everyone at ${session.name} who can sign in here.`} aside={<AddTeammate />} />
      <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
        {team.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
            <span className="flex min-w-0 flex-1 items-center gap-4">
              <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.07] font-display text-[15px] font-bold">
                {(u.display_name || u.username || "?").trim().charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-display text-[15px] font-semibold">{u.display_name || u.username}</span>
                  {u.id === me && <span className="text-[13px] text-muted">you</span>}
                  {u.must_change_password && <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[12px] text-muted">Hasn&rsquo;t signed in yet</span>}
                </span>
                <span className="block truncate text-[13px] text-muted">{u.email || u.username}</span>
              </span>
            </span>
            {u.id !== me && (
              <span className="shrink-0">
                <RemoveTeammate id={u.id} />
              </span>
            )}
          </li>
        ))}
        {team.length === 0 && <li className="px-6 py-12 text-center text-[15px] text-muted">Only you so far.</li>}
      </ul>
    </div>
  );
}
