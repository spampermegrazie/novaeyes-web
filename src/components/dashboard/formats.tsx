"use client";

import { useActionState, useEffect } from "react";
import { deleteFormat, saveFormat } from "@/app/app/admin/client/[id]/actions";
import type { ActionState } from "@/app/app/admin/client/[id]/actions";
import type { CampaignFormat } from "@/lib/dashboard/client-data";
import { ActionButton, BTN_DANGER, BTN_PRIMARY, Field, INPUT, Modal, Notice } from "./forms";

// Content formats: the example clip styles a campaign asks clippers for, shown to the client too.

function FormatForm({ campaignId, values, nextOrder, onDone }: { campaignId: string; values?: CampaignFormat; nextOrder: number; onDone: () => void }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(saveFormat.bind(null, campaignId), {});
  useEffect(() => {
    if (!state.ok) return;
    const t = setTimeout(onDone, 600);
    return () => clearTimeout(t);
  }, [state, onDone]);

  return (
    <form action={run} className="space-y-6">
      {values && <input type="hidden" name="id" value={values.id} />}
      <Field label="Format name">
        <input name="title" required defaultValue={values?.title} className={INPUT} placeholder="Fight night highlight" />
      </Field>
      <Field label="What clippers should make" hint="Optional">
        <textarea name="description" rows={3} defaultValue={values?.description ?? ""} className={`${INPUT} resize-y`} />
      </Field>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_7rem]">
        <Field label="Example link" hint="Optional. A clip that nails it.">
          <input name="example_url" type="url" defaultValue={values?.example_url ?? ""} className={INPUT} placeholder="https://" />
        </Field>
        <Field label="Order">
          <input name="sort_order" inputMode="numeric" defaultValue={values?.sort_order ?? nextOrder} className={INPUT} />
        </Field>
      </div>
      <Field label="Cover image" hint="Optional. Under 3.5MB.">
        <input name="image" type="file" accept="image/*" className="block w-full text-sm text-muted file:mr-4 file:rounded-full file:border file:border-line file:bg-transparent file:px-4 file:py-1.5 file:text-xs file:text-fg" />
      </Field>
      {values?.image_url && (
        <label className="flex items-center gap-3 text-sm text-muted">
          <input type="checkbox" name="remove_image" className="accent-[rgb(var(--glow))]" /> Remove the current image
        </label>
      )}
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Saving" : "Save format"}
        </button>
      </div>
    </form>
  );
}

export function NewFormat({ campaignId, nextOrder }: { campaignId: string; nextOrder: number }) {
  return (
    <Modal trigger="Add format" triggerClass={BTN_PRIMARY} title="New content format">
      {(close) => <FormatForm campaignId={campaignId} nextOrder={nextOrder} onDone={close} />}
    </Modal>
  );
}

export function FormatControls({ campaignId, format }: { campaignId: string; format: CampaignFormat }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Modal trigger="Edit" title={`Edit ${format.title}`}>
        {(close) => <FormatForm campaignId={campaignId} values={format} nextOrder={format.sort_order} onDone={close} />}
      </Modal>
      <ActionButton action={deleteFormat.bind(null, format.id)} confirm="Delete this format?" className={BTN_DANGER} showResult={false}>
        Delete
      </ActionButton>
    </div>
  );
}
