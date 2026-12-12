import { NextResponse, type NextRequest } from "next/server";
import { publicCampaigns } from "@/content/campaigns";
import { flagCookie, SIGNED_IN_FLAG } from "@/lib/signed-in-flag";

// Unknown case study slugs get a real 404 status instead of a streamed
// not-found page with a 200, so search engines don't log soft 404s.
const known = new Set(publicCampaigns.map((c) => c.slug));

const NOT_FOUND_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Case study not found | NovaEyes</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#050507;color:#f4f4f6;font-family:system-ui,sans-serif;text-align:center}a{color:#7c8cff}</style></head><body><main><h1>Case study not found</h1><p><a href="/case-studies">See all case studies</a></p></main></body></html>`;

/** Passes the request on, marking whether it belongs to the client portal (reads then use the client session). */
function pass(request: NextRequest, portal: boolean) {
  const headers = new Headers(request.headers);
  headers.delete("x-ne-share");
  if (portal) headers.set("x-ne-portal", "client");
  else headers.delete("x-ne-portal");
  const res = NextResponse.next({ request: { headers } });
  // Sessions from before the website header knew about sign-in get its flag here (see lib/signed-in-flag.ts).
  if (!request.cookies.has(SIGNED_IN_FLAG)) res.cookies.set(flagCookie());
  return res;
}

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // Dashboards: no session cookie means straight to the sign-in page (a real redirect, before rendering).
  // The cookie itself is still checked against the backend on every page.
  if (path === "/app/admin" || path.startsWith("/app/admin/")) {
    if (!request.cookies.has("ne_admin")) return NextResponse.redirect(new URL("/app/login?as=team", request.url));
    return pass(request, false);
  }
  if (path === "/app/client" || path.startsWith("/app/client/")) {
    if (!request.cookies.has("ne_client")) return NextResponse.redirect(new URL("/app/login", request.url));
    return pass(request, true);
  }

  // A shared view: the token in the path is what the page reads with (see lib/dashboard/session.ts).
  if (path.startsWith("/app/share/")) {
    const headers = new Headers(request.headers);
    headers.delete("x-ne-portal");
    const token = path.split("/")[3] ?? "";
    if (/^shr_[A-Za-z0-9_-]{20,}$/.test(token)) headers.set("x-ne-share", token);
    else headers.delete("x-ne-share");
    const res = NextResponse.next({ request: { headers } });
    res.headers.set("referrer-policy", "no-referrer");
    res.headers.set("x-robots-tag", "noindex, nofollow");
    return res;
  }

  if (!path.startsWith("/case-studies/")) return NextResponse.next();
  const slug = path.split("/")[2];
  if (slug && !known.has(slug)) {
    // A direct response: a rewrite to the not-found page streams a 200 on first hit.
    return new NextResponse(NOT_FOUND_HTML, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/case-studies/:slug", "/app/admin", "/app/admin/:path*", "/app/client", "/app/client/:path*", "/app/share/:path*"],
};
