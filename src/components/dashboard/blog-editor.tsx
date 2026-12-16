"use client";

import { useActionState, useRef, useState, useTransition, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { deleteBlogPost, saveBlogPost, uploadBlogImage, type ActionState } from "@/app/app/admin/actions";
import type { AdminBlogPost, BlogAuthorRow, BlogCtaRow } from "@/lib/dashboard/admin-data";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Field, INPUT, Notice, Toggle } from "./forms";
import { TILE } from "./styles";

// The blog editor: write the post in the same styles the site uses (.post-body), set the details on
// the side, save as a draft or publish. Publishing refreshes nova-eyes.com/blog straight away.

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

function Count({ n, max }: { n: number; max: number }) {
  return <span className={`tabular-nums ${n > max ? "text-amber-300" : "text-muted"}`}>{n} of {max} characters</span>;
}

function ToolButton({ on, label, onClick, children }: { on?: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[13px] font-semibold transition-colors ${
        on ? "bg-accent/20 text-accent" : "text-fg/80 hover:bg-white/[0.07]"
      }`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, onImage }: { editor: Editor; onImage: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
    }),
  });
  const chain = () => editor.chain().focus();
  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link address (leave empty to remove the link)", prev ?? "https://");
    if (url === null) return;
    if (!url.trim()) chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-white/[0.06] bg-bg/90 px-3 py-2 backdrop-blur">
      <ToolButton label="Heading" on={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        H2
      </ToolButton>
      <ToolButton label="Subheading" on={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        H3
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-white/10" />
      <ToolButton label="Bold" on={s.bold} onClick={() => chain().toggleBold().run()}>
        <b>B</b>
      </ToolButton>
      <ToolButton label="Italic" on={s.italic} onClick={() => chain().toggleItalic().run()}>
        <i className="font-serif">I</i>
      </ToolButton>
      <ToolButton label="Link" on={s.link} onClick={setLink}>
        Link
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-white/10" />
      <ToolButton label="Bulleted list" on={s.bullet} onClick={() => chain().toggleBulletList().run()}>
        List
      </ToolButton>
      <ToolButton label="Numbered list" on={s.ordered} onClick={() => chain().toggleOrderedList().run()}>
        1. List
      </ToolButton>
      <ToolButton label="Quote" on={s.quote} onClick={() => chain().toggleBlockquote().run()}>
        Quote
      </ToolButton>
      <ToolButton label="Image" onClick={onImage}>
        Image
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-white/10" />
      <ToolButton label="Undo" onClick={() => chain().undo().run()}>
        Undo
      </ToolButton>
      <ToolButton label="Redo" onClick={() => chain().redo().run()}>
        Redo
      </ToolButton>
    </div>
  );
}

export function BlogEditor({ post, authors, ctas }: { post?: AdminBlogPost; authors: BlogAuthorRow[]; ctas: BlogCtaRow[] }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(saveBlogPost, {});
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [seoTitle, setSeoTitle] = useState(post?.seo_title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [cover, setCover] = useState(post?.cover_image_url ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [uploading, startUpload] = useTransition();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const inlineInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, link: { openOnClick: false, autolink: true } }),
      Image,
    ],
    content: post?.body ?? "",
    editorProps: { attributes: { class: "post-body min-h-[28rem] px-5 py-6 outline-none sm:px-8", "aria-label": "Post body" } },
    onUpdate: ({ editor: e }) => setBody(e.getHTML()),
  });

  const upload = (file: File | undefined, then: (url: string) => void) => {
    if (!file) return;
    setUploadError(null);
    startUpload(async () => {
      const fd = new FormData();
      fd.set("file", file);
      const r = await uploadBlogImage(fd);
      if (r.error || !r.url) setUploadError(r.error ?? "The upload failed.");
      else then(r.url);
    });
  };

  const published = post?.status === "published";
  const searchTitle = seoTitle.trim() || title;

  return (
    <form action={run} className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="body" value={body} />
      <input type="hidden" name="cover_image_url" value={cover} />
      <input type="hidden" name="slug" value={slug} />

      <div className="min-w-0 space-y-6">
        <label className="block">
          <span className="sr-only">Title</span>
          <textarea
            name="title"
            required
            rows={2}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            placeholder="Post title"
            className="w-full resize-none bg-transparent font-display text-[2rem] leading-tight font-bold tracking-[-0.03em] outline-none placeholder:text-muted/50 sm:text-[2.5rem]"
          />
        </label>
        <div className={`${TILE} overflow-hidden`}>
          {editor ? <Toolbar editor={editor} onImage={() => inlineInput.current?.click()} /> : <div className="h-12" />}
          <EditorContent editor={editor} />
        </div>
        <input
          ref={inlineInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            upload(e.target.files?.[0], (url) => editor?.chain().focus().setImage({ src: url, alt: "" }).run());
            e.target.value = "";
          }}
        />
      </div>

      <aside className="min-w-0 space-y-6 lg:sticky lg:top-6 lg:self-start">
        <div className={`${TILE} space-y-4 p-5`}>
          <p className="text-[14px]">
            {published ? (
              <>
                <span className="text-accent">Live</span>
                <span className="text-muted">, published {new Date(post!.published_at!).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
              </>
            ) : (
              <span className="text-muted">{post ? "Draft, not on the site yet" : "New post"}</span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" name="status" value="published" disabled={pending || uploading} className={BTN_PRIMARY}>
              {pending ? "Saving" : published ? "Update" : "Publish"}
            </button>
            <button type="submit" name="status" value="draft" disabled={pending || uploading} className={BTN}>
              {published ? "Unpublish" : "Save draft"}
            </button>
          </div>
          {published && (
            <a href={`/blog/${post!.slug}`} target="_blank" rel="noreferrer" className="block text-[13px] text-accent hover:text-fg">
              View on the site
            </a>
          )}
          <Notice state={state} />
        </div>

        <div className={`${TILE} space-y-5 p-5`}>
          <div>
            <span className="font-display text-[12px] font-semibold text-muted">Cover image</span>
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element -- preview of an uploaded image
              <img src={cover} alt="" className="mt-2 aspect-[1200/630] w-full rounded-xl object-cover ring-1 ring-white/10" />
            ) : (
              <p className="mt-2 rounded-xl bg-white/[0.03] px-4 py-6 text-center text-[13px] text-muted">No cover. The site uses the NovaEyes share image.</p>
            )}
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => coverInput.current?.click()} disabled={uploading} className={BTN}>
                {uploading ? "Uploading" : cover ? "Change" : "Upload"}
              </button>
              {cover && (
                <button type="button" onClick={() => setCover("")} className={BTN}>
                  Remove
                </button>
              )}
            </div>
            <input
              ref={coverInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                upload(e.target.files?.[0], setCover);
                e.target.value = "";
              }}
            />
            {uploadError && <p className="mt-2 text-[13px] text-red-300">{uploadError}</p>}
          </div>

          <Field label="Summary">
            <textarea name="excerpt" rows={3} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={`${INPUT} resize-none`} />
            <span className="mt-1.5 block text-[12px]">
              <Count n={excerpt.length} max={155} />. Shown under the title and in Google.
            </span>
          </Field>

          <Field label="Title in Google">
            <input name="seo_title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title || "Same as the post title"} className={INPUT} />
            <span className="mt-1.5 block text-[12px]">
              <Count n={searchTitle.length} max={60} />. Leave empty to use the post title.
            </span>
          </Field>

          <Field label="Web address">
            <div className="flex items-baseline gap-1 border-b border-white/10 focus-within:border-accent">
              <span className="shrink-0 text-[13px] text-muted">/blog/</span>
              <input
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                aria-label="Web address"
                required
                className="w-full bg-transparent py-2.5 text-[15px] outline-none"
              />
            </div>
            {published && slug !== post!.slug && <span className="mt-1.5 block text-[12px] text-amber-300">Changing the address of a live post breaks links to it.</span>}
          </Field>

          <Field label="Author">
            <select name="author_id" defaultValue={post?.author_id ?? authors[0]?.id ?? ""} className={`${INPUT} bg-bg-raised`}>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Tags" hint="Separate with commas.">
            <input name="tags" defaultValue={(post?.tags ?? []).join(", ")} className={INPUT} placeholder="Music, Podcasts" />
          </Field>

          <Field label="Call to action">
            <select name="cta_id" defaultValue={post?.cta_id ?? ""} className={`${INPUT} bg-bg-raised`}>
              <option value="">None</option>
              {ctas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Toggle name="cta_hidden" defaultChecked={post?.cta_hidden} label="Hide the call to action" />
        </div>

        {post && (
          <ActionButton action={() => deleteBlogPost(post.id)} className={BTN_DANGER} confirm="Delete this post for good? This cannot be undone." pendingLabel="Deleting">
            Delete post
          </ActionButton>
        )}
      </aside>
    </form>
  );
}
