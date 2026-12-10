"use client";

import Link from "next/link";
import { deleteCampaign, requestOnboarding, saveCampaign, uploadCsv } from "@/app/app/admin/client/[id]/actions";
import type { CampaignRollup } from "@/lib/dashboard/data";
import { CampaignForm, CsvForm } from "./campaign-forms";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Modal } from "./forms";

type Option = { id: string; name: string };

export function NewCampaign({ clientId, campaigns }: { clientId: string; campaigns: Option[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {campaigns.length > 0 && (
        <Modal trigger="Import CSV" title="Import submissions">
          {() => <CsvForm action={uploadCsv.bind(null, clientId)} campaigns={campaigns} />}
        </Modal>
      )}
      <Modal trigger="New campaign" triggerClass={BTN_PRIMARY} title="New campaign">
        {(close) => <CampaignForm action={saveCampaign.bind(null, clientId)} onDone={close} />}
      </Modal>
    </div>
  );
}

/** Edit, import, onboarding and delete for one campaign, under its card. */
export function CampaignControls({ clientId, campaign: c, campaigns, open = false }: { clientId: string; campaign: CampaignRollup; campaigns: Option[]; open?: boolean }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      {open && (
        <Link href={`/app/admin/client/${clientId}/campaigns/${c.campaign_id}`} className={BTN_PRIMARY}>
          Open
        </Link>
      )}
      <Modal trigger="Edit" title={`Edit ${c.name}`}>
        {(close) => (
          <CampaignForm
            action={saveCampaign.bind(null, clientId)}
            onDone={close}
            values={{ id: c.campaign_id, name: c.name, budget: c.budget, goal_views: c.goal_views, goal_clips: c.goal_clips, target_cpm: c.target_cpm, is_active: c.is_active }}
          />
        )}
      </Modal>
      <Modal trigger="Import CSV" title={`Import into ${c.name}`}>
        {() => <CsvForm action={uploadCsv.bind(null, clientId)} campaigns={campaigns} campaignId={c.campaign_id} />}
      </Modal>
      <ActionButton action={requestOnboarding.bind(null, clientId, c.campaign_id)} pendingLabel="Sending" className={BTN}>
        Send onboarding
      </ActionButton>
      <ActionButton action={deleteCampaign.bind(null, c.campaign_id)} confirm="Delete it and all its clips?" className={BTN_DANGER} pendingLabel="Deleting">
        Delete
      </ActionButton>
    </div>
  );
}
