import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { LeadStage } from "@/components/dashboard/lead-stage";
import { PillLinks } from "@/components/dashboard/pill-links";
import { BTN, TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle, Tile } from "@/components/dashboard/ui";
import { listLeads, type Lead } from "@/lib/dashboard/admin-data";
import { byEntry, bySource, funnel, inRange, insights, pctText, RANGES, todos, type Range, type Todo } from "@/lib/dashboard/crm";
import { askedFor, bookingAnswers, estimateShown, LEAD_STAGES, marketingLabel, nicheLabel, sourceOf } from "@/lib/dashboard/leads";

export const metadata: Metadata = { title: "Leads" };
export const instant = false;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

export default async function LeadsPage({ searchParams }: PageProps<"/app/admin/leads">) {
  await connection();
  const sp = await searchParams;
  const range: Range = sp.range === "30" || sp.range === "all" ? sp.range : "90";
  const stage = typeof sp.stage === "string" && LEAD_STAGES.some((s) => s.id === sp.stage) ? sp.stage : "";

  const all = await listLeads();
  const period = inRange(all, range);
  const f = funnel(period);
  const sources = bySource(period);
  const entries = byEntry(period);
  const tasks = todos(all);
  const reading = insights(f, sources);
  const shown = stage ? all.filter((l) => l.stage === stage) : all;
  const query = { range: sp.range as string | undefined, stage: stage || undefined };

  return (
    <div className="space-y-10">
      <PageTitle
        title="Leads"
        muted="Your pipeline: what needs doing, how leads turn into calls and clients, and every lead."
        aside={
          all.length > 0 ? (
            <a href="/app/admin/leads/export" download className={BTN}>
              Export CSV
            </a>
          ) : undefined
        }
      />

      {all.length === 0 ? (
        <Empty>No leads yet. They show up here the moment someone unlocks an estimate, sends a question or books a call on the website.</Empty>
      ) : (
        <>
          <Tile title="To do" action={<span className="text-[13px] text-muted">{tasks.length ? `${tasks.length} ${tasks.length === 1 ? "item" : "items"}` : "All clear"}</span>}>
            {tasks.length === 0 ? (
              <p className="mt-4 text-[15px] text-muted">Nothing waiting on you. Every lead has a next step.</p>
            ) : (
              <ul className="mt-5 divide-y divide-white/[0.05]">
                {tasks.map((t) => (
                  <TodoRow key={t.id} t={t} />
                ))}
              </ul>
            )}
          </Tile>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[15px] font-semibold">How leads convert</h2>
              <PillLinks label="Period" param="range" value={range} options={RANGES} basePath="/app/admin/leads" query={query} />
            </div>
            <div className={`${TILE} p-6 sm:p-7`}>
              <ol className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
                <Step label="Leads" value={f.leads} of={f.leads} />
                <Step label="Booked a call" value={f.booked} of={f.leads} rate={f.rates.book} rateLabel="of leads" />
                <Step label="Showed up" value={f.showed} of={f.leads} rate={f.rates.show} rateLabel="of calls with an outcome" />
                <Step label="Won" value={f.won} of={f.leads} rate={f.rates.win} rateLabel="of calls attended" accent />
              </ol>
              <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/[0.05] pt-5 text-[14px]">
                <div className="flex gap-2">
                  <dt className="text-muted">Lead to client</dt>
                  <dd className="font-display font-semibold tabular-nums">{pctText(f.rates.overall)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">No-show rate</dt>
                  <dd className="font-display font-semibold tabular-nums">{pctText(f.rates.noShow)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">Open deals</dt>
                  <dd className="font-display font-semibold tabular-nums">{f.open}</dd>
                </div>
              </dl>
              {reading.length > 0 && (
                <ul className="mt-5 space-y-2 text-[14px] leading-relaxed text-fg/85">
                  {reading.map((r) => (
                    <li key={r} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              <BreakdownTile
                title="Where they come from"
                head={["Source", "Leads", "Booked", "Rate"]}
                rows={sources.slice(0, 8).map((s) => [s.source, s.leads, s.booked, pctText(s.bookRate)])}
              />
              <BreakdownTile
                title="How they got in touch"
                head={["Entry", "Leads", "Booked", "Rate"]}
                rows={entries.map((e) => [e.entry, e.leads, e.booked, pctText(e.bookRate)])}
              />
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[15px] font-semibold">Every lead</h2>
              <PillLinks
                label="Stage"
                param="stage"
                value={stage}
                options={[{ id: "", label: "All", count: all.length }, ...LEAD_STAGES.map((s) => ({ id: s.id, label: s.label, count: all.filter((l) => l.stage === s.id).length }))]}
                basePath="/app/admin/leads"
                query={query}
              />
            </div>
            {shown.length === 0 ? (
              <Empty>No leads in this stage.</Empty>
            ) : (
              <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
                <li aria-hidden className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_9rem] gap-4 px-5 pt-4 pb-1 font-display text-[12px] font-semibold text-muted lg:grid">
                  <span>Lead</span>
                  <span>What they asked for</span>
                  <span>Came from</span>
                  <span>When</span>
                  <span>Stage</span>
                </li>
                {shown.map((l) => (
                  <LeadRow key={l.id} l={l} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function TodoRow({ t }: { t: Todo }) {
  const dot = t.tone === "urgent" ? "bg-amber-400 shadow-[0_0_10px_rgb(251_191_36/0.6)]" : t.tone === "do" ? "bg-accent" : "bg-white/40";
  return (
    <li className="grid gap-3 py-4 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
      <div className="flex gap-3">
        <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dot}`} />
        <div className="min-w-0">
          <p className="font-display text-[15px] font-semibold">{t.title}</p>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">{t.detail}</p>
        </div>
      </div>
      <ul className="flex flex-wrap content-start gap-2 pl-5 lg:justify-end lg:pl-0">
        {t.leads.slice(0, 5).map((l) => (
          <li key={l.id}>
            <Link
              href={`/app/admin/leads/${l.id}`}
              className="inline-flex max-w-[16rem] items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1.5 text-[13px] text-fg transition-colors hover:bg-white/[0.11]"
            >
              <span className="truncate">{l.name || l.company}</span>
              {l.booked_for && t.id.startsWith("calls") && <span className="shrink-0 text-muted tabular-nums">{when(l.booked_for)}</span>}
            </Link>
          </li>
        ))}
        {t.leads.length > 5 && <li className="px-2 py-1.5 text-[13px] text-muted">+{t.leads.length - 5} more</li>}
      </ul>
    </li>
  );
}

function Step({ label, value, of, rate, rateLabel, accent }: { label: string; value: number; of: number; rate?: number | null; rateLabel?: string; accent?: boolean }) {
  const width = of > 0 ? Math.max(value > 0 ? 4 : 0, Math.round((value / of) * 100)) : 0;
  return (
    <li className="min-w-0">
      <p className="font-display text-[13px] font-semibold text-muted">{label}</p>
      <p className="mt-2 font-display text-[2rem] leading-none font-bold tracking-[-0.03em] tabular-nums">{value}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]" role="img" aria-label={`${label}: ${value} of ${of} leads`}>
        <div className={`h-full rounded-full ${accent ? "bg-accent shadow-[0_0_10px_rgb(var(--glow)/0.6)]" : "bg-accent/70"}`} style={{ width: `${width}%` }} />
      </div>
      {rateLabel && (
        <p className="mt-2 text-[13px] text-muted">
          <span className="font-display font-semibold text-fg tabular-nums">{pctText(rate ?? null)}</span> {rateLabel}
        </p>
      )}
    </li>
  );
}

function BreakdownTile({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <Tile title={title}>
      <table className="mt-4 w-full table-fixed text-[14px]">
        <thead>
          <tr className="text-left font-display text-[12px] font-semibold text-muted">
            {head.map((h, i) => (
              <th key={h} scope="col" className={`pb-2 font-semibold ${i > 0 ? "w-[17%] text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {rows.map((r) => (
            <tr key={String(r[0])}>
              {r.map((c, i) => (
                <td key={i} className={`py-2.5 ${i === 0 ? "max-w-0 truncate pr-4" : "text-right whitespace-nowrap tabular-nums"} ${i === r.length - 1 ? "font-display font-semibold" : i > 0 ? "text-muted" : ""}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Tile>
  );
}

function LeadRow({ l }: { l: Lead }) {
  return (
    <li className="grid grid-cols-1 gap-3 px-5 py-4 text-sm lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_9rem] lg:items-center lg:gap-4">
      <span className="min-w-0">
        <Link href={`/app/admin/leads/${l.id}`} className="block truncate font-display font-semibold hover:text-accent">
          {l.company}
        </Link>
        {l.name && l.name !== l.company && <span className="block truncate text-fg/80">{l.name}</span>}
        <a href={`mailto:${l.email}`} className="block truncate text-muted hover:text-fg">
          {l.email}
        </a>
        {l.newsletter_consent && <span className="mt-1 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[11px] text-accent" title={marketingLabel(l)}>Marketing ok</span>}
      </span>
      <span className="min-w-0">
        {l.booked_for && (
          <span className="block">
            <span className="text-accent">Call</span> {when(l.booked_for)}
            {bookingAnswers(l) && (
              <span className="block truncate text-muted" title={bookingAnswers(l)}>
                {bookingAnswers(l)}
              </span>
            )}
          </span>
        )}
        {l.inquiry?.message && (
          <span className={`block ${l.booked_for ? "mt-1" : ""}`}>
            <span className="text-accent">Question</span>
            {l.inquiry.budget && <span className="text-muted">, {l.inquiry.budget}</span>}
            <span className="line-clamp-2 text-muted" title={l.inquiry.message}>
              {l.inquiry.message}
            </span>
          </span>
        )}
        {l.estimate_input && (
          <span className={`block ${l.booked_for || l.inquiry?.message ? "mt-1" : ""}`}>
            {askedFor(l)}
            {nicheLabel(l) && <span className="text-muted">, {nicheLabel(l)}</span>}
            <span className="block text-muted">Shown {estimateShown(l)}</span>
          </span>
        )}
      </span>
      <span className="min-w-0 truncate text-muted" title={sourceOf(l)}>
        {sourceOf(l)}
      </span>
      <span className="text-muted tabular-nums">{when(l.created_at)}</span>
      <span>
        <LeadStage id={l.id} stage={l.stage} label={`Stage for ${l.company}`} />
      </span>
    </li>
  );
}
