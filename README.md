# nova-eyes.com

The public NovaEyes site and the client and admin dashboards at `/app`: Next.js 16 on Vercel, every page served as real HTML so search engines and AI crawlers can read it.

## Launch checklist (updated 16 Dec 2026)

**Done in code**
- Case studies rebuilt from the dashboard database and the old case study pages (`src/content/campaigns.ts`), each with its own animated graphic, all different (`src/components/case-graphics/graphics.tsx`), and a category tag with an icon (`src/components/case-tag.tsx`). BRAVE clips play through Wistia, loaded only when someone presses play.
- `/clipping-benchmarks` (original data), `/privacy`, `/terms`, legal links in the footer.
- Estimator CPM ranges and engagement rates from real campaigns (`src/content/estimator-config.ts`).
- Pay-only-for-views wording changed to paid per verified view.
- Leads: the reach estimator saves every lead to the new Supabase project through the dashboard backend (no extra keys). Master admins see them at /app/admin/leads, set a stage per lead and export a CSV.
- Blog posts now load from the new Supabase project too.
- Old Lovable fallbacks removed; old dashboard paths redirect to the new ones.
- `*.vercel.app` hosts send `X-Robots-Tag: noindex`.
- Vercel Web Analytics on (no cookies). Attribution is kept in memory only, so the public site stores nothing in the browser and needs no cookie banner.

**Andrea, before the domain switch**
1. Vercel env: add `RESEND_API_KEY` and `LEADS_FROM_EMAIL` (optional: `LEADS_NOTIFY_EMAIL`). `NEXT_PUBLIC_CAL_LINK`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `LEADS_ALLOW_UNSAVED` and `DASHBOARD_ORIGIN` are no longer used and can be deleted.
2. Resend: add nova-eyes.com and its DNS records in Namecheap. Without it leads still save, but visitors get no estimate email.
3. Cal: the booking calendar (`src/components/booking-calendar.tsx`) reads the event's length, location and booking questions live from Cal. Change questions, options and availability in Cal, not in code. Labels for known questions are reworded in `src/lib/cal.ts`.
4. Legal details: fill `facts.legal.address` and `facts.legal.vatNumber` in `src/content/facts.ts`.
5. Dashboard catch-up: re-import the latest CSV for every live campaign, re-create anything added in Lovable since Dec 3, test one admin and one client login.

**The switch**
1. Add nova-eyes.com and www to the Vercel project.
2. Namecheap: point @ and www at the values Vercel shows. Leave MX and TXT alone.
3. Test: estimator lead saved and emailed, booking, logins, share link, old URLs redirecting.
4. Search Console: submit the sitemap. Bing Webmaster Tools: import from Search Console.

**Still open**
- Dardan case study written, hidden until approved (`publicApproved` in `campaigns.ts`).
- BRAVE CF: the dashboard shows 157.6M views from 7,200 clips across the whole relationship; the case study still shows the 6-week BRAVE 100 campaign.
- `/working-with-us` placeholder (noindex, unlinked). `/best-clipping-agencies` noindex until competitor rows are checked.
- Blog editor in the new admin (posts are in `blog_posts`; titles for search are in `src/content/blog-seo.ts`).
- Homepage mobile speed (Lighthouse 63 on 16 Dec).
- Off-site profiles: LinkedIn company page, Clutch, GoodFirms, Crunchbase. Add them to `facts.sameAs`.

**After launch**
- Content engine built with Claude for Instagram and TikTok, covering two streams: Andrea's personal brand, and videos for the NovaEyes socials (faceless or partly faceless). Not started.

## Where things live

| Path | What | Source |
| --- | --- | --- |
| `/` and all marketing pages | This repo | `src/app/(site)` |
| `/app/*` | Client and admin dashboards | `src/app/app`, backend in the `novaeyes` repo (Supabase edge function `api`) |
| Facts (network size, minimum, legal details) | One file | `src/content/facts.ts` |
| Campaign results | One file | `src/content/campaigns.ts` |
| Benchmarks | One file | `src/content/benchmarks.ts` |
| Estimator CPM ranges per niche | One file | `src/content/estimator-config.ts` |

## Environment variables

| Key | Purpose |
| --- | --- |
| `BACKEND_URL`, `BACKEND_ANON_KEY` | Dashboard backend (new Supabase project): dashboard, blog posts and leads |
| `RESEND_API_KEY`, `LEADS_FROM_EMAIL` | Every automatic email (list and previews in Admin, Emails). Sender domain mail.nova-eyes.com, verified in Resend. Key is Sensitive |
| `LEADS_NOTIFY_EMAIL` | Where lead and question alerts and test emails go |
| `SITE_URL` | Where links in emails point. https://novaeyes-web.vercel.app until nova-eyes.com points here, then change it to https://nova-eyes.com |
| `CAL_LINK` | Optional. Cal event as username/event-slug. Defaults to `novaeyes/novaeyes-intro-call` |
| `CAL_API_KEY` | Cal API key (Cal, Settings, Developer, API keys). Closed days set in Admin, Booking are copied to Cal as time off, and the call reminders read upcoming bookings with it. Sensitive |
| `REVALIDATE_SECRET` | `/api/revalidate` for blog changes |

In production the estimator refuses a lead it can't save and asks the visitor to email instead, so no lead is dropped silently.
