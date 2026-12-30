#!/usr/bin/env node
// Runs after `next build`: writes RSS, sitemap and Google-News sitemap into out/.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const BP = process.env.NEXT_PUBLIC_BASE_PATH || "/daily-bugle";
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || `https://jiteshoffice1234-star.github.io${BP}`).replace(/\/$/, "");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const index = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "index.json"), "utf8"));

// RSS
const items = index.slice(0, 50).map((a) => `
  <item>
    <title>${esc(a.headline)}</title>
    <link>${SITE}/article/${a.slug}/</link>
    <guid isPermaLink="true">${SITE}/article/${a.slug}/</guid>
    <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
    <description>${esc(a.summary)}</description>
    <category>${esc(a.category)}</category>
  </item>`).join("");
fs.writeFileSync(path.join(OUT, "rss.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>DAILY BUGLE</title>
  <link>${SITE}</link>
  <description>Independent digital publication covering artificial intelligence, financial markets, business, economics, technology and global developments.</description>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  ${items}
</channel></rss>`);

// sitemap
const urls = [
  { loc: `${SITE}/`, lastmod: index[0] ? index[0].publishedAt : new Date().toISOString() },
  ...["ai", "finance", "markets", "business", "technology", "analysis"].map((c) => ({ loc: `${SITE}/category/${c}/`, lastmod: index[0]?.publishedAt })),
  ...["about", "editorial-policy", "contact", "privacy", "terms", "corrections", "sources"].map((s) => ({ loc: `${SITE}/info/${s}/` })),
  ...index.map((a) => ({ loc: `${SITE}/article/${a.slug}/`, lastmod: a.updatedAt || a.publishedAt })),
];
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ""}</url>`).join("\n")}
</urlset>`);

// news sitemap (last 48h only, per Google News guidelines)
const newsItems = index.filter((a) => Date.now() - new Date(a.publishedAt).getTime() < 48 * 3600 * 1000);
fs.writeFileSync(path.join(OUT, "news-sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${newsItems.map((a) => `  <url>
    <loc>${SITE}/article/${a.slug}/</loc>
    <news:news>
      <news:publication>
        <news:name>DAILY BUGLE</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(a.publishedAt).toISOString()}</news:publication_date>
      <news:title>${esc(a.headline)}</news:title>
    </news:news>
  </url>`).join("\n")}
</urlset>`);

console.log(`[emit] rss.xml, sitemap.xml (${urls.length} urls), news-sitemap.xml (${newsItems.length} articles) written to out/`);
