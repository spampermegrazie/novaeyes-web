"use client";

import { useActionState, useEffect } from "react";
import type { ActionState } from "@/app/app/admin/client/[id]/actions";
import { BTN, BTN_PRIMARY, Field, INPUT, Notice, Toggle } from "./forms";

type Values = { id?: string; name?: string; budget?: number; goal_views?: number; goal_clips?: number; target_cpm?: number; is_active?: boolean };
type FormAction = (prev: ActionState, form: FormData) => Promise<ActionState>;

/** Create or edit a campaign. Closes itself after a successful save. */
export function CampaignForm({ action, values = {}, onDone }: { action: FormAction; values?: Values; onDone?: () => void }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(action, {});
  useEffect(() => {
    if (state.ok && onDone) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
  }, [state, onDone]);

  return (
    <form action={run} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Field label="Name">
        <input name="name" required defaultValue={values.name} className={INPUT} placeholder="e.g. Oktagon 95" />
      </Field>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Budget" hint="Total view pool for this campaign">
          <input name="budget" inputMode="decimal" defaultValue={values.budget || ""} className={INPUT} placeholder="7500" />
        </Field>
        <Field label="Target CPM" hint="Per 1,000 verified views">
          <input name="target_cpm" inputMode="decimal" defaultValue={values.target_cpm || ""} className={INPUT} placeholder="0.50" />
        </Field>
        <Field label="View goal">
          <input name="goal_views" inputMode="numeric" defaultValue={values.goal_views || ""} className={INPUT} placeholder="15000000" />
        </Field>
        <Field label="Clip goal">
          <input name="goal_clips" inputMode="numeric" defaultValue={values.goal_clips || ""} className={INPUT} placeholder="2000" />
        </Field>
      </div>
      <Field label="Cover image" hint="16:9 works best. Under 3.5MB.">
        <input
          name="cover"
          type="file"
          accept="image/*"
          className="mt-2 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border file:border-line file:bg-transparent file:px-3 file:py-1.5 file:font-display file:text-xs file:font-semibold file:text-fg"
        />
      </Field>
      <Toggle name="is_active" defaultChecked={values.is_active ?? true} label="Live" />
      <Notice state={state} />
      <div className="flex justify-end gap-3">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Saving" : values.id ? "Save campaign" : "Create campaign"}
        </button>
      </div>
    </form>
  );
}

/** Upload a submissions export (CSV) into one campaign. Existing links are updated, new ones added. */
export function CsvForm({ action, campaigns, campaignId }: { action: FormAction; campaigns: { id: string; name: string }[]; campaignId?: string }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(action, {});
  return (
    <form action={run} className="space-y-6">
      <Field label="Campaign">
        <select name="campaign_id" defaultValue={campaignId ?? ""} required className={`${INPUT} bg-bg-raised`}>
          <option value="" disabled>
            Pick a campaign
          </option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="CSV export" hint="Headers in English or translated both work. Spend is read from Spend incl. fees.">
        <input
          name="file"
          type="file"
          accept=".csv,text/csv"
          required
          className="mt-2 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border file:border-line file:bg-transparent file:px-3 file:py-1.5 file:font-display file:text-xs file:font-semibold file:text-fg"
        />
      </Field>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Importing" : "Import submissions"}
        </button>
      </div>
    </form>
  );
}

export { BTN };
