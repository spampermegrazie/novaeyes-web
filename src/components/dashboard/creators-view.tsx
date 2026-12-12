import { AutoForm } from "@/components/dashboard/auto-form";
import { CreatorTable } from "@/components/dashboard/creator-table";
import { Metric } from "@/components/dashboard/overview-tiles";
import { RangeSwitch } from "@/components/dashboard/range-switch";
import { TILE } from "@/components/dashboard/styles";
import { Empty } from "@/components/dashboard/ui";
import { Odometer } from "@/components/ui/odometer";
import { getCreators, getReview, type ReviewStats } from "@/lib/dashboard/creators";
import { getCurrencySymbols, parseRange, rangeStart } from "@/lib/dashboard/data";
import { duration } from "@/lib/dashboard/duration";
import { requestTime } from "@/lib/dashboard/range";
import { compact, full, pct } from "@/lib/dashboard/format";

// Creators and review time for one scope: every client (the Creators page), one client (its Creators
// tab) or one campaign. Review health on top, then every creator, sortable.

const SELECT = "h-10 max-w-[15rem] rounded-full bg-white/[0.035] pr-3 pl-4 font-display text-[13px] font-semibold ring-1 ring-inset ring-white/[0.05] outline-none focus:ring-accent/60";
const AGE = [
  { key: "day", label: "Under a day", cls: "bg-accent" },
  { key: "days3", label: "1 to 3 days", cls: "bg-[#9fd3ff]" },
  { key: "week", label: "3 to 7 days", cls: "bg-amber-300" },
  { key: "older", label: "Over a week", cls: "bg-red-400" },
] as const;

