"use client";

import { useActionState, useEffect } from "react";
import {
  createClient,
  deleteAdmin,
  deleteFinance,
  deleteQuestion,
  moveQuestion,
  resetAdminPassword,
  saveAdmin,
  saveFinance,
  saveQuestion,
  type ActionState,
} from "@/app/app/admin/actions";
import { QUESTION_TYPES } from "@/lib/dashboard/questions";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Field, INPUT, Modal, Notice, Toggle } from "./forms";

// Forms for the master admin: add a client, finance entries, admins and the onboarding questions.

type Run = (p: ActionState, f: FormData) => Promise<ActionState>;

/** Wires a form to an action and closes the modal shortly after a plain success (not when a secret is shown). */
function useForm(action: Run, onDone?: () => void) {
  const [state, run, pending] = useActionState<ActionState, FormData>(action, {});
  useEffect(() => {
    if (state.ok && !state.secret && onDone) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
  }, [state, onDone]);
  return { state, run, pending };
}

// Clients

function AddClientForm() {
  const { state, run, pending } = useForm(createClient);
  if (state.ok) return <Notice state={state} />;
  return (
    <form action={run} className="space-y-6">
      <Field label="Client name">
        <input name="name" required className={INPUT} placeholder="OKTAGON MMA" />
      </Field>
      <Field label="Email" hint="Optional. Where their portal emails go.">
        <input name="email" type="email" className={INPUT} />
      </Field>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Adding" : "Add client"}
        </button>
      </div>
    </form>
  );
}

export function AddClient() {
  return (
    <Modal trigger="Add client" triggerClass={BTN_PRIMARY} title="Add a client">
      {() => <AddClientForm />}
    </Modal>
  );
}

// Finance

type Client = { id: string; name: string };
type FinanceValues = { id?: string; client_id?: string; period?: string; revenue?: number; cost?: number; notes?: string | null };

function FinanceForm({ clients, values = {}, onDone }: { clients: Client[]; values?: FinanceValues; onDone?: () => void }) {
  const { state, run, pending } = useForm(saveFinance, onDone);
  return (
    <form action={run} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Client">
          <select name="client_id" required defaultValue={values.client_id ?? ""} className={`${INPUT} bg-bg-raised`}>
            <option value="" disabled>
              Pick a client
            </option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Month">
          <input name="period" type="month" required defaultValue={values.period} className={`${INPUT} [color-scheme:dark]`} />
        </Field>
        <Field label="Revenue" hint="What the client paid you">
          <input name="revenue" inputMode="decimal" defaultValue={values.revenue || ""} className={INPUT} placeholder="10000" />
        </Field>
        <Field label="Cost" hint="Clipper payouts and other costs">
          <input name="cost" inputMode="decimal" defaultValue={values.cost || ""} className={INPUT} placeholder="7500" />
        </Field>
      </div>
      <Field label="Notes">
        <input name="notes" defaultValue={values.notes ?? ""} className={INPUT} />
      </Field>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Saving" : "Save"}
        </button>
      </div>
    </form>
  );
}

export function NewFinance({ clients }: { clients: Client[] }) {
  return (
    <Modal trigger="Add month" triggerClass={BTN_PRIMARY} title="Revenue and cost">
      {(close) => <FinanceForm clients={clients} onDone={close} />}
    </Modal>
  );
}

export function FinanceControls({ clients, row }: { clients: Client[]; row: FinanceValues & { id: string } }) {
  return (
    <span className="flex justify-end gap-2">
      <Modal trigger="Edit" triggerClass={BTN} title="Edit month">
        {(close) => <FinanceForm clients={clients} values={row} onDone={close} />}
      </Modal>
      <ActionButton action={deleteFinance.bind(null, row.id)} confirm="Delete?" className={BTN_DANGER} showResult={false}>
        Delete
      </ActionButton>
    </span>
  );
}

// Admins

type AdminValues = { id?: string; name?: string; email?: string; role?: string; client_ids?: string[] };

function AdminForm({ clients, values = {}, onDone }: { clients: Client[]; values?: AdminValues; onDone?: () => void }) {
  const { state, run, pending } = useForm(saveAdmin, onDone);
  if (state.ok && state.secret) return <Notice state={state} />;
  return (
    <form action={run} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Name">
          <input name="name" required defaultValue={values.name} className={INPUT} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required defaultValue={values.email} className={INPUT} />
        </Field>
      </div>
      <Field label="Role">
        <select name="role" defaultValue={values.role ?? "admin"} className={`${INPUT} bg-bg-raised`}>
          <option value="admin">Admin, only the clients ticked below</option>
          <option value="super_admin">Master admin, everything</option>
        </select>
      </Field>
      <fieldset>
        <legend className="font-display text-[12px] font-semibold text-muted">Client access</legend>
        <div className="mt-3 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {clients.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" name="client_ids" value={c.id} defaultChecked={values.client_ids?.includes(c.id)} className="accent-[rgb(59,130,246)]" />
              <span className="truncate">{c.name}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Ignored for master admins, they see every client.</p>
      </fieldset>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Saving" : values.id ? "Save" : "Create admin"}
        </button>
      </div>
    </form>
  );
}

