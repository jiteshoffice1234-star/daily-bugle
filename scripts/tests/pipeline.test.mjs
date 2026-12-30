import { test } from "node:test";
import assert from "node:assert/strict";
import {
  stripHtml, normalizeTitle, jaccard, slugify, parseDate,
  classifyCategory, scoreItem, isFresh, nextScheduledRuns, hashId,
} from "../lib/util.mjs";

test("stripHtml removes tags and entities", () => {
  const out = stripHtml("<p>Hello &amp; <b>world</b></p>");
  assert.equal(out, "Hello & world");
});

test("normalizeTitle ignores stopwords and punctuation", () => {
  assert.equal(normalizeTitle("The Fed's Big, Rate Cut!"), normalizeTitle("fed big rate cut"));
});

test("jaccard detects near-duplicate headlines", () => {
  const a = "OpenAI announces GPT-5 with reasoning upgrades";
  const b = "OpenAI announces GPT-5, reasoning upgrades confirmed";
  const c = "RBI holds repo rate steady at 6.5%";
  assert.ok(jaccard(a, b) > 0.6);
  assert.ok(jaccard(a, c) < 0.2);
});

test("slugify produces safe slugs", () => {
  const s = slugify("NIFTY 50 Ends Flat: Rupee Steady (Live)");
  assert.match(s, /^[a-z0-9-]+$/);
  assert.ok(!s.includes(" ") && !s.includes("("));
});

test("parseDate handles RFC822 and rejects junk", () => {
  assert.ok(parseDate("Wed, 30 Dec 2026 09:00:00 GMT") instanceof Date);
  assert.equal(parseDate("not-a-date"), null);
});

test("classifyCategory routes AI and finance stories", () => {
  assert.equal(classifyCategory("OpenAI launches new model", "chatgpt update"), "ai");
  assert.equal(classifyCategory("RBI repo rate decision today", "inflation monetary policy"), "finance");
  assert.equal(classifyCategory("Nifty 50 ends higher; Sensex rallies", "stock market"), "markets");
});

test("scoreItem ranks primary fresh Indian market news above old secondary", () => {
  const freshPrimary = scoreItem({ title: "RBI announces surprise rate cut, markets surge", summary: "Nifty Sensex rally", publishedAt: new Date(), tier: "primary" });
  const oldSecondary = scoreItem({ title: "Company updates website", summary: "minor", publishedAt: new Date(Date.now() - 20 * 3600 * 1000), tier: "secondary" });
  assert.ok(freshPrimary > oldSecondary);
});

test("isFresh window boundaries", () => {
  assert.ok(isFresh(new Date(), 3600 * 1000));
  assert.ok(!isFresh(new Date(Date.now() - 2 * 3600 * 1000), 3600 * 1000));
  assert.ok(!isFresh(null, 1000));
});

test("nextScheduledRuns lands on :30 even UTC hours", () => {
  const runs = nextScheduledRuns(new Date("2026-12-30T04:36:00Z"), 3);
  for (const r of runs) {
    assert.equal(r.getUTCMinutes(), 30);
    assert.equal(r.getUTCHours() % 2, 0);
  }
  // even UTC hours :30 == even IST hours :00
  const ist = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: false }).format(runs[0]);
  assert.equal(ist.replace(/\s/g, ""), "12:00");
});

test("hashId is stable and short", () => {
  assert.equal(hashId("https://example.com/a"), hashId("https://example.com/a"));
  assert.equal(hashId("https://example.com/a").length, 12);
});
