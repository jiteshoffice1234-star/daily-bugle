"use client";
import { useEffect, useState } from "react";
import type { BreakingData } from "@/lib/content";
import { formatWhen } from "@/lib/format";

export default function BreakingBar() {
  const [data, setData] = useState<BreakingData | null>(null);
  const bp = process.env.NEXT_PUBLIC_BASE_PATH || "";
  useEffect(() => {
    fetch(`${bp}/data/breaking.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => {});
  }, [bp]);
  if (!data || !data.items?.length) return null;
  const top = data.items[0];
  return (
    <div className="breaking">
      <div className="container breaking-inner">
        <span className="breaking-label">Breaking</span>
        <a href={top.url} target="_blank" rel="noopener noreferrer">{top.headline}</a>
        <time>{formatWhen(top.publishedAt)}</time>
        <small style={{ opacity: 0.8, fontSize: 11 }}>{top.source}</small>
      </div>
    </div>
  );
}
