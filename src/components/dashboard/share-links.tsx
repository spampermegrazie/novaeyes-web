"use client";

import { useActionState, useState, useTransition } from "react";
import { Field, Modal, Notice } from "./forms";
import { BTN, BTN_DANGER, BTN_PRIMARY, INPUT, TILE } from "./styles";
import { ALL_SECTIONS, describeSettings, SHARE_GROUPS, type ShareSection, type ShareSettings } from "@/lib/dashboard/share-sections";

// Read-only links to a client's dashboard, built section by section: what shows (every part of the
// page), which campaigns, which range and whether the viewer may switch it, a heading and a note.
// Copy, open, edit, renew or turn off any link. Used in the client portal and the admin workspace.

type State = { ok?: boolean; error?: string; message?: string; secret?: string };
type Link = {
  id: string;
  token: string;
  label: string | null;
  show_money: boolean;
  settings: ShareSettings | null;
  created_by: string | null;
  created_at: string;
  expires_at: string;
  last_viewed_at: string | null;
  view_count: number;
};
type Campaign = { id: string; name: string; is_active: boolean };
type FormAction = (prev: State, form: FormData) => Promise<State>;

const RANGES = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "all", label: "All time" },
] as const;
const MONEY: ShareSection[] = ["spend", "cpm", "target"];
const PRESETS: { label: string; sections: ShareSection[] }[] = [
  { label: "Everything", sections: ALL_SECTIONS },
  { label: "Without money", sections: ALL_SECTIONS.filter((s) => !MONEY.includes(s)) },
  { label: "Headline only", sections: ["views", "mix", "clips", "pending"] },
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

/** A row of pill options as radio buttons: controlled with value, or left to the form with defaultValue. */
function Pills({
  name,
  options,
  value,
  defaultValue,
  onChange,
}: {
  name: string;
  options: readonly { id: string; label: string }[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <div className="inline-flex flex-wrap rounded-[1.25rem] bg-white/[0.035] p-1 ring-1 ring-white/[0.05] ring-inset">
      {options.map((o) => (
        <label key={o.id} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            value={o.id}
            {...(value !== undefined ? { checked: value === o.id, onChange: () => onChange?.(o.id) } : { defaultChecked: defaultValue === o.id })}
            className="peer sr-only"
          />
          <span className="block rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-muted transition-colors peer-checked:bg-white/[0.11] peer-checked:text-fg peer-focus-visible:ring-2 peer-focus-visible:ring-accent/60 hover:text-fg">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

function Check({
  name,
  value,
  checked,
  disabled,
  onChange,
  label,
  hint,
}: {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className={`flex items-start gap-3 rounded-xl px-2 py-2 transition-colors ${disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:bg-white/[0.03]"}`}>
      <input type="checkbox" name={name} value={value} checked={checked && !disabled} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="mt-0.5 flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center rounded-md bg-white/[0.08] ring-1 ring-white/[0.12] ring-inset transition-colors peer-checked:bg-accent peer-checked:ring-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/60 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 6.2 5 8.5l4.5-5" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block text-[14px]">{label}</span>
        {hint && <span className="block text-[12px] text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function LinkForm({
  action,
  campaigns,
  link,
  subject,
  defaultTitle,
  now,
}: {
  action: FormAction;
  campaigns: Campaign[];
  link?: Link;
  subject: string;
  defaultTitle: string;
  now: number;
}) {
  const [state, run, pending] = useActionState<State, FormData>(action, {});
  const initial = link?.settings ?? null;
  const [sections, setSections] = useState<Set<ShareSection>>(() => new Set(initial?.sections ?? (link && !link.show_money ? PRESETS[1].sections : ALL_SECTIONS)));
  const [mode, setMode] = useState(initial?.campaign_ids ? "some" : "all");
  const [picked, setPicked] = useState<Set<string>>(() => new Set(initial?.campaign_ids ?? []));
  const [range, setRange] = useState<string>(initial?.range ?? "all");
  const [allowRange, setAllowRange] = useState(initial?.allow_range ?? true);

  if (state.ok && state.secret) return <Created url={state.secret} />;
  if (state.ok) return <Notice state={state} />;

  const toggle = (id: ShareSection, on: boolean) =>
    setSections((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const isPreset = (p: ShareSection[]) => p.length === sections.size && p.every((s) => sections.has(s));
  const expired = link ? new Date(link.expires_at).getTime() <= now : false;

  return (
    <form action={run} className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Who it's for" hint="Only you see this.">
          <input name="label" maxLength={80} defaultValue={link?.label ?? ""} className={INPUT} placeholder="Management" autoComplete="off" />
        </Field>
        <Field label="Heading on the page" hint="Leave empty to show the name.">
          <input name="title" maxLength={80} defaultValue={initial?.title ?? ""} className={INPUT} placeholder={defaultTitle} autoComplete="off" />
        </Field>
      </div>
      <Field label="Note for the viewer" hint="Optional, shown under the heading.">
        <textarea name="note" maxLength={400} rows={2} defaultValue={initial?.note ?? ""} className={`${INPUT} resize-none`} placeholder="Results from fight week, updated live." />
      </Field>

      <fieldset>
        <legend className="font-display text-[12px] font-semibold text-muted">{link ? "Works until" : "Works for"}</legend>
        <div className="mt-3">
          {link ? (
            <Pills
              name="days"
              defaultValue={expired ? "30" : ""}
              options={[
                ...(expired ? [] : [{ id: "", label: `Keep, ${date(link.expires_at)}` }]),
                { id: "7", label: "7 days from now" },
                { id: "30", label: "30 days" },
                { id: "90", label: "90 days" },
              ]}
            />
          ) : (
            <Pills
              name="days"
              defaultValue="30"
              options={[
                { id: "7", label: "7 days" },
                { id: "30", label: "30 days" },
                { id: "90", label: "90 days" },
              ]}
            />
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-display text-[12px] font-semibold text-muted">Campaigns</legend>
        <div className="mt-3">
          <Pills
            name="campaign_mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: "all", label: "All campaigns" },
              { id: "some", label: "Pick campaigns" },
            ]}
          />
        </div>
        {mode === "some" && (
          <div className="mt-3 grid gap-0.5 sm:grid-cols-2">
            {campaigns.length === 0 && <p className="text-[13px] text-muted">No campaigns yet.</p>}
            {campaigns.map((c) => (
              <Check
                key={c.id}
                name="campaign_ids"
                value={c.id}
                checked={picked.has(c.id)}
                onChange={(on) =>
                  setPicked((prev) => {
                    const next = new Set(prev);
                    if (on) next.add(c.id);
                    else next.delete(c.id);
                    return next;
                  })
                }
                label={c.name}
                hint={c.is_active ? "Live" : "Ended"}
              />
            ))}
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="font-display text-[12px] font-semibold text-muted">Date range</legend>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Pills name="range" value={range} onChange={setRange} options={RANGES} />
          <label className="flex cursor-pointer items-center gap-3 text-[14px] select-none">
            <input type="checkbox" name="allow_range" checked={allowRange} onChange={(e) => setAllowRange(e.target.checked)} className="peer sr-only" />
            <span
              aria-hidden
              className="relative h-[1.375rem] w-[2.375rem] shrink-0 rounded-full bg-white/[0.14] transition-colors peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 after:absolute after:top-0.5 after:left-0.5 after:h-[1.125rem] after:w-[1.125rem] after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgb(0_0_0/0.4)] after:transition-[translate] peer-checked:after:translate-x-4"
            />
            Let them switch it
          </label>
        </div>
      </fieldset>

      <fieldset>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <legend className="font-display text-[12px] font-semibold text-muted">What they see</legend>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setSections(new Set(p.sections))}
                className={`rounded-full px-3 py-1 font-display text-[12px] font-semibold ring-1 ring-inset transition-colors ${isPreset(p.sections) ? "bg-accent/15 text-fg ring-accent/40" : "text-muted ring-white/[0.08] hover:text-fg"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {SHARE_GROUPS.map((g) => (
            <div key={g.title}>
              <p className="px-2 font-display text-[12px] font-semibold text-muted/80">{g.title}</p>
              <div className="mt-1">
                {g.items.map((it) => {
                  const needs = "needs" in it ? (it.needs as ShareSection) : null;
                  return (
                    <Check
                      key={it.id}
                      name="sections"
                      value={it.id}
                      checked={sections.has(it.id)}
                      disabled={needs ? !sections.has(needs) : false}
                      onChange={(on) => toggle(it.id, on)}
                      label={it.label}
                      hint={it.hint}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-muted">
          They see {subject} read only. Anything left off is never sent to their browser{sections.has("spend") || sections.has("cpm") ? "" : ", money included"}.
        </p>
      </fieldset>

      <Notice state={state} />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? (link ? "Saving" : "Creating") : link ? "Save changes" : "Create link"}
        </button>
      </div>
    </form>
  );
}

function Created({ url }: { url: string }) {
  return (
    <div className="space-y-5">
      <p className="text-[15px]">Link ready. Anyone with it sees what you picked, read only, without signing in.</p>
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

/** The button that opens the builder for a new link, for pages that put it next to their title. */
export function NewShareLink({ create, campaigns, subject, defaultTitle, now }: { create: FormAction; campaigns: Campaign[]; subject: string; defaultTitle: string; now: number }) {
  return (
    <Modal trigger="New share link" triggerClass={BTN_PRIMARY} title="New share link" wide>
      {() => <LinkForm action={create} campaigns={campaigns} subject={subject} defaultTitle={defaultTitle} now={now} />}
    </Modal>
  );
}

export function ShareLinks({
  links,
  campaigns,
  origin,
  now,
  create,
  update,
  revoke,
  subject = "this dashboard",
  defaultTitle,
  intro = true,
}: {
  links: Link[];
  campaigns: Campaign[];
  origin: string;
  now: number;
  create: FormAction;
  update: (id: string, prev: State, form: FormData) => Promise<State>;
  revoke: (id: string) => Promise<State>;
  /** What the link opens, in the form's note: your dashboard, this client's dashboard. */
  subject?: string;
  /** The heading a link shows when none is set (the client's name). */
  defaultTitle: string;
  /** Off when the page title already explains links and holds the New share link button. */
  intro?: boolean;
}) {
  const live = links.filter((l) => new Date(l.expires_at).getTime() > now);
  const expired = links.filter((l) => new Date(l.expires_at).getTime() <= now);

  return (
    <div className="space-y-6">
      {intro && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-[15px] text-muted">
            A link opens {subject} read only, no sign-in needed, showing only what you pick. It stops working when it expires or when you turn it off.
          </p>
          <div className="shrink-0">
            <NewShareLink create={create} campaigns={campaigns} subject={subject} defaultTitle={defaultTitle} now={now} />
          </div>
        </div>
      )}

      {links.length === 0 ? (
        <div className={`${TILE} px-6 py-12 text-center text-[15px] text-muted`}>No share links yet.</div>
      ) : (
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          {[...live, ...expired].map((l) => {
            const over = new Date(l.expires_at).getTime() <= now;
            const url = `${origin}/app/share/${l.token}`;
            return (
              <li key={l.id} className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6 ${over ? "opacity-70" : ""}`}>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[15px] font-semibold">{l.label || "Share link"}</span>
                    <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-muted">{describeSettings(l.settings, l.show_money, campaigns.length)}</span>
                  </span>
                  <span className="mt-1 block text-[13px] text-muted">
                    {over ? `Expired ${date(l.expires_at)}` : `Works until ${date(l.expires_at)}`}
                    {", "}
                    {l.view_count > 0 && l.last_viewed_at ? `opened ${l.view_count} time${l.view_count === 1 ? "" : "s"}, last ${since(l.last_viewed_at, now)}` : "not opened yet"}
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
                  <Modal trigger={over ? "Renew" : "Edit"} triggerClass={BTN} title={over ? "Renew share link" : "Edit share link"} wide>
                    {() => <LinkForm action={update.bind(null, l.id)} campaigns={campaigns} link={l} subject={subject} defaultTitle={defaultTitle} now={now} />}
                  </Modal>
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
