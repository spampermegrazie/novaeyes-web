import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { BTN_PRIMARY, TILE } from "@/components/dashboard/styles";
import { Empty, PageTitle } from "@/components/dashboard/ui";
import { listBlogPosts } from "@/lib/dashboard/admin-data";

export const metadata: Metadata = { title: "Blog" };
export const instant = false;

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Rome" }) : "");

export default async function BlogAdminPage() {
  await connection();
  const posts = await listBlogPosts();
  // Drafts first, then live posts, newest first.
  const sorted = [...posts].sort(
    (a, b) => Number(a.status === "published") - Number(b.status === "published") || Date.parse(b.published_at ?? b.created_at) - Date.parse(a.published_at ?? a.created_at),
  );
  return (
    <div className="space-y-12">
      <PageTitle
        title="Blog"
        muted="Write, edit and publish posts on nova-eyes.com/blog. Publishing shows on the site straight away."
        aside={
          <Link href="/app/admin/blog/new" className={BTN_PRIMARY}>
            New post
          </Link>
        }
      />
      {sorted.length === 0 ? (
        <Empty>No posts yet. Start with New post.</Empty>
      ) : (
        <ul className={`${TILE} divide-y divide-white/[0.05] overflow-hidden`}>
          {sorted.map((p) => (
            <li key={p.id}>
              <Link href={`/app/admin/blog/${p.id}`} className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center sm:gap-6">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display font-semibold">{p.title}</span>
                  <span className="block truncate text-[13px] text-muted">/blog/{p.slug}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3 text-[13px]">
                  <span className={`rounded-full px-2.5 py-0.5 ${p.status === "published" ? "bg-accent/10 text-accent" : "bg-white/[0.06] text-muted"}`}>
                    {p.status === "published" ? "Live" : "Draft"}
                  </span>
                  <span className="w-28 text-right text-muted tabular-nums">{day(p.published_at ?? p.updated_at)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