export function NewAdmin({ clients }: { clients: Client[] }) {
  return (
    <Modal trigger="Add admin" triggerClass={BTN_PRIMARY} title="Add an admin">
      {(close) => <AdminForm clients={clients} onDone={close} />}
    </Modal>
  );
}

export function AdminControls({ clients, admin, self }: { clients: Client[]; admin: AdminValues & { id: string }; self: boolean }) {
  return (
    <span className="flex flex-wrap items-start justify-start gap-2 sm:justify-end">
      <Modal trigger="Edit" triggerClass={BTN} title={`Edit ${admin.name}`}>
        {(close) => <AdminForm clients={clients} values={admin} onDone={close} />}
      </Modal>
      <ActionButton action={resetAdminPassword.bind(null, admin.id)} confirm="New temporary password?" pendingLabel="Resetting">
        Reset password
      </ActionButton>
      {!self && (
        <ActionButton action={deleteAdmin.bind(null, admin.id)} confirm="Remove this admin?" className={BTN_DANGER} showResult={false}>
          Remove
        </ActionButton>
      )}
    </span>
  );
}

// Onboarding questions


type QuestionValues = { id?: string; label?: string; help?: string | null; type?: string; options?: string[]; required?: boolean; is_active?: boolean; sort_order?: number };

function QuestionForm({ values = {}, nextOrder = 0, onDone }: { values?: QuestionValues; nextOrder?: number; onDone?: () => void }) {
  const { state, run, pending } = useForm(saveQuestion, onDone);
  return (
    <form action={run} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <input type="hidden" name="sort_order" value={values.sort_order ?? nextOrder} />
      <Field label="Question">
        <input name="label" required defaultValue={values.label} className={INPUT} placeholder="What do you want this campaign to achieve?" />
      </Field>
      <Field label="Help text" hint="Optional, shown under the question">
        <input name="help" defaultValue={values.help ?? ""} className={INPUT} />
      </Field>
      <Field label="Answer type">
        <select name="type" defaultValue={values.type ?? "short_text"} className={`${INPUT} bg-bg-raised`}>
          {QUESTION_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Choices" hint="For multiple choice, checkboxes and dropdown: one per line">
        <textarea name="options" rows={4} defaultValue={(values.options ?? []).join("\n")} className={`${INPUT} resize-y`} />
      </Field>
      <div className="flex flex-wrap gap-6">
        <Toggle name="required" defaultChecked={values.required} label="Required" />
        <Toggle name="is_active" defaultChecked={values.is_active ?? true} label="In the form" />
      </div>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Saving" : values.id ? "Save question" : "Add question"}
        </button>
      </div>
    </form>
  );
}

export function NewQuestion({ nextOrder }: { nextOrder: number }) {
  return (
    <Modal trigger="Add question" triggerClass={BTN_PRIMARY} title="New question">
      {(close) => <QuestionForm nextOrder={nextOrder} onDone={close} />}
    </Modal>
  );
}

type Q = { id: string; label: string; help: string | null; type: string; options: string[]; required: boolean; is_active: boolean; sort_order: number };

export function QuestionControls({ q, prev, next }: { q: Q; prev?: Q; next?: Q }) {
  const strip = ({ id, label, help, type, options, required, is_active }: Q) => ({ id, label, help, type, options, required, is_active });
  return (
    <span className="flex flex-wrap items-start justify-start gap-2 sm:justify-end">
      {prev && (
        <ActionButton
          action={async () => {
            await moveQuestion(strip(prev), q.sort_order);
            return moveQuestion(strip(q), prev.sort_order === q.sort_order ? q.sort_order - 1 : prev.sort_order);
          }}
          showResult={false}
          className={BTN}
        >
          ↑
        </ActionButton>
      )}
      {next && (
        <ActionButton
          action={async () => {
            await moveQuestion(strip(next), q.sort_order);
            return moveQuestion(strip(q), next.sort_order === q.sort_order ? q.sort_order + 1 : next.sort_order);
          }}
          showResult={false}
          className={BTN}
        >
          ↓
        </ActionButton>
      )}
      <Modal trigger="Edit" triggerClass={BTN} title="Edit question">
        {(close) => <QuestionForm values={q} onDone={close} />}
      </Modal>
      <ActionButton action={deleteQuestion.bind(null, q.id)} confirm="Delete it?" className={BTN_DANGER} showResult={false}>
        Delete
      </ActionButton>
    </span>
  );
}
