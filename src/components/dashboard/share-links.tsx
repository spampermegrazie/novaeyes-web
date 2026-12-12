"use client";

import { useActionState, useState, useTransition } from "react";
import { Field, Modal, Notice, Toggle } from "./forms";
import { BTN, BTN_DANGER, BTN_PRIMARY, INPUT } from "./styles";
import { TILE } from "./styles";

// Read-only links to a client's dashboard: make one (who it's for, how long, with or without spend),
// copy it, see whether it was opened, turn it off. Used in the client portal and in the admin workspace.

type State = { ok?: boolean; error?: string; message?: string; secret?: string };
type Link = {
  id: string;
  token: string;
  label: string | null;
  show_money: boolean;
  created_by: string | null;
  created_at: string;
  expires_at: string;
  last_viewed_at: string | null;
  view_count: number;
};

const DAYS = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function since(iso: string, now: number) {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function NewLinkForm({ create, subject }: { create: (prev: State, form: FormData) => Promise<State>; subject: string }) {
  const [state, run, pending] = useActionState<State, FormData>(create, {});
  if (state.ok && state.secret) return <Created url={state.secret} />;
  return (
    <form action={run} className="space-y-6">
      <Field label="Who it's for" hint="Only you see this, to tell your links apart.">
        <input name="label" maxLength={80} className={INPUT} placeholder="Management" autoComplete="off" />
      </Field>
      <fieldset>
        <legend className="font-display text-[12px] font-semibold text-muted">Works for</legend>
        <div className="mt-3 inline-flex rounded-full bg-white/[0.035] p-1 ring-1 ring-white/[0.05] ring-inset">
          {DAYS.map((d) => (
            <label key={d.days} className="cursor-pointer">
              <input type="radio" name="days" value={d.days} defaultChecked={d.days === 30} className="peer sr-only" />
              <span className="block rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-muted transition-colors peer-checked:bg-white/[0.11] peer-checked:text-fg peer-focus-visible:ring-2 peer-focus-visible:ring-accent/60 hover:text-fg">
                {d.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Toggle name="show_money" defaultChecked label="Show spend and CPM" />
      <p className="text-[13px] text-muted">Anyone with the link sees {subject}: views, clips, top clips and campaigns. They can&rsquo;t change anything.</p>
      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Creating" : "Create link"}
        </button>
      </div>
    </form>
  );
}

function Created({ url }: { url: string }) {
  return (
    <div className="space-y-5">
      <p className="text-[15px]">Link ready. Anyone with it sees the dashboard read only, without signing in.</p>
      <input
        readOnly
        value={url}
        aria-label="Share link"
        onFocus={(e) => e.currentTarget.select()}
        className="w-full truncate rounded-xl bg-black/40 px-3.5 py-2.5 font-mono text-[13px] text-fg ring-1 ring-white/[0.08] outline-none ring-inset focus:ring-accent/60"
      />
      <div className="flex flex-wrap justify-end gap-2">
        <a href={url} target="_blank" rel="noreferrer" className={BTN}>
          Open
        </a>
        <CopyLink url={url} primary />
      </div>
    </div>
  );
}

function CopyLink({ url, primary = false }: { url: string; primary?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={primary ? BTN_PRIMARY : BTN}
      onClick={() =>
        navigator.clipboard?.writeText(url).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        })
      }
    >
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

function TurnOff({ id, revoke, expired = false }: { id: string; revoke: (id: string) => Promise<State>; expired?: boolean }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (asking)
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">{expired ? "Remove it from the list?" : "It stops working right away."}</span>
        <button
          type="button"
          className={BTN_DANGER}
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await revoke(id);
              if (r.error) setError(r.error);
              setAsking(false);
            })
          }
        >
          {pending ? "Working" : expired ? "Remove" : "Turn off"}
        </button>
        <button type="button" className={BTN} onClick={() => setAsking(false)}>
          Keep
        </button>
      </span>
    );
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" className={BTN} onClick={() => setAsking(true)}>
        {expired ? "Remove" : "Turn off"}
      </button>
      {error && <span className="text-xs text-red-300">{error}</span>}
    </span>
  );
}

export function ShareLinks({
  links,
  origin,
  now,
  create,
  revoke,
  subject = "this dashboard",
}: {
  links: Link[];
  origin: string;
  now: number;
  create: (prev: State, form: FormData) => Promise<State>;
  revoke: (id: string) => Promise<State>;
  /** What the link opens, in the form's note: your dashboard, this client's dashboard. */
  subject?: string;
}) {
  const live = links.filter((l) => new Date(l.expires_at).getTime() > now);
  const expired = links.filter((l) => new Date(l.expires_at).getTime() <= now);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-[15px] text-muted">
          A link opens {subject} read only, no sign-in needed. It stops working when it expires or when you turn it off.
        </p>
        <Modal trigger="New share link" triggerClass={BTN_PRIMARY} title="New share link">
          {() => <NewLinkForm create={create} subject={subject} />}
        </Modal>
      </div>

      {links.length === 0 ? (
        <div className={`${TILE} px-6 py-12 text-center text-[15px] text-muted`}>No share links yet.</div>
      ) : (
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          {[...live, ...expired].map((l) => {
            const over = new Date(l.expires_at).getTime() <= now;
            const url = `${origin}/app/share/${l.token}`;
            return (
              <li key={l.id} className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6 ${over ? "opacity-60" : ""}`}>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[15px] font-semibold">{l.label || "Share link"}</span>
                    <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-muted">{l.show_money ? "With spend" : "Views only"}</span>
                  </span>
                  <span className="mt-1 block text-[13px] text-muted">
                    {over ? `Expired ${date(l.expires_at)}` : `Works until ${date(l.expires_at)}`}
                    {", "}
                    {l.view_count > 0 && l.last_viewed_at
                      ? `opened ${l.view_count} time${l.view_count === 1 ? "" : "s"}, last ${since(l.last_viewed_at, now)}`
                      : "not opened yet"}
                    {l.created_by && `, made by ${l.created_by === "Client" ? "your team" : l.created_by}`}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {!over && <CopyLink url={url} />}
                  {!over && (
                    <a href={url} target="_blank" rel="noreferrer" className={BTN}>
                      Open
                    </a>
                  )}
                  <TurnOff id={l.id} revoke={revoke} expired={over} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
