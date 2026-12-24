# SEO tracker: erinkerr.me

Snapshots live in `seo/data/`. Compare any two with `node <goose-rank>/scripts/data.mjs compare --before <a> --after <b> [--page <path>]`.

## Baseline (2026-12-24)

This run had no Search Console or GA4 API access and no network access to the live site, so the baseline is what the code shows. Re-run the live checks from a machine that can reach erinkerr.me, then connect Google (steps in the goose-rank init skill, "Connecting Google"): add the service account to Search Console (Restricted) and to GA4 as a Viewer, supply the numeric GA4 property ID, and run `node <goose-rank>/scripts/data.mjs snapshot --site sc-domain:erinkerr.me --ga4 <property id> --out seo/data`. Search Console backfills, so the "before" isn't lost.

| Metric | Value | Source |
|---|---|---|
| Search Console clicks, impressions, indexed pages | Unknown until the API is connected (or a CSV export is imported) | |
| Homepage, robots.txt, sitemap.xml, llms.txt status codes | Not checked (no network access to the live site) | |
| www vs apex, HTTPS | Not checked | |
| robots.txt | Allows everything; points at https://erinkerr.me/sitemap.xml | public/robots.txt |
| Sitemap URLs | 15: 14 pages plus 1 blog post: /, the 7 case studies, /about, /fun, /agents, /blog, /archive, /archive/2025, and the post. lastmod is the build time on every static page | src/app/sitemap.ts |
| Indexable pages missing from the sitemap | 11: /gitRacer, /asciiCam, /autoclicker, /deskYoga, /blogger, /teaCupboard, /scheduler, /fun/aquarium, /about/ideation, /projects, /contact | src/app/sitemap.ts vs src/app |
| Pages with no title or description of their own | /gitRacer, /asciiCam, /agents, /projects (client pages; their layouts set only a canonical, so all four show "Erin Kerr — UI/UX developer") | src/app/*/layout.tsx |
| Canonicals | Every page sets its own; the root layout sets none on purpose | grep alternates.canonical |
| Homepage title | "Erin Kerr — UI/UX developer" (has an em dash, which the voice rules ban in new copy) | src/app/layout.tsx |
| Homepage description | "I'm Erin, a designer who engineers. Case studies of my shipped work, from OrderSync's design system to my App Store apps." | src/app/layout.tsx |
| Structured data | Person + WebSite JSON-LD on every page | src/app/layout.tsx |
| llms.txt | Generated route, lists case studies, pages, resumes and erinLLM's "In my own words" | src/app/llms.txt/route.ts |
| Blog | 1 post (2026-02-02), arrived through the Blogger webhook, generated tone (rewritten 2026-12-24) | src/data/blogs/ |
| GA4 | Installed (G-3PHYR9V46Y). Before 2026-12-24 it recorded pageviews plus erinllm_open and erinllm_ask, with no key events | src/app/layout.tsx, src/components/site/erinllm/track.ts |
| Bing Webmaster | Unknown | |
| noindex | /design-system and /christmaslist/add. /christmaslist itself is indexable | page metadata |

## Change log

Every shipped change gets a row the day it ships. "Before" is the newest snapshot at ship time. `/goose-rank:check` fills in the 2w, 4w and 8w columns.

| Shipped | Change | Page | Target query | Before | 2w | 4w | 8w | Verdict |
|---|---|---|---|---|---|---|---|---|
| 2026-12-24 | Rewrote the Blogger post in Erin's voice, same URL: new title, description and body built on her shipped projects, links to 6 case studies and /fun | /blog/beyond-the-screen-... | learn to code by doing projects | No snapshot | | | | |
| 2026-12-24 | Sitemap: added the 11 missing indexable pages (project pages, /projects, /fun/aquarium, /about/ideation, /contact), 15 → 26 URLs | sitewide | | No snapshot (Google not connected) | | | | |
| 2026-12-24 | Own title and description on /gitRacer, /asciiCam, /agents, /projects | those 4 | git racer, ascii webcam | No snapshot | | | | |
| 2026-12-24 | GA4 events contact_click (mailto links), resume_download (/resume/ PDFs), contact_submit (contact form sent). Mark them as key events in GA4 Admin | sitewide | | 0 recorded | | | | |

## Weekly checks

Newest first, three lines each: what moved, what didn't, what's next.
