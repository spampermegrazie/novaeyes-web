import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts, sanitizePostHtml, formatDate } from "@/lib/blog";
import { facts } from "@/content/facts";
import { Cta } from "@/components/cta";
import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { Breadcrumb } from "@/components/page-kit";
import { blogSeoTitles } from "@/content/blog-seo";
import Link from "next/link";

// Cache Components needs at least one param at build time. If the posts can't be
// fetched during the build, a placeholder keeps the build valid and 404s at runtime.
function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "));
  return end > max * 0.6 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__no-posts__" }];
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) return { robots: { index: false } };
  // Post titles and excerpts come from the CMS and often run long. Long titles drop the brand
  // suffix (Google cuts at ~60 characters anyway); descriptions are cut at a word to ~155.
  const description = clip(post.excerpt ?? "", 155);
  // Short search title when there is one; the brand suffix only goes on when the total stays near 60.
  const seo = blogSeoTitles[post.slug] ?? post.title;
  return {
    title: seo.length > 49 ? { absolute: seo } : seo,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `/blog/${post.slug}`,
      images: [post.cover_image_url ?? "/opengraph-image.png"],
    },
  };
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) notFound();

  const author = post.author?.name ?? post.author_name;
  // Show an update date only for a real later edit, not the same-day save after publishing.
  const updated =
    post.published_at && post.updated_at && Date.parse(post.updated_at) - Date.parse(post.published_at) > 7 * 86_400_000;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at ?? undefined,
    dateModified: post.updated_at,
    author:
      author === facts.founder
        ? { "@type": "Person", name: author, url: `${facts.url}/about`, sameAs: facts.founderProfiles }
        : { "@type": "Person", name: author },
    publisher: { "@id": `${facts.url}/#organization` },
    mainEntityOfPage: `${facts.url}/blog/${post.slug}`,
    ...(post.cover_image_url ? { image: post.cover_image_url } : {}),
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <article className="mx-auto max-w-3xl px-6 pt-16 pb-16 sm:px-10 lg:pt-20">
        <Breadcrumb items={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: "Post" }]} />
        <p className="mt-8 text-sm text-muted">
          {formatDate(post.published_at)}
          {updated && <>, updated {formatDate(post.updated_at)}</>}
          {", by "}
          {author === facts.founder ? (
            <Link href="/about" className="text-fg/80 underline-offset-4 hover:text-fg hover:underline">
              {author}
            </Link>
          ) : (
            author
          )}
        </p>
        <h1 className="mt-4 text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">{post.title}</h1>
        <p className="mt-6 text-lg text-muted">{post.excerpt}</p>
        {post.cover_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover_image_url} alt="" className="mt-10 w-full rounded-2xl border border-line" />
        )}
        <div className="post-body mt-10" dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.body) }} />
      </article>
      <Cta />
    </>
  );
}
