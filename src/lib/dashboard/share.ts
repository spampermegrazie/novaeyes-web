import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { read } from "./session";

// Read-only share links to one client's dashboard. The link's token rides in the path; the proxy hands
// it to the page as a header, and every read on the shared page goes out with it (see session.ts).

export type ShareLink = {
  id: string;
  client_id: string;
  token: string;
  label: string | null;
  show_money: boolean;
  created_by: string | null;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
  last_viewed_at: string | null;
  view_count: number;
};

export type ShareInfo = { client: { id: string; name: string }; label: string | null; expires_at: string; show_money: boolean };

/** What the open share link shows. A missing, expired or turned-off link goes to the expired page. */
export async function getShareInfo() {
  if (!(await headers()).get("x-ne-share")) redirect("/app/share");
  return read<ShareInfo>("api/share-info");
}

/** The client's live and expired links (turned-off ones are gone). Admins pass the client; a client gets its own. */
export const listShareLinks = (clientId: string) => read<ShareLink[]>("api/share-links", { client_id: clientId });

/** This site's origin, for building links to copy. */
export async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "nova-eyes.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
