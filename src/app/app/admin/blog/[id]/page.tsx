import type { Metadata } from "next";
import { connection } from "next/server";
import { BackLink } from "@/components/dashboard/ui";
import { BlogEditor } from "@/components/dashboard/blog-editor";
import { getBlogPost, listBlogAuthors, listBlogCtas } from "@/lib/dashboard/admin-data";

export const metadata: Metadata = { title: "Edit post" };
export const instant = false;

export default async function EditPostPage(props: PageProps<"/app/admin/blog/[id]">) {
  await connection();
  const { id } = await props.params;
  const [post, authors, ctas] = await Promise.all([getBlogPost(id), listBlogAuthors(), listBlogCtas()]);
  return (
    <div className="space-y-8">
      <BackLink href="/app/admin/blog">Blog</BackLink>
      <BlogEditor key={post.id} post={post} authors={authors} ctas={ctas} />
    </div>
  );
}
