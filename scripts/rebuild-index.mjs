#!/usr/bin/env node
// Rebuilds content/index.json from every article file in content/articles/.
// Used after an AI editorial edition adds or upgrades articles outside the
// scheduled collect run. Sorts newest-first, mirroring collect.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES = path.join(ROOT, "content", "articles");

const metas = [];
for (const f of fs.readdirSync(ARTICLES)) {
  if (!f.endsWith(".json")) continue;
  try {
    const a = JSON.parse(fs.readFileSync(path.join(ARTICLES, f), "utf8"));
    metas.push({
      slug: a.slug, headline: a.headline, subheadline: a.subheadline, category: a.category,
      tags: a.tags, author: a.author, publishedAt: a.publishedAt, updatedAt: a.updatedAt || null,
      source: a.source, sources: a.sources, summary: a.summary, importance: a.importance,
      developing: !!a.developing, wordCount: a.wordCount, editorialNote: a.editorialNote,
      image: a.image || undefined,
    });
  } catch (e) {
    console.error(`rebuild-index: skipping ${f}: ${e.message}`);
  }
}
metas.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
fs.writeFileSync(path.join(ROOT, "content", "index.json"), JSON.stringify(metas, null, 2) + "\n");
console.log(`rebuild-index: wrote ${metas.length} entries`);
