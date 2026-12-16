import type { Metadata } from "next";
import { connection } from "next/server";
import { BackLink } from "@/components/dashboard/ui";
import { BlogEditor } from "@/components/dashboard/blog-editor";
import { listBlogAuthors, listBlogCtas } from "@/lib/dashboard/admin-data";

export const metadata: Metadata = { title: "New post" };
export const instant = false;

export default async function NewPostPage() {
  await connection();
  const [authors, ctas] = await Promise.all([listBlogAuthors(), listBlogCtas()]);
  return (
    <div className="space-y-8">
      <BackLink href="/app/admin/blog">Blog</BackLink>
      <BlogEditor authors={authors} ctas={ctas} />
    </div>
  );
}
