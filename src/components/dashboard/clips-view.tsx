import Link from "next/link";
import { retryAllVideos } from "@/app/app/admin/client/[id]/actions";
import { AutoForm } from "@/components/dashboard/auto-form";
import { ActionButton } from "@/components/dashboard/forms";
import { Empty } from "@/components/dashboard/ui";
import { StatusDot, statusLabel } from "@/components/dashboard/status";
import { VideoCard } from "@/components/dashboard/video-card";
import { listSubmissions, PAGE_SIZE, type SubmissionFilters } from "@/lib/dashboard/client-data";
import { getClient, getCurrencySymbols, getRollup } from "@/lib/dashboard/data";
import { compact, full, money } from "@/lib/dashboard/format";
import { getAccess } from "@/lib/dashboard/session";
import { Odometer } from "@/components/ui/odometer";


const STATUSES = [
  { id: "approved", label: "Approved" },
  { id: "submitted", label: "Pending review" },
  { id: "rejected", label: "Rejected" },
  { id: "permanently_rejected", label: "Rejected for good" },
];
const PLATFORMS = [
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
];
const SELECT = "h-9 rounded-full bg-white/[0.05] px-3.5 text-[13px] ring-1 ring-inset ring-white/[0.05] outline-none focus:ring-accent/60";

const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(",") : []).filter(Boolean);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * One client's clips with filters, grid or list, and pages. The admin workspace and the client portal
 * share it; portal hides payouts, video download states and the re-fetch buttons. base is the page's
 * own path.
 */
export async function ClipsView({ clientId, sp, base, portal = false }: { clientId: string; sp: Record<string, string | string[] | undefined>; base: string; portal?: boolean }) {
  const id = clientId;
  const f: SubmissionFilters = {
    campaign: one(sp.campaign) || undefined,
    status: many(sp.status),
    platform: many(sp.platform),
    video: (["ready", "missing", "failed"].includes(one(sp.video)) ? one(sp.video) : "all") as SubmissionFilters["video"],
    sort: (["newest", "oldest", "paid"].includes(one(sp.sort)) ? one(sp.sort) : "views") as SubmissionFilters["sort"],
    page: Math.max(1, Number(one(sp.page)) || 1),
  };
  const view = one(sp.view) === "list" ? "list" : "grid";
  const [data, campaigns, symbolFor, access, client] = await Promise.all([
    listSubmissions(id, f),
    getRollup({ clientId: id }),
    getCurrencySymbols(),
    portal ? Promise.resolve({ master: false }) : getAccess(),
    portal ? Promise.resolve(null) : getClient(id),
  ]);
  const canFetch = !portal && client?.fetch_videos !== false;
  const sym = symbolFor(id);
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const qs = (patch: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    if (f.campaign) u.set("campaign", f.campaign);
    for (const s of f.status ?? []) u.append("status", s);
    for (const p of f.platform ?? []) u.append("platform", p);
    if (f.video !== "all") u.set("video", f.video!);
    if (f.sort !== "views") u.set("sort", f.sort!);
    if (view === "list") u.set("view", "list");
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === "") u.delete(k);
      else u.set(k, String(v));
    }
    const s = u.toString();
    return s ? `${base}?${s}` : base;
  };
  const unavailable = data.video_counts.missing + data.video_counts.failed;

  return (
    <div className="space-y-8">
      <AutoForm className="space-y-4">
        {view === "list" && <input type="hidden" name="view" value="list" />}
        <div className="flex flex-wrap items-center gap-2">
          <select name="campaign" defaultValue={f.campaign ?? ""} className={SELECT} aria-label="Campaign">
            <option value="">All campaigns</option>
            {campaigns.map((c) => (
              <option key={c.campaign_id} value={c.campaign_id}>
                {c.name}
              </option>
            ))}
          </select>
          {!portal && (
            <select name="video" defaultValue={f.video} className={SELECT} aria-label="Video">
              <option value="all">Any video state</option>
              <option value="ready">Video ready</option>
              <option value="missing">Not downloaded</option>
              <option value="failed">Download failed</option>
            </select>
          )}
          <select name="sort" defaultValue={f.sort} className={SELECT} aria-label="Sort">
            <option value="views">Most views</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            {!portal && <option value="paid">Highest payout</option>}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {[...STATUSES.map((s) => ({ ...s, name: "status", on: f.status!.includes(s.id) })), ...PLATFORMS.map((p) => ({ ...p, name: "platform", on: f.platform!.includes(p.id) }))].map((c) => (
            <label key={c.name + c.id} className="cursor-pointer">
              <input type="checkbox" name={c.name} value={c.id} defaultChecked={c.on} className="peer sr-only" />
              <span className="inline-block rounded-full bg-white/[0.05] px-3.5 py-1.5 font-display text-[13px] font-semibold text-muted transition-colors peer-checked:bg-white/[0.12] peer-checked:text-fg peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50">
                {c.label}
              </span>
            </label>
          ))}
        </div>
      </AutoForm>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.05] py-3">
        <p className="text-sm text-muted">
          <Odometer value={full(data.total)} className="font-display font-semibold text-fg" /> {portal ? (data.total === 1 ? "clip" : "clips") : "submissions"}
          {!portal && unavailable > 0 && (
            <span>
              {" "}
              · {full(data.video_counts.missing)} videos not downloaded, {full(data.video_counts.failed)} failed
            </span>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {access.master && canFetch && unavailable > 0 && (
            <ActionButton action={retryAllVideos} pendingLabel="Queuing">
              Retry all unavailable
            </ActionButton>
          )}
          <div className="inline-flex rounded-full bg-white/[0.035] p-1 text-[13px] ring-1 ring-inset ring-white/[0.05]">
            {(["grid", "list"] as const).map((v) => (
              <Link
                key={v}
                href={qs({ view: v === "list" ? "list" : undefined, page: undefined })}
                className={`rounded-full px-3 py-1 font-display font-semibold capitalize ${view === v ? "bg-accent/15 text-fg" : "text-muted hover:text-fg"}`}
              >
                {v}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {data.items.length === 0 ? (
        <Empty>{portal ? "No clips match these filters." : "No submissions match these filters."}</Empty>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {data.items.map((s) => (
            <VideoCard key={s.id} s={s} symbol={sym} canFetch={canFetch} portal={portal} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile">
          <ul className="divide-y divide-white/[0.05]">
            {data.items.map((s) => (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 px-5 py-3.5 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_repeat(3,minmax(0,0.7fr))]">
                <a href={s.link} target="_blank" rel="noreferrer" className="min-w-0 truncate transition-colors hover:text-accent">
                  {s.link.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
                <span className="flex items-center gap-1.5 text-xs text-muted sm:order-none">
                  <StatusDot status={s.status} />
                  {statusLabel(s.status)}
                </span>
                <span className="hidden truncate text-xs text-muted sm:block">{s.campaign_name}</span>
                <span className="font-display font-semibold tabular-nums sm:text-right"><Odometer value={compact(s.views)} /></span>
                <span className="hidden text-right text-xs text-muted tabular-nums sm:block">
                  {portal ? new Date(s.posted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : s.paid > 0 ? money(s.paid, sym) : "No payout"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-4 text-sm">
          {f.page! > 1 ? (
            <Link href={qs({ page: f.page! - 1 })} className="font-display font-semibold text-muted hover:text-fg">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-xs text-muted tabular-nums">
            Page {f.page} of {pages}
          </span>
          {f.page! < pages ? (
            <Link href={qs({ page: f.page! + 1 })} className="font-display font-semibold text-muted hover:text-fg">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
