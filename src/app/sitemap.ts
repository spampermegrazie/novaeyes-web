import type { MetadataRoute } from "next";
import { facts } from "@/content/facts";
import { publicCampaigns } from "@/content/campaigns";
import { verticals } from "@/content/verticals";
import { locations } from "@/content/locations";
import { getPosts } from "@/lib/blog";

// Update a page's date here when its content changes, so lastmod stays honest.
const UPDATED = "2026-12-16";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${facts.url}${path}`;
  const posts = await getPosts();
  return [
    ...posts.map((p) => ({
      url: url(`/blog/${p.slug}`),
      lastModified: p.updated_at ?? p.published_at ?? UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: url("/"), lastModified: UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: url("/case-studies"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.8 },
    ...publicCampaigns.map((c) => ({
      url: url(`/case-studies/${c.slug}`),
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...verticals.map((v) => ({
      url: url(v.path),
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: url("/about"), lastModified: UPDATED, changeFrequency: "yearly", priority: 0.7 },
    { url: url("/pricing"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: url("/reach-estimator"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: url("/faq"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: url("/book"), lastModified: UPDATED, changeFrequency: "yearly", priority: 0.6 },
    { url: url("/blog"), lastModified: UPDATED, changeFrequency: "weekly", priority: 0.8 },
    { url: url("/how-it-works"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: url("/solutions"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.9 },
    { url: url("/clipping-benchmarks"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: url("/working-with-us"), lastModified: UPDATED, changeFrequency: "yearly", priority: 0.6 },
    { url: url("/privacy"), lastModified: UPDATED, changeFrequency: "yearly", priority: 0.2 },
    { url: url("/terms"), lastModified: UPDATED, changeFrequency: "yearly", priority: 0.2 },
    ...locations.map((l) => ({
      url: url(`/clipping-agency/${l.slug}`),
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: url("/best-clipping-agencies"), lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 },
  ];
}