const short = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function ReviewHealth({ r, now }: { r: ReviewStats; now: number }) {
  const decided = r.approved + r.rejected;
  const waitTotal = r.waiting_by_age.day + r.waiting_by_age.days3 + r.waiting_by_age.week + r.waiting_by_age.older;
  const oldest = r.oldest_waiting_at ? (now - new Date(r.oldest_waiting_at).getTime()) / 36e5 : null;
  const maxWeek = Math.max(1, ...r.weekly.map((w) => w.median_hours));
  const weeks = r.weekly.slice(-12);
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Metric label="Review time" value={duration(r.median_hours)} sub={r.p90_hours !== null ? `Median. 9 in 10 within ${duration(r.p90_hours)}` : "No reviews in this range"} />
      <Metric label="Reviewed within a day" value={r.reviewed > 0 ? `${pct(r.within_day, r.reviewed)}%` : "n/a"} sub={`${full(r.reviewed)} reviewed in this range`} />
      <Metric label="Approval rate" value={decided > 0 ? `${pct(r.approved, decided)}%` : "n/a"} sub={`${full(r.approved)} approved, ${full(r.rejected)} rejected`} />
      <Metric
        label="Waiting for review"
        value={full(r.waiting)}
        sub={r.waiting > 0 ? `${compact(r.waiting_views)} views, oldest ${duration(oldest)} old` : "Nothing waiting in live campaigns"}
      />

      <section className={`${TILE} col-span-2 flex min-w-0 flex-col p-6 sm:p-7`}>
        <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Waiting, by age</h3>
        <p className="mt-1 text-[13px] text-muted">Clips in live campaigns not reviewed yet, by how long since they were submitted.</p>
        {waitTotal === 0 ? (
          <p className="mt-6 text-[14px] text-muted">Nothing waiting.</p>
        ) : (
          <>
            <div className="mt-6 flex h-2 gap-0.5 overflow-hidden rounded-full">
              {AGE.map((a) =>
                r.waiting_by_age[a.key] > 0 ? <div key={a.key} className={`${a.cls} transition-[width] duration-700`} style={{ width: `${(r.waiting_by_age[a.key] / waitTotal) * 100}%` }} /> : null,
              )}
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {AGE.map((a) => (
                <li key={a.key} className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <span aria-hidden className={`h-2 w-2 rounded-full ${a.cls}`} />
                    {a.label}
                  </span>
                  <Odometer value={full(r.waiting_by_age[a.key])} className={`font-display font-semibold ${a.key === "older" && r.waiting_by_age.older > 0 ? "text-red-300" : ""}`} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={`${TILE} col-span-2 flex min-w-0 flex-col p-6 sm:p-7`}>
        <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Review time, week by week</h3>
        <p className="mt-1 text-[13px] text-muted">Median time from submission to review, for the clips reviewed each week.</p>
        {weeks.length === 0 ? (
          <p className="mt-6 text-[14px] text-muted">No reviews with a time in this range.</p>
        ) : (
          <>
            <div className="mt-6 flex h-32 items-end gap-1.5">
              {weeks.map((w, i) => (
                <div key={w.week} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div
                    className={`rounded-t-md transition-colors ${w.median_hours > 72 ? "bg-amber-300/80 group-hover:bg-amber-300" : "bg-accent/80 group-hover:bg-accent"}`}
                    style={{ height: `${Math.max(3, (w.median_hours / maxWeek) * 100)}%` }}
                  />
                  <div
                    className={`pointer-events-none absolute top-0 z-10 hidden w-max max-w-[14rem] rounded-xl bg-[#1a1a22]/95 px-3 py-2 text-[12px] shadow-[0_12px_30px_rgb(0_0_0/0.5)] ring-1 ring-white/[0.08] group-hover:block ${i < weeks.length / 2 ? "left-0" : "right-0"}`}
                  >
                    <p className="font-display font-semibold">Week of {short(w.week)}</p>
                    <p className="mt-1 text-muted">
                      Median <span className="text-fg">{duration(w.median_hours)}</span>, {full(w.reviewed)} reviewed, {full(w.approved)} approved
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex justify-between text-[11px] text-muted tabular-nums">
              <span>{short(weeks[0].week)}</span>
              <span>{short(weeks[weeks.length - 1].week)}</span>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export async function CreatorsView({
  sp,
  base,
  clientId,
  campaigns,
  clients,
}: {
  sp: Record<string, string | string[] | undefined>;
  /** The page's own path, so range and filters stay on it. */
  base: string;
  /** One client's creators; without it, every client the admin can see. */
  clientId?: string;
  /** This client's campaigns, for the campaign filter. */
  campaigns?: { id: string; name: string }[];
  /** Every client, for the client filter on the all-clients page. */
  clients?: { id: string; name: string }[];
}) {
  const range = parseRange(sp.range, "all");
  const campaign = typeof sp.campaign === "string" && sp.campaign ? sp.campaign : undefined;
  const client = clientId ?? (typeof sp.client === "string" && sp.client ? sp.client : undefined);
  const from = rangeStart(range);
  const now = requestTime();
  const [rows, review, symbolFor] = await Promise.all([
    getCreators({ clientId: client, campaignId: campaign, from }),
    getReview({ clientId: client, campaignId: campaign, from }),
    getCurrencySymbols(),
  ]);
  const sym = symbolFor(client);

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AutoForm className="flex flex-wrap items-center gap-2.5">
          <input type="hidden" name="range" value={range} />
          {clients && (
            <select name="client" defaultValue={client ?? ""} aria-label="Client" className={SELECT}>
              <option value="">All clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {campaigns && campaigns.length > 1 && (
            <select name="campaign" defaultValue={campaign ?? ""} aria-label="Campaign" className={SELECT}>
              <option value="">All campaigns</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </AutoForm>
        <RangeSwitch value={range} basePath={base} query={{ client: clientId ? undefined : client, campaign }} />
      </div>

      {rows.length === 0 && !review.has_review_times ? (
        <Empty>No creator data yet. Import a submissions export that has the Creator column (Campaigns, then Import CSV) and every clipper shows up here.</Empty>
      ) : (
        <>
          <section aria-labelledby="rev-h" className="space-y-5">
            <h2 id="rev-h" className="text-[1.375rem] tracking-[-0.02em]">
              Review
            </h2>
            <ReviewHealth r={review} now={now} />
          </section>
          <section aria-labelledby="cr-h" className="space-y-5">
            <div>
              <h2 id="cr-h" className="text-[1.375rem] tracking-[-0.02em]">
                Creators
              </h2>
              <p className="mt-1 text-[14px] text-muted">Every clipper with clips in this range. Click a column to sort, a row to open the creator.</p>
            </div>
            <CreatorTable rows={rows} symbol={sym} query={client ? `?client=${client}` : ""} />
          </section>
        </>
      )}
    </div>
  );
}
