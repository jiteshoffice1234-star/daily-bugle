"use client";
import { useEffect, useState } from "react";
import type { MarketData } from "@/lib/content";
import { formatWhen } from "@/lib/format";

function Spark({ series, up }: { series: number[]; up: boolean }) {
  if (!series || series.length < 2) return null;
  const min = Math.min(...series), max = Math.max(...series);
  const span = max - min || 1;
  const pts = series
    .map((v, i) => `${(i / (series.length - 1)) * 100},${28 - ((v - min) / span) * 24}`)
    .join(" ");
  return (
    <svg width="80" height="30" viewBox="0 0 100 30" style={{ verticalAlign: "middle" }}>
      <polyline points={pts} fill="none" stroke={up ? "#0a6b2d" : "#a30d18"} strokeWidth="2" />
    </svg>
  );
}

export default function MarketStrip() {
  const [data, setData] = useState<MarketData | null>(null);
  const bp = process.env.NEXT_PUBLIC_BASE_PATH || "";
  useEffect(() => {
    fetch(`${bp}/data/market.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => {});
  }, [bp]);
  if (!data) return null;
  return (
    <div className="market-strip">
      <div className="container">
        <div className="market-inner">
          {data.items.map((m) => {
            const up = (m.changePct ?? 0) >= 0;
            return (
              <div className="market-item" key={m.symbol}>
                <div className="lbl">{m.label}</div>
                <div className="val">
                  {m.price != null ? m.price.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "—"}
                  {m.currency ? ` ${m.currency}` : ""}
                </div>
                <div className={up ? "up" : "down"}>
                  {m.changePct != null ? `${up ? "▲" : "▼"} ${Math.abs(m.changePct).toFixed(2)}%` : "—"}
                  <Spark series={m.series} up={up} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="market-note">
          Indicative, delayed market data ({data.asOf ? `as of ${formatWhen(data.asOf)}` : "last successful fetch"}). Not investment advice. Not a live feed.
        </div>
      </div>
    </div>
  );
}
