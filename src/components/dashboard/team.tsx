"use client";

import { useActionState } from "react";
import { addTeamUser, removeTeamUser, resetTeamUser, type ActionState } from "@/app/app/admin/client/[id]/actions";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Field, INPUT, Modal, Notice } from "./forms";

function AddForm({ clientId }: { clientId: string }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(addTeamUser.bind(null, clientId), {});
  if (state.ok) return <Notice state={state} />;
  return (
    <form action={run} className="space-y-6">
      <Field label="Full name">
        <input name="display_name" className={INPUT} placeholder="Patrick Herrmann" />
      </Field>
      <Field label="Email">
        <input name="email" type="email" required className={INPUT} placeholder="name@company.com" />
      </Field>
      <Field label="Username" hint="Optional. They can also sign in with their email.">
        <input name="username" className={INPUT} />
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

export function AddTeamUser({ clientId }: { clientId: string }) {
  return (
    <Modal trigger="Add user" triggerClass={BTN_PRIMARY} title="Add a client user">
      {() => <AddForm clientId={clientId} />}
    </Modal>
  );
}

export function TeamUserActions({ id }: { id: string }) {
  return (
    <span className="flex flex-wrap items-start justify-start gap-2 sm:justify-end">
      <ActionButton action={resetTeamUser.bind(null, id)} confirm="New temporary password?" className={BTN} pendingLabel="Resetting">
        Reset password
      </ActionButton>
      <ActionButton action={removeTeamUser.bind(null, id)} confirm="Remove their login?" className={BTN_DANGER} showResult={false}>
        Remove
      </ActionButton>
    </span>
  );
}
