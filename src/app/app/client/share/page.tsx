import type { Metadata } from "next";
import { connection } from "next/server";
import { createShareLink, revokeShareLink, updateShareLink } from "../actions";
import { getRollup } from "@/lib/dashboard/data";
import { ShareLinks } from "@/components/dashboard/share-links";
import { PageTitle } from "@/components/dashboard/ui";
import { requestTime } from "@/lib/dashboard/range";
import { listShareLinks, siteOrigin } from "@/lib/dashboard/share";
import { requireClient } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Share" };
export const instant = false;

// Read-only links to this dashboard, for people who don't need a login: management, the talent, a partner.
export default async function PortalShare() {
  await connection();
  const { session } = await requireClient();
  const [links, origin, rollup] = await Promise.all([listShareLinks(session.id), siteOrigin(), getRollup({ clientId: session.id })]);
  const campaigns = rollup.map((c) => ({ id: c.campaign_id, name: c.name, is_active: c.is_active }));

  return (
    <div className="space-y-8">
      <PageTitle title="Share" muted={`Show ${session.name}’s results to anyone, without giving them a login.`} />
      <ShareLinks
        links={links}
        campaigns={campaigns}
        origin={origin}
        now={requestTime()}
        create={createShareLink}
        update={updateShareLink}
        revoke={revokeShareLink}
        subject="your dashboard"
        defaultTitle={session.name}
      />
    </div>
  );
}
