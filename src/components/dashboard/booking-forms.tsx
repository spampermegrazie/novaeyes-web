"use client";

import { useActionState } from "react";
import { addBlackout, copyBlackoutToCal, removeBlackout, type ActionState } from "@/app/app/admin/actions";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Field, INPUT, Notice } from "./forms";

// Closed days for the website's booking calendar: add a day or a range, remove one.

export function AddBlackout({ today }: { today: string }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(addBlackout, {});
  return (
    <form action={run} className="grid grid-cols-1 gap-6 sm:grid-cols-[1fr_1fr_1.4fr_auto] sm:items-start">
      <Field label="First closed day" hint="Rome time">
        <input name="start_date" type="date" required min={today} className={`${INPUT} [color-scheme:dark]`} />
      </Field>
      <Field label="Last closed day" hint="Leave empty for one day">
        <input name="end_date" type="date" min={today} className={`${INPUT} [color-scheme:dark]`} />
      </Field>
      <Field label="Label" hint="Only you see it">
        <input name="label" maxLength={80} className={INPUT} placeholder="Christmas break" />
      </Field>
      <button type="submit" disabled={pending} className={`${BTN_PRIMARY} sm:mt-6`}>
        {pending ? "Closing" : "Close these days"}
      </button>
      <div className="sm:col-span-4">
        <Notice state={state} />
      </div>
    </form>
  );
}

export function RemoveBlackout({ id, calOooId }: { id: string; calOooId: number | null }) {
  return (
    <ActionButton action={() => removeBlackout(id, calOooId)} className={BTN_DANGER} confirm="Open these days again?">
      Remove
    </ActionButton>
  );
}

export function CopyToCal({ id, start, end, label }: { id: string; start: string; end: string; label: string | null }) {
  return (
    <ActionButton action={() => copyBlackoutToCal(id, start, end, label)} className={BTN} pendingLabel="Copying">
      Copy to Cal
    </ActionButton>
  );
}
