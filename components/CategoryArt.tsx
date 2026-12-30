import { categoryName } from "@/lib/content";

const COLORS: Record<string, [string, string]> = {
  ai: ["#101828", "#3b5bdb"],
  finance: ["#1b2a1b", "#2f7d32"],
  markets: ["#2a1206", "#b3541e"],
  business: ["#1f1b3a", "#5b4b8a"],
  technology: ["#0b2b3a", "#1d7a8c"],
  analysis: ["#2b1a0e", "#8a5a2b"],
};

export default function CategoryArt({ category, title, seed = 1, tall = false }: {
  category: string; title: string; seed?: number; tall?: boolean;
}) {
  const [dark, accent] = COLORS[category] || COLORS.business;
  const h = tall ? 320 : 170;
  const grid: number[] = [];
  for (let i = 0; i < 7; i++) grid.push(40 + i * 12);
  const bars = [3, 7, 1, 9, 5, 2, 8].map((v, i) => ((v + seed * (i + 2)) % 9) + 2);
  return (
    <svg
      className="art"
      viewBox={`0 0 800 ${h}`}
      role="img"
      aria-label={`Editorial illustration for ${categoryName(category)}: ${title}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="800" height={h} fill={dark} />
      {grid.map((x) => (
        <line key={x} x1={x * 10} y1="0" x2={x * 10} y2={h} stroke={accent} strokeOpacity="0.12" />
      ))}
      {bars.map((v, i) => (
        <rect
          key={i}
          x={70 + i * 95}
          y={h - 24 - v * (h / 18)}
          width="52"
          height={v * (h / 18)}
          fill={accent}
          fillOpacity={0.35 + (i % 3) * 0.18}
        />
      ))}
      <circle cx={650 - seed * 40} cy={58} r={34 + (seed % 3) * 6} fill="none" stroke={accent} strokeWidth="2" />
      <circle cx={650 - seed * 40} cy={58} r={12 + (seed % 2) * 4} fill={accent} fillOpacity="0.5" />
      <text x="24" y={h - 26} fill="#faf7f0" fontFamily="Georgia, serif" fontSize="15" fontStyle="italic">
        Daily Bugle editorial illustration · {categoryName(category)}
      </text>
    </svg>
  );
}
