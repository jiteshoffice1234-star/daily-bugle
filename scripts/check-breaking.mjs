#!/usr/bin/env node
// Lightweight breaking-news scan, runs every 20 minutes. Reads a subset of
// fast sources; when a high-score story under 45 minutes old appears it
// updates the breaking banner and triggers the full publish workflow.
import fs from "node:fs";
import path from "node:path";
import {
  stripHtml, parseDate, scoreItem, isFresh, jaccard, slugify, hashId,
} from "./lib/util.mjs";
import { XMLParser } from "fast-xml-parser";

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content");
const UA = "DailyBugleNewsroom/1.0 (+automated editorial; contact via repository issues)";

function readJson(p, f) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return f; } }
function writeJson(p, d) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(d, null, 2)); }

async function fetchText(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(12000), redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function parseFeed(xml, sourceName) {
  const parser = new XMLParser({ ignoreAttributes: false });
  let doc;
  try { doc = parser.parse(xml); } catch { return []; }
  const items = doc?.rss?.channel?.item;
  const raw = Array.isArray(items) ? items : items ? [items] : [];
  const out = [];
  for (const it of raw.slice(0, 15)) {
    const title = stripHtml(it.title ?? "");
    const link = (typeof it.link === "string" ? it.link : it.link?.["#text"] ?? "") || "";
    if (!title || !/^https?:\/\//.test(link)) continue;
    out.push({
      url: link.trim(), title,
      summary: stripHtml(it.description ?? "").slice(0, 500),
      publishedAt: parseDate(it.pubDate ?? it.published) || new Date(),
      source: sourceName,
    });
  }
  return out;
}

async function main() {
  const sources = readJson(path.join(CONTENT, "sources.json"), [])
    .filter((s) => s.tier === "primary" || s.tier === "wire")
    .slice(0, 16);
  const results = await Promise.allSettled(sources.map(async (s) => {
    const items = parseFeed(await fetchText(s.url), s.name);
    return items.map((it) => ({ ...it, tier: s.tier }));
  }));
  let pool = [];
  for (const r of results) if (r.status === "fulfilled") pool.push(...r.value);
  for (const it of pool) it.score = scoreItem(it);
  const urgent = pool
    .filter((it) => isFresh(it.publishedAt, 45 * 60 * 1000) && it.score >= 60)
    .sort((a, b) => b.score - a.score);

  const existing = readJson(path.join(CONTENT, "breaking.json"), { updatedAt: null, items: [] });
  let trigger = "no";
  let items = existing.items || [];
  if (urgent.length) {
    const known = new Set(existing.items?.map((i) => i.url) || []);
    const freshTop = urgent.filter((it) => !known.has(it.url));
    if (freshTop.length) {
      const newItems = freshTop.slice(0, 3).map((it) => ({
        headline: it.title, url: it.url, source: it.source, publishedAt: it.publishedAt.toISOString(),
      }));
      items = [...newItems, ...items].slice(0, 5);
      trigger = "yes";
    }
  }
  // expire items older than 3 hours
  items = items.filter((i) => isFresh(parseDate(i.publishedAt), 3 * 3600 * 1000));
  writeJson(path.join(CONTENT, "breaking.json"), { updatedAt: new Date().toISOString(), items });

  const state = readJson(path.join(CONTENT, "state", "breaking-checks.json"), { checks: [] });
  state.checks.unshift({ at: new Date().toISOString(), scanned: pool.length, urgent: urgent.length, triggered: trigger });
  state.checks = state.checks.slice(0, 240);
  writeJson(path.join(CONTENT, "state", "breaking-checks.json"), state);

  console.log(`[breaking] scanned=${pool.length} urgent=${urgent.length} trigger=${trigger}`);
  const ghOutput = process.env.GITHUB_OUTPUT;
  if (ghOutput) fs.appendFileSync(ghOutput, `trigger=${trigger}\n`);
}

main().catch((e) => { console.error("[breaking] error:", e.message); process.exit(0); });
