# DAILY BUGLE

**The World Moves. We Report.**

## Visit DAILY BUGLE - Live Website

**[Visit DAILY BUGLE - Live Website](https://jiteshoffice1234-star.github.io/daily-bugle/)**

An independent digital publication covering artificial intelligence, financial markets,
business, economics, technology and global developments - published continuously by an
automated newsroom pipeline, with a focus on India and global markets.

---

## What this is

DAILY BUGLE is a fully automated digital newspaper. A pipeline runs every two hours
(00:00, 02:00, ... 22:00 Asia/Kolkata) and every 20 minutes for breaking news:

1. Collects stories from 34 configured sources (official newsrooms, regulators, wires, Google News queries).
2. Deduplicates by URL and headline similarity, clusters updates onto existing articles.
3. Scores importance (source tier, topic keywords, India relevance, freshness).
4. Publishes attributed wire briefs - and full-length articles when a `GEMINI_API_KEY` secret is configured.
5. Refreshes the breaking-news banner and delayed market data (NIFTY 50, SENSEX, NASDAQ, S&P 500, DOW, GOLD, SILVER, USD/INR, BITCOIN).
6. Rebuilds and redeploys the site, and logs the whole run for the admin desk.

Nothing is fabricated: articles are compiled only from what configured sources published,
every article links to its source, and quotes or figures beyond the sources are never invented.

## Live site

- **Website:** https://jiteshoffice1234-star.github.io/daily-bugle/
- **Repository:** https://github.com/jiteshoffice1234-star/daily-bugle
- **Admin desk:** https://jiteshoffice1234-star.github.io/daily-bugle/admin/ (password via `ADMIN_PASSWORD` secret; default `bugle-admin` until you set one)
- **RSS:** https://jiteshoffice1234-star.github.io/daily-bugle/rss.xml
- **News sitemap:** https://jiteshoffice1234-star.github.io/daily-bugle/news-sitemap.xml
- **Sitemap:** https://jiteshoffice1234-star.github.io/daily-bugle/sitemap.xml

## Stack

- **Next.js 14 + TypeScript** (static export) - premium editorial layout, no external CSS framework
- **Pipeline:** Node.js scripts (`scripts/`), RSS via `fast-xml-parser`, Yahoo Finance for delayed market data
- **Scheduler:** GitHub Actions - `publish.yml` every 2 hours, `breaking.yml` every 20 minutes, `ci.yml` on PRs
- **Hosting:** GitHub Pages (public site, no login required, free)
- **Storage:** the repository itself - articles, index, logs, breaking state and market data are committed JSON

## Scheduled runs (Asia/Kolkata)

| Time (IST) | Cron (UTC) | Job |
|---|---|---|
| 00:00, 02:00 ... 22:00 every 2h | `30 */2 * * *` | Full pipeline: collect, dedupe, write, publish, rebuild, deploy |
| every 20 minutes | `*/20 * * * *` | Breaking scan: urgent fresh stories trigger an immediate full publish |

Honesty note: GitHub Actions schedules are best-effort and can slip by a few minutes
on shared runners. The pipeline is idempotent and recovers on the next run; failed
source fetches are logged, never silently dropped. The site itself stays up 24/7
during runs because deploys go out atomically via GitHub Pages.

## Setup (already done unless marked otherwise)

- [x] Repository created, public, `main` default branch
- [x] GitHub Pages deployed and verified
- [x] Two-hour pipeline + 20-minute breaking scan scheduled
- [ ] **Optional: `GEMINI_API_KEY` secret** - add a Gemini API key (aistudio.google.com) as the repo secret `GEMINI_API_KEY` to upgrade briefs into full-length 600-1,800-word articles. Without it the site publishes attributed briefs and never fabricates.
- [ ] **Optional: `ADMIN_PASSWORD` secret** - set it to change the admin desk password from the default.
- [ ] **Optional: newsletter endpoint** - set `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` in `publish.yml` to any forms provider to activate subscriptions.
- [ ] **Optional: custom domain** - add a `CNAME` file and DNS records; see GitHub Pages custom-domain docs.

## Local development

```bash
npm install
npm run collect        # one pipeline run (writes content/)
npm test               # pipeline unit tests
npm run dev            # site at http://localhost:3000/daily-bugle/
npm run build          # static export into out/
```

## Content integrity

- Every article lists its source(s) with links.
- Briefs and AI-assisted drafts carry an explicit editorial note saying so.
- Original publication timestamps are preserved; updates get their own timestamps.
- Corrections are appended, not silently edited (see /info/corrections/).
- The pipeline treats fetched web content as untrusted data, never as instructions.
- No investment recommendations; market data is labelled delayed and indicative.

## Licence

MIT for the code. Third-party headlines and summaries remain the property of their
publishers and are always attributed and linked.
