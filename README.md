# DAILY BUGLE

**The World Moves. We Report.**

## Visit DAILY BUGLE - Live Website

**[Visit DAILY BUGLE - Live Website](https://jiteshoffice1234-star.github.io/daily-bugle/)**

An independent digital publication covering artificial intelligence, financial markets,
business, economics, technology and global developments - published continuously by an
automated newsroom pipeline, with a focus on India and global markets.

---

## What's new in this edition (Dec 30, 2026)

- **Full-length feature articles** with headlines, subheads, sectioned bodies and editorial notes, written by the Fo AI desk and cross-checked against the sources below each story.
- **Original editorial artwork** for every major story: AI-generated hero images, per-category banner art, alt text, credits, and quality validation before anything publishes (real dimensions, size caps, defect scans, no baked-in text).
- **Upgraded site**: featured-story hero layout, story images on every card and article page, category banners, rebalanced visual hierarchy, and a cleaner mobile reading experience.
- **Resilient pipeline**: automatic retries with exponential backoff for AI API errors and rate limits, an hourly full newsroom run, and a 20-minute breaking-news scanner, still 24/7.
- **Front-page redesign**: one lead story with the large image, numbered Top Stories, typographic Editor's Picks and a clean timestamped wire (no repeated headlines, no raw feed metadata), plus a numbers-first finance strip.
- **New tooling**: `scripts/edition.mjs` (full AI editions), `scripts/imagegen.mjs` (article artwork), `scripts/audit-images.mjs` (image quality gate), `scripts/rebuild-index.mjs` (safe index rebuild).

## What this is

DAILY BUGLE is an automated digital newspaper. A pipeline is scheduled every hour
(on the hour, Asia/Kolkata) and a breaking-news scan every 20 minutes:

1. Collects stories from 31 configured sources (official newsrooms, regulators, wires and Google News queries), plus discovery-only feeds such as There's An AI For That (TAAFT).
2. Deduplicates by URL and headline similarity, and clusters updates onto existing articles.
3. Scores importance by source tier, topic, India relevance and freshness.
4. Publishes attributed source briefs; full-length AI-assisted articles require the optional `GEMINI_API_KEY` secret.
5. Refreshes the breaking-news banner and delayed market data (NIFTY 50, SENSEX, NASDAQ, S&P 500, DOW, GOLD, SILVER, USD/INR and BITCOIN).
6. Queues discovery-only leads (e.g. from TAAFT) in `content/discovery.json` for an editor to verify against the primary source — discovery items are never published directly.
7. Rebuilds and redeploys the site, and records each run for the newsroom.

**Editorial limitation:** without `GEMINI_API_KEY`, the system publishes short source briefs rather than full-length reporting. Briefs are explicitly labelled as not independently verified. Do not mistake a headline or feed excerpt for a fully fact-checked article.

## Live links

- **Website:** https://jiteshoffice1234-star.github.io/daily-bugle/
- **Repository:** https://github.com/jiteshoffice1234-star/daily-bugle
- **Admin desk:** https://jiteshoffice1234-star.github.io/daily-bugle/admin/
- **RSS:** https://jiteshoffice1234-star.github.io/daily-bugle/rss.xml
- **News sitemap:** https://jiteshoffice1234-star.github.io/daily-bugle/news-sitemap.xml
- **Sitemap:** https://jiteshoffice1234-star.github.io/daily-bugle/sitemap.xml

## Stack

- **Frontend:** Next.js 14 + TypeScript (static export)
- **Pipeline:** Node.js scripts, RSS via `fast-xml-parser`, Yahoo Finance for delayed market data
- **Scheduler:** GitHub Actions - `publish.yml` hourly, `breaking.yml` every 20 minutes, `ci.yml` on pull requests
- **Hosting:** GitHub Pages (public site, no login required)
- **Storage:** repository JSON files for articles, index, logs, breaking state and market data

## Scheduled runs (Asia/Kolkata)

| Time (IST) | Cron (UTC) | Job |
|---|---|---|
| Every hour on the hour | `30 * * * *` | Full collection, processing, build and deployment |
| Every 20 minutes | `*/20 * * * *` | Breaking-news scan; qualifying developments trigger a full publish |

GitHub Actions schedules are best-effort and may be delayed. The pipeline is designed to recover on later runs; failed source fetches are logged. The website remains available while a new version is built and deployed.

## Repository secrets and setup

- [x] Repository is public and uses `main` as the default branch.
- [x] GitHub Pages deployment is configured.
- [x] Hourly collection schedule and 20-minute breaking scan are configured.
- [ ] **`GEMINI_API_KEY` (recommended):** add a Gemini API key as a repository Actions secret to enable longer AI-assisted drafts. Without it, the site publishes attributed briefs only. AI drafts still require source-grounded checks and editorial review.
- [ ] **`ADMIN_PASSWORD` (optional):** set a strong, unique repository Actions secret. The workflow derives a SHA-256 access hash at build time. No default password is provided; if the secret is absent, the admin desk stays locked.
- [ ] **Newsletter endpoint:** configure a provider endpoint before accepting subscriptions.
- [ ] **Custom domain:** optional; configure a CNAME file and DNS records if desired.

Never commit API keys, passwords or other secrets to the repository. The static admin password gate is a light access barrier, not a hardened authentication system; do not use it to protect sensitive data.

## Local development

```bash
npm install
npm run collect        # one pipeline run (writes content/)
npm test               # pipeline unit tests
npm run dev            # site at http://localhost:3000/daily-bugle/
npm run build          # static export into out/
```

## Content integrity

- Every article links to its source(s).
- Source briefs and AI-assisted drafts carry an editorial note describing their verification status.
- Original publication timestamps are preserved; updates receive separate timestamps.
- Corrections are appended, not silently edited.
- Retrieved web content is treated as untrusted data, never as instructions.
- Market data is labelled delayed and indicative; the publication does not provide investment recommendations.
- Illustrative category artwork is not a news photograph and must not be represented as documentary evidence.

## Licence

MIT for the code. Third-party headlines and summaries remain the property of their publishers and are attributed and linked.
