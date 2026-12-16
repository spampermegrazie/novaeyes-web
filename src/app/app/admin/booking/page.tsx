import type { Metadata } from "next";
import { connection } from "next/server";
import { AddBlackout, CopyToCal, RemoveBlackout } from "@/components/dashboard/booking-forms";
import { TILE } from "@/components/dashboard/styles";
import { Empty, Label, PageTitle } from "@/components/dashboard/ui";
import { listBlackouts, type BlackoutRow } from "@/lib/dashboard/admin-data";
import { OWNER_TZ } from "@/lib/blackouts";
import { getCalEvent } from "@/lib/cal";
import { calAccount } from "@/lib/cal-admin";
import { todayIn } from "@/lib/booking";

export const metadata: Metadata = { title: "Booking" };
export const instant = false;

const day = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const span = (b: BlackoutRow) => (Date.parse(b.end_date) - Date.parse(b.start_date)) / 86400000 + 1;

function Row({ b, past = false, sync = false }: { b: BlackoutRow; past?: boolean; sync?: boolean }) {
  const n = span(b);
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm">
      <span className="min-w-0">
        <span className={`block font-display font-semibold ${past ? "text-muted" : ""}`}>
          {b.start_date === b.end_date ? day(b.start_date) : `${day(b.start_date)} to ${day(b.end_date)}`}
        </span>
        <span className="block text-muted">
          {n === 1 ? "1 day" : `${n} days`}
          {b.label ? `, ${b.label}` : ""}
          {b.cal_ooo_id ? <span className="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] text-accent">Also closed in Cal</span> : null}
        </span>
      </span>
      {!past && (
        <span className="flex flex-wrap items-center gap-2">
          {sync && !b.cal_ooo_id && <CopyToCal id={b.id} start={b.start_date} end={b.end_date} label={b.label} />}
          <RemoveBlackout id={b.id} calOooId={b.cal_ooo_id} />
        </span>
      )}
    </li>
  );
}

export default async function BookingPage() {
  await connection();
  const [blackouts, event, account] = await Promise.all([listBlackouts(), getCalEvent(), calAccount()]);
  const sync = account.ok;
  const today = todayIn(OWNER_TZ).key;
  const upcoming = blackouts.filter((b) => b.end_date >= today);
  const past = blackouts.filter((b) => b.end_date < today).slice(-8).reverse();

  return (
    <div className="space-y-12">
      <PageTitle title="Booking" muted="Close days on the booking calendar: holidays, travel, anything. Days are in Rome time." />

      <p className={`${TILE} flex flex-wrap items-center gap-3 px-5 py-4 text-sm`}>
        <span aria-hidden className={`h-2 w-2 rounded-full ${sync ? "bg-emerald-400" : "bg-amber-400"}`} />
        {account.ok ? (
          <span>
            Cal sync is on, as {account.username}. Closed days also block Cal&apos;s own booking link.
          </span>
        ) : (
          <span className="text-muted">
            Cal sync is off: closed days only apply to the website calendar. {account.message}
          </span>
        )}
      </p>

      <section className={`${TILE} p-6 sm:p-8`}>
        <Label>Close days</Label>
        <div className="mt-6">
          <AddBlackout today={today} />
        </div>
      </section>

      <section className="space-y-4">
        <Label>Closed</Label>
        {upcoming.length === 0 ? (
          <Empty>No closed days coming up. Every open slot in Cal shows on the website.</Empty>
        ) : (
          <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
            {upcoming.map((b) => (
              <Row key={b.id} b={b} sync={sync} />
            ))}
          </ul>
        )}
        {past.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer text-muted hover:text-fg">Past closed days</summary>
            <ul className={`${TILE} mt-3 divide-y divide-white/[0.05] overflow-hidden`}>
              {past.map((b) => (
                <Row key={b.id} b={b} past />
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className={`${TILE} p-6 text-sm sm:p-8`}>
        <Label>Set in Cal</Label>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Weekly hours, minimum notice, buffers and the questions live in Cal, and the website follows them within a few minutes.
        </p>
        {event ? (
          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted">Call</dt>
              <dd className="mt-1 font-display font-semibold">
                {event.length} minutes, {event.location}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Email code before booking</dt>
              <dd className="mt-1 font-display font-semibold">{event.verifyEmail ? "On, one extra step" : "Off"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Questions</dt>
              <dd className="mt-1 font-display font-semibold">{event.fields.map((f) => f.label).join(", ") || "None"}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-6 text-amber-300">Cal is not reachable right now, so the calendar on the website shows an email fallback.</p>
        )}
        <a href={`https://app.cal.com/event-types/${event?.id ?? ""}`} target="_blank" rel="noopener" className="mt-6 inline-block text-accent hover:underline">
          Open the event in Cal
        </a>
      </section>
    </div>
  );
}
