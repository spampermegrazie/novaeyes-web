import type { Metadata } from "next";
import { connection } from "next/server";
import { AddTeamUser, TeamUserActions } from "@/components/dashboard/team";
import { Empty, Pill } from "@/components/dashboard/ui";
import { listTeam } from "@/lib/dashboard/client-data";

export const metadata: Metadata = { title: "Team" };
export const instant = false;

export default async function TeamPage({ params }: PageProps<"/app/admin/client/[id]/team">) {
  await connection();
  const { id } = await params;
  const users = await listTeam(id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-md text-sm text-muted">People on the client side who can sign in to their portal. Each gets a temporary password to change on first sign-in.</p>
        <AddTeamUser clientId={id} />
      </div>
      {users.length === 0 ? (
        <Empty>No client users yet.</Empty>
      ) : (
        <ul className="divide-y divide-white/[0.05] overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
          {users.map((u) => (
            <li key={u.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="min-w-0">
                <span className="block truncate font-display font-semibold">{u.display_name || u.username}</span>
                <span className="block truncate text-xs text-muted">
                  {u.email ?? u.username}, added {new Date(u.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  {u.created_by_client ? " by the client" : ""}
                </span>
                {u.must_change_password && (
                  <span className="mt-2 inline-block">
                    <Pill>Hasn&apos;t set a password yet</Pill>
                  </span>
                )}
              </span>
              <TeamUserActions id={u.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
