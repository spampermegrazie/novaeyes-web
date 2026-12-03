import type { NextConfig } from "next";

// The dashboard is being rebuilt inside this site under /app (login and admin first).
// Until every screen is rebuilt, /app paths this site doesn't have yet fall back to the
// old Lovable app, deployed as its own Vercel project.
// The Vite build loads its JS and CSS from /assets, and the temp-password flow
// uses /change-password, so both are proxied too.
// Set DASHBOARD_ORIGIN in Vercel, e.g. https://novaeyes-app.vercel.app (no trailing slash).
const DASHBOARD_ORIGIN = process.env.DASHBOARD_ORIGIN;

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
  async rewrites() {
    if (!DASHBOARD_ORIGIN) return { beforeFiles: [], afterFiles: [], fallback: [] };
    // fallback: only paths this site has no page for (static or dynamic) go to the old app.
    // As /app pages get rebuilt here they take over automatically. (afterFiles would run
    // before dynamic routes like /app/admin/client/[id] and send them to the old app.)
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        { source: "/app/:path+", destination: `${DASHBOARD_ORIGIN}/app/:path+` },
        { source: "/assets/:path+", destination: `${DASHBOARD_ORIGIN}/assets/:path+` },
        { source: "/change-password", destination: `${DASHBOARD_ORIGIN}/change-password` },
      ],
    };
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
    ];
  },
  async headers() {
    return [
      { source: "/app/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/change-password", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
