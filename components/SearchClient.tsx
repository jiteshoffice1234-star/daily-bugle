"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ArticleMeta } from "@/lib/content";
import { categoryName, CATEGORIES } from "@/lib/format";
import { formatWhen } from "@/lib/format";

export default function SearchClient() {
  const [index, setIndex] = useState<ArticleMeta[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [sort, setSort] = useState<"new" | "old" | "score">("new");
  const bp = process.env.NEXT_PUBLIC_BASE_PATH || "";
  useEffect(() => {
    fetch(`${bp}/data/index.json`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setIndex)
      .catch(() => {});
  }, [bp]);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    let out = index.filter((a) => {
      if (cat && a.category !== cat) return false;
      if (!terms.length) return true;
      const hay = `${a.headline} ${a.subheadline} ${a.summary} ${a.tags.join(" ")} ${a.author} ${a.source.name}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    out = [...out].sort((a, b) => {
      if (sort === "score") return (b.importance || 0) - (a.importance || 0);
      const ta = new Date(a.publishedAt).getTime(), tb = new Date(b.publishedAt).getTime();
      return sort === "new" ? tb - ta : ta - tb;
    });
    return out;
  }, [index, q, cat, sort]);

  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
        <input type="text" placeholder="Headline, company, topic, author…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 220 }} aria-label="Search query" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All sections</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as "new" | "old" | "score")} aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
          <option value="score">Most important</option>
        </select>
      </div>
      <p className="meta">{results.length} of {index.length} archived articles</p>
      <div className="stack" style={{ marginTop: 10 }}>
        {results.slice(0, 60).map((a) => (
          <article key={a.slug}>
            <p className="kicker">{categoryName(a.category)}</p>
            <h3 className="hl hl-md"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
            <p className="dek">{a.subheadline}</p>
            <p className="meta">{a.author} · {formatWhen(a.publishedAt)}</p>
          </article>
        ))}
        {results.length === 0 && index.length > 0 && <p>No stories match. Try fewer words.</p>}
      </div>
    </div>
  );
}
