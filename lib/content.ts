import fs from "node:fs";
import path from "node:path";

export const CATEGORIES = [
  { slug: "ai", name: "AI" },
  { slug: "finance", name: "Finance" },
  { slug: "markets", name: "Markets" },
  { slug: "business", name: "Business" },
  { slug: "technology", name: "Technology" },
  { slug: "analysis", name: "Analysis" },
];

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "note"; text: string }
  | { type: "list"; items: string[] };

export type ArticleMeta = {
  slug: string;
  headline: string;
  subheadline: string;
  category: string;
  tags: string[];
  author: string;
  publishedAt: string;
  updatedAt: string | null;
  source: { name: string; url: string };
  sources: { name: string; url: string }[];
  summary: string;
  importance: number;
  developing: boolean;
  wordCount: number;
  editorialNote: string;
  image?: { src: string; alt: string; credit: string; width: number; height: number };
};

export type Article = ArticleMeta & {
  body: Block[];
  updates?: { at: string; text: string }[];
};

export type BreakingData = {
  updatedAt: string | null;
  items: { headline: string; url: string; source: string; publishedAt: string }[];
};

export type MarketData = {
  asOf: string | null;
  delayed: boolean;
  items: {
    symbol: string;
    label: string;
    price: number | null;
    changePct: number | null;
    currency: string;
    series: number[];
  }[];
};

export type RunLog = {
  runId: string;
  startedAt: string;
  finishedAt: string;
  trigger: string;
  counts: Record<string, number>;
  sources: { name: string; status: string; items: number }[];
  market: { ok: number; failures: number };
  errors: string[];
  duplicatesRemoved: number;
};

const CONTENT = path.join(process.cwd(), "content");

function readJson(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(path.join(CONTENT, file), "utf8"));
  } catch {
    return null;
  }
}

export function getIndex(): ArticleMeta[] {
  const idx = readJson("index.json");
  return Array.isArray(idx) ? (idx as ArticleMeta[]) : [];
}

export function getArticle(slug: string): Article | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const a = readJson(path.join("articles", `${slug}.json`));
  return a ? (a as Article) : null;
}

export function getBreaking(): BreakingData {
  const b = readJson("breaking.json") as BreakingData | null;
  return b || { updatedAt: null, items: [] };
}

export function getMarket(): MarketData {
  const m = readJson("market.json") as MarketData | null;
  return m || { asOf: null, delayed: true, items: [] };
}

export function getLogs(): RunLog[] {
  const l = readJson("logs.json");
  return Array.isArray(l) ? (l as RunLog[]) : [];
}

export function categoryName(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}

export function formatWhen(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(d);
}

export function getLatestLog(): RunLog | null {
  const logs = getLogs();
  return logs.length ? logs[0] : null;
}

/** Prefix a site-relative asset path with the GitHub Pages base path. */
export function assetSrc(src: string): string {
  const bp = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return `${bp}${src}`;
}

/** Banner artwork for a category page, if a generated banner exists for it. */
export function categoryBanner(category: string) {
  const file = path.join(process.cwd(), "public", "images", "banners", `${category}.jpg`);
  if (!fs.existsSync(file)) return null;
  return {
    src: `/images/banners/${category}.jpg`,
    alt: `Editorial banner artwork for the ${category} news desk`,
    credit: "AI-generated editorial illustration · Daily Bugle",
    width: 1344,
    height: 768,
  };
}
