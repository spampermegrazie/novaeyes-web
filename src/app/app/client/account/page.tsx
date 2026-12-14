import type { Metadata } from "next";
import { connection } from "next/server";
import { TILE } from "@/components/dashboard/styles";
import { PageTitle } from "@/components/dashboard/ui";
import { AccountForm } from "@/components/portal/account-form";
import { displayName, requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Account" };
export const instant = false;

export default async function PortalAccount({ searchParams }: PageProps<"/app/client/account">) {
  await connection();
  const [{ session }, sp] = await Promise.all([requireClient(), searchParams]);
  const first = sp.first === "1" || session.user?.must_change_password === true;

  return (
    <div className="space-y-8">
      <PageTitle
        title={first ? "Pick your own password" : "Account"}
        muted={first ? "You signed in with a temporary password. Choose a username and password only you know." : session.user ? `Signed in as ${displayName(session)}, ${session.name}.` : `Signed in with the main ${session.name} account.`}
      />
      <div className={`${TILE} max-w-xl p-6 sm:p-8`}>
        <AccountForm username={session.user?.username || session.username || ""} />
      </div>
    </div>
  );
}
