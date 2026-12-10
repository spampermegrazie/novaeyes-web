"use client";

import { useActionState } from "react";
import { addTeammate, removeTeammate, type PortalState } from "@/app/app/client/actions";
import { ActionButton, Field, Modal, Notice } from "@/components/dashboard/forms";
import { BTN_DANGER, BTN_PRIMARY, INPUT } from "@/components/dashboard/styles";

function AddForm() {
  const [state, run, pending] = useActionState<PortalState, FormData>(addTeammate, {});
  if (state.ok) return <Notice state={state} />;
  return (
    <form action={run} className="space-y-6">
      <Field label="Name">
        <input name="display_name" className={INPUT} autoComplete="off" />
      </Field>
      <Field label="Email" hint="They sign in with this email and a temporary password.">
        <input name="email" type="email" required className={INPUT} autoComplete="off" />
      </Field>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Creating" : "Create login"}
        </button>
      </div>
    </form>
  );
}

export function AddTeammate() {
  return (
    <Modal trigger="Add a teammate" triggerClass={BTN_PRIMARY} title="Add a teammate">
      {() => <AddForm />}
    </Modal>
  );
}

export function RemoveTeammate({ id }: { id: string }) {
  return (
    <ActionButton action={removeTeammate.bind(null, id)} confirm="Remove their access?" className={BTN_DANGER} showResult={false}>
      Remove
    </ActionButton>
  );
}
