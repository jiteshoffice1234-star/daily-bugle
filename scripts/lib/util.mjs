// Shared pure helpers for the Daily Bugle pipeline. Kept dependency-free
// (except fast-xml-parser for feed parsing) so tests run on plain node.
import crypto from "node:crypto";

export function hashId(text) {
  return crypto.createHash("sha1").update(text).digest("hex").slice(0, 12);
}

export function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => {
      const cp = Number(n);
      return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : " ";
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => {
      const cp = parseInt(n, 16);
      return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : " ";
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeTitle(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/['\u2019`]s\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(the|a|an|of|in|on|for|to|and|or|is|are|was|were|with|as|at|by|from|that|this)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(text) {
  return new Set(normalizeTitle(text).split(" ").filter((t) => t.length > 2));
}

export function jaccard(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

export function slugify(text) {
  return String(text || "story")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "story";
}

export function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

const CATEGORY_KEYWORDS = {
  ai: ["openai", "anthropic", "claude", "gemini", "deepmind", "nvidia", "meta ai", "llama", "mistral", "deepseek", "qwen", "perplexity", "grok", "gpt", "chatgpt", "copilot", "llm", "model", "robot", "robotics", "inference", "gpu", "tpu", "hugging", "prompt", "ai ", " a.i", "artificial intelligence", "machine learning", "neural", "chatbot", "agent", "datacentre", "data center", "datacentre", "agi"],
  finance: ["rbi", "sebi", "rupee", "inflation", "gdp", "fiscal", "repo rate", "interest rate", "gst", "tax", "mutual fund", "bond", "yield", "federal reserve", "fed ", "ecb", "imf", "world bank", "bank", "payment", "upi", "gold", "silver", "commodity", "currency", "dollar", "fintech", "regulator", "policy rate"],
  markets: ["nifty", "sensex", "nse", "bse", "stock", "shares", "share price", "index", "dow", "s&p", "nasdaq", "ipo", "listing", "earnings", "quarterly results", "profit", "revenue", "trading", "bullish", "bearish", "rally", "selloff", "benchmark"],
  business: ["merger", "acquisition", "acquires", "startup", "funding", "venture", "valuation", "layoff", "ceo", "appoints", "resigns", "headquarters", "partnership", "deal", "invests", "restructuring", "annual report"],
  technology: ["semiconductor", "chip", "foundry", "tsmc", "asml", "cloud", "saas", "software", "cyber", "hack", "breach", "ransomware", "data breach", "5g", "6g", "quantum", "space", "satellite", "battery", "electric vehicle", "smartphone", "jio", "airtel", "telecom", "open source", "developer", "app", "platform"],
};

const INDIA_TOKENS = ["india", "indian", "mumbai", "delhi", "bengaluru", "bangalore", "rbi", "sebi", "nifty", "sensex", "rupee", "upi", "gst", "reliance", "tata", "infosys", "tcs", "wipro", "hdfc", "icici", "sbi", "adani", "mahindra", "zomato", "paytm", "flipkart", "jio", "larsen", "bajaj", "maharashtra"];

const BREAKING_WORDS = ["announc", "launch", "acquir", "record", "surge", "plunge", "crash", "lawsuit", "sued", "ban", "regulat", "approv", "resign", "billion", "million", "milestone", "breakthrough", "unveil", "deal", "merger", "ipo", "results", "profit", "loss", "rate cut", "rate hike", "defaults", "warns", "probe", "order"];

export function classifyCategory(title, summary, fallbackHint) {
  const hay = `${title} ${title} ${summary || ""}`.toLowerCase();
  let best = null, bestScore = 0;
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let s = 0;
    for (const w of words) {
      let idx = hay.indexOf(w);
      while (idx !== -1) { s += 1; idx = hay.indexOf(w, idx + w.length); }
    }
    if (s > bestScore) { bestScore = s; best = cat; }
  }
  if (bestScore === 0) return fallbackHint || "business";
  return best;
}

export function scoreItem({ title, summary, publishedAt, tier }) {
  const hay = `${title} ${title} ${summary || ""}`.toLowerCase();
  let score = tier === "primary" ? 30 : tier === "wire" ? 20 : 10;
  for (const w of BREAKING_WORDS) if (hay.includes(w)) score += 3;
  for (const t of INDIA_TOKENS) if (hay.includes(t)) score += 2;
  const ageMs = Date.now() - (publishedAt ? publishedAt.getTime() : Date.now());
  if (ageMs < 3 * 3600 * 1000) score += 8;
  else if (ageMs < 12 * 3600 * 1000) score += 4;
  return Math.min(100, score);
}

export function isFresh(date, maxAgeMs) {
  if (!date) return false;
  const age = Date.now() - date.getTime();
  return age >= 0 && age <= maxAgeMs;
}

export function nextScheduledRuns(from = new Date(), count = 3) {
  // cron "30 * * * *" in UTC == every hour at :00 IST (UTC+5:30)
  const out = [];
  const d = new Date(from.getTime());
  d.setUTCMinutes(30, 0, 0);
  if (d.getTime() <= from.getTime()) d.setUTCHours(d.getUTCHours() + 1);
  for (let i = 0; i < count; i++) {
    out.push(new Date(d.getTime()));
    d.setUTCHours(d.getUTCHours() + 1);
  }
  return out;
}

// Discovery sources (e.g. There's An AI For That) supply story LEADS only.
// They are never published directly: an editor must verify the lead against
// the primary source and link that primary source before anything runs.
export function isDiscoverySource(src) {
  return !!src && (src.role === "discovery" || src.tier === "discovery");
}

export function discoveryLead(item) {
  return {
    title: item.title,
    url: item.url,
    source: item.source || "There's An AI For That (TAAFT)",
    publishedAt: item.publishedAt instanceof Date ? item.publishedAt.toISOString() : item.publishedAt,
    status: "needs-primary-verification",
    note: "Discovery lead only \u2014 verify against the primary source and link that source before publishing.",
  };
}
