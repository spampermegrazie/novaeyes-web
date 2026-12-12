import type { Metadata } from "next";
import { connection } from "next/server";
import { cancelOnboarding, createShareLink, requestOnboarding, revokeShareLink, updateShareLink } from "../actions";
import { ShareLinks } from "@/components/dashboard/share-links";
import { requestTime } from "@/lib/dashboard/range";
import { listShareLinks, siteOrigin } from "@/lib/dashboard/share";
import { deleteClient } from "@/app/app/admin/actions";
import { ClientSettings } from "@/components/dashboard/client-settings";
import { ActionButton } from "@/components/dashboard/forms";
import { BTN, BTN_DANGER, BTN_PRIMARY } from "@/components/dashboard/styles";
import { Empty, Pill } from "@/components/dashboard/ui";
import { listOnboarding } from "@/lib/dashboard/client-data";
import { getClient, getCurrencySymbols, getRollup } from "@/lib/dashboard/data";
import { getAccess } from "@/lib/dashboard/session";

export const metadata: Metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage({ params }: PageProps<"/app/admin/client/[id]/settings">) {
  await connection();
  const { id } = await params;
  const [client, symbolFor, onboarding, campaigns, access, links, origin] = await Promise.all([
    getClient(id),
    getCurrencySymbols(),
    listOnboarding(id),
    getRollup({ clientId: id }),
    getAccess(),
    listShareLinks(id),
    siteOrigin(),
  ]);
  const nameOf = new Map(campaigns.map((c) => [c.campaign_id, c.name]));

  return (
    <div className="space-y-12">
      <section aria-labelledby="acc-h">
        <h2 id="acc-h" className="text-[1.375rem] tracking-[-0.02em]">
          Account
        </h2>
        <div className="mt-6">
          <ClientSettings clientId={id} isActive={client.is_active} fetchVideos={client.fetch_videos !== false} currency={symbolFor(id) === "€" ? "EUR" : "USD"} />
        </div>
      </section>

      <section aria-labelledby="share-h">
        <h2 id="share-h" className="text-[1.375rem] tracking-[-0.02em]">
          Share links
        </h2>
        <div className="mt-6">
          <ShareLinks
            links={links}
            campaigns={campaigns.map((c) => ({ id: c.campaign_id, name: c.name, is_active: c.is_active }))}
            origin={origin}
            now={requestTime()}
            create={createShareLink.bind(null, id)}
            update={updateShareLink}
            revoke={revokeShareLink}
            subject={`${client.name}’s dashboard`}
            defaultTitle={client.name}
          />
        </div>
      </section>

      <section aria-labelledby="onb-h">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="onb-h" className="text-[1.375rem] tracking-[-0.02em]">
            Onboarding forms
          </h2>
          <ActionButton action={requestOnboarding.bind(null, id, null)} className={BTN_PRIMARY} pendingLabel="Sending">
            Send onboarding form
          </ActionButton>
        </div>
        <div className="mt-6">
          {onboarding.length === 0 ? (
            <Empty>No onboarding forms sent yet. A form shows up for the client the next time they sign in.</Empty>
          ) : (
            <ul className="space-y-4">
              {onboarding.map((o) => {
                const done = o.status === "submitted" || !!o.submitted_at;
                return (
                  <li key={o.id} className="rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <span>
                        <span className="block font-display font-semibold">{o.campaign_id ? (nameOf.get(o.campaign_id) ?? "Campaign") : "General onboarding"}</span>
                        <span className="mt-1 block text-xs text-muted">
                          Sent {new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                          {o.submitted_at && ` · answered ${new Date(o.submitted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}
                          {o.submitted_by_name && ` by ${o.submitted_by_name}`}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <Pill on={done}>{done ? "Answered" : "Waiting"}</Pill>
                        {!done && (
                          <ActionButton action={cancelOnboarding.bind(null, o.id)} confirm="Withdraw it?" className={BTN_DANGER} showResult={false}>
                            Withdraw
                          </ActionButton>
                        )}
                      </span>
                    </div>
                    {done && (
                      <details className="group mt-4">
                        <summary className={`${BTN} cursor-pointer list-none`}>Show answers</summary>
                        <dl className="mt-4 space-y-4">
                          {o.questions.map((q, i) => {
                            const key = q.id ?? String(i);
                            const a = o.answers?.[key] ?? o.answers?.[q.label];
                            return (
                              <div key={key}>
                                <dt className="text-xs text-muted">{q.label}</dt>
                                <dd className="mt-1 text-sm whitespace-pre-line">{a === undefined || a === "" ? "No answer" : Array.isArray(a) ? a.join(", ") : String(a)}</dd>
                              </div>
                            );
                          })}
                        </dl>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {access.master && (
        <section aria-labelledby="danger-h" className="rounded-[1.75rem] bg-red-500/[0.04] p-6 ring-1 ring-inset ring-red-400/20 sm:p-7">
          <h2 id="danger-h" className="text-[1.25rem] tracking-[-0.02em]">
            Delete {client.name}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Removes the client with every campaign, clip, document, report and portal login. There is no undo. To pause them instead, switch the account off above.
          </p>
          <div className="mt-5">
            <ActionButton action={deleteClient.bind(null, id)} confirm="Delete everything for this client?" className={BTN_DANGER} pendingLabel="Deleting">
              Delete client
            </ActionButton>
          </div>
        </section>
      )}
    </div>
  );
}
