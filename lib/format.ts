export function formatWhen(iso: string | null | undefined): string {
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

export const CATEGORIES = [
  { slug: "ai", name: "AI" },
  { slug: "finance", name: "Finance" },
  { slug: "markets", name: "Markets" },
  { slug: "business", name: "Business" },
  { slug: "technology", name: "Technology" },
  { slug: "analysis", name: "Analysis" },
];

export function categoryName(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}
