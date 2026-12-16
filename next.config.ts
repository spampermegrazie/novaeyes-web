import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dashboard CSV imports and cover images go through Server Actions (Vercel caps a request at 4.5MB).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // Legacy URLs from the current site.
      { source: "/bravecf-case", destination: "/case-studies/brave-cf", permanent: true },
      { source: "/alexschor-case", destination: "/case-studies/alex-schor", permanent: true },
      { source: "/robthebank-case", destination: "/case-studies/rob-the-bank", permanent: true },
      { source: "/familyties-case", destination: "/case-studies/family-ties", permanent: true },
      { source: "/contact", destination: "/book", permanent: true },
      { source: "/attention-monopoly-system", destination: "/how-it-works", permanent: true },
      { source: "/clipping-agency", destination: "/solutions#locations", permanent: true },
      { source: "/client", destination: "/app/client", permanent: false },
      { source: "/admin", destination: "/app/admin", permanent: false },
      // Old dashboard paths (the Lovable app) that the rebuilt dashboard handles elsewhere.
      { source: "/change-password", destination: "/app/client/account", permanent: false },
      { source: "/dashboard", destination: "/app", permanent: false },
      { source: "/app/admin/setup", destination: "/app/admin", permanent: false },
      { source: "/app/admin/client/:id/preview", destination: "/app/admin/client/:id", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/app/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // The vercel.app address serves the same site; only nova-eyes.com should be indexed.
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<host>.+)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
