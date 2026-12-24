# erinkerr.me: what it is

## One line
Erin Kerr's portfolio: case studies and side projects from a product designer who engineers, covering web apps, iOS apps on the App Store, macOS tools and AI agents, each written up in first person with the design and the build side by side.

## Who searches for this
Not validated against Search Console yet (no API access in the 2026-12-24 run). Erin named the audience on 2026-12-24: early-stage developers, and people looking to build websites and apps.

- **Early-stage developers** learning to design, build and ship their own things. The words they'd type are about doing it for the first time: "how to ship my first app to the App Store", "React Native Expo app from idea to App Store", "how to price a score tracker app", "where to put a paywall in an app", "how to build a real-time web app without accounts", "portfolio case study for a developer". The case studies already answer these from things Erin shipped.
- **People looking to build a website or app** (founders, small business owners) who find a case study and want "someone who can build something like this". The portfolio shows the work; the studio site, cybergoose.org, owns the hiring questions ("questions to ask a web developer", "app or website first"). Send these readers there instead of writing competing posts here.
- **People searching her name** (recruiters, hiring managers, people she's met). Brand queries: "Erin Kerr", "Erin Kerr designer", "Erin Kerr developer".

Don't target "UI/UX developer portfolio" or "design engineer" head terms: they're owned by Dribbble, Behance, Awwwards lists and portfolio-template sites.

## What it actually does
Paths are relative to the repo root.

- **Work** (homepage `/`, `src/app/page.tsx`): tiles for the case studies in `src/data/caseStudies.ts` (OrderSync, Portfolio Redesign, Fred, Gin Score Tracker, Group Sing Along, Carpoolio, Hearts Score Tracker) and the projects in `src/data/projects/`.
- **Case studies**, each a page under `src/app/<slug>/` with a designer side and an engineer side (`CaseStudy`, `SideSwitch`): `/orderSync`, `/portfolioRedesign`, `/fred`, `/ginScoreTracker`, `/groupSingAlong`, `/carpoolio`, `/heartsScoreTracker`.
- **Project pages**: `/gitRacer`, `/asciiCam`, `/autoclicker`, `/deskYoga`, `/blogger`, `/teaCupboard`, `/scheduler` (the Expo West 2026 scheduler).
- **Fun** (`/fun`, `src/app/fun/quests.ts`): side quests grouped as Minigames, Tools, Apps, Web apps and Claude Code skills, plus the shared aquarium at `/fun/aquarium`.
- **About** (`/about`) with the illustrated room, and `/about/ideation`.
- **Agents** (`/agents`), **Blog** (`/blog`, posts are JSON files in `src/data/blogs/`), **Archive** (`/archive`, frozen past editions), resumes as PDFs in `public/resume/`.
- **erinLLM**, the chat bot in the header that answers questions about Erin (`src/lib/erinllm/`, API at `src/app/api/erinllm`).
- **llms.txt** at `/llms.txt` (`src/app/llms.txt/route.ts`), generated from the case studies and erinLLM's "In my own words" list.

## What we can claim
Every fact here is on the site today. Open the file before using a detail that isn't listed.

- Erin is a UI/UX developer who designs and builds web and mobile apps (Person JSON-LD, `src/app/layout.tsx`; About page description).
- Experience, from `src/data/experience.ts` (every line traces to her resume): OrderSync 2025, "Shipped a design system and an AI order agent"; Cyber Goose 2024, "Founded a studio shipping apps and client sites"; Wispr AI 2024, "Built tools for brain-computer interface R&D"; SRI International 2021, "Ran 500+ research interviews for NIH studies".
- Case study facts, each from that page's metadata description:
  - Gin Score Tracker: an App Store app for scoring Gin Rummy; she moved its paywall after a 1-star review (`src/app/ginScoreTracker/page.tsx`).
  - Hearts Score Tracker: designed for a whole table of players and shipped in 2 days on Gin's foundation (`src/app/heartsScoreTracker/page.tsx`).
  - Group Sing Along: one host picks a song and every phone in the room opens its lyrics, with no account or download (`src/app/groupSingAlong/page.tsx`).
  - Fred: an AI agent that hunts apartments in New York, designed and built in one day, with research on 8,205 renter reviews (`src/app/fred/page.tsx`).
  - Carpoolio: a group travel app where each car's seats are the sign-up sheet, from a coded prototype to the App Store (`src/app/carpoolio/page.tsx`).
  - OrderSync: a redesign of ordersync.io for B2B buyers, research first, a navy design system and one clear way to book a call (`src/app/orderSync/page.tsx`).
  - Portfolio Redesign: an audit of the 2025 site and research on 265 designer job posts (`src/app/portfolioRedesign/page.tsx`).
- App Store apps with live listings, from `src/app/fun/quests.ts`: Canasta, Spades and Hearts Score Trackers, Watchlisted, Desk Yoga.
- Free Claude Code skills on GitHub: App Store Screenshots, App Store Preflight, App Store Connect Setup, Build in Public (`src/app/fun/quests.ts`).

**Not claimable**
- Pay, rates, salary or availability details beyond what erinLLM's rules allow (`src/lib/erinllm/`). Never put numbers about money on a page.
- Where Erin lives. No location in public copy.
- Download counts, ratings, revenue or user numbers for any app unless the case study states them.
- That the one existing blog post reflects Erin's voice: it arrived through the Blogger webhook (`pages/api/blog-webhook.ts`) and reads like generated copy.

## What's different about it
Most "how I built my first app" content is either a tutorial with no shipped product behind it or a portfolio with no write-up. Here every project is real and openable (App Store links, live web apps, GitHub repos), and each case study shows the design decisions and the engineering side by side, including what went wrong (the 1-star review that moved Gin's paywall). Pages should lean on those receipts.

## Who ranks now
Not checked yet. `/goose-rank:plan` should web-search the early-stage-developer ideas in `seo/keywords.md` before any page is written.
