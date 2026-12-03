"use client";

import { useActionState, useEffect } from "react";
import type { ActionState } from "@/app/app/admin/client/[id]/actions";
import { BTN_PRIMARY, Field, INPUT, Notice } from "./forms";

type Values = { id?: string; title?: string; content?: string; period_start?: string; period_end?: string };

export function ReportForm({ action, values = {}, onDone }: { action: (p: ActionState, f: FormData) => Promise<ActionState>; values?: Values; onDone?: () => void }) {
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
      <Field label="Title">
        <input name="title" required defaultValue={values.title} className={INPUT} placeholder="Week 3 recap" />
      </Field>
      <div className="grid grid-cols-2 gap-6">
        <Field label="From">
          <input name="period_start" type="date" required defaultValue={values.period_start} className={`${INPUT} [color-scheme:dark]`} />
        </Field>
        <Field label="To">
          <input name="period_end" type="date" required defaultValue={values.period_end} className={`${INPUT} [color-scheme:dark]`} />
        </Field>
      </div>
      <Field label="Report" hint="What happened, what worked, what's next. The client reads this in their portal.">
        <textarea name="content" rows={10} defaultValue={values.content} className={`${INPUT} resize-y leading-relaxed`} />
      </Field>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Saving" : values.id ? "Save report" : "Publish report"}
        </button>
      </div>
    </form>
  );
}
