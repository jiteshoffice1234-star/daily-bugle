import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getIndex, categoryBanner, assetSrc } from "@/lib/content";
import { categoryName, CATEGORIES } from "@/lib/format";
import StoryVisual from "@/components/StoryVisual";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  return { title: `${categoryName(params.category)} News`, alternates: { canonical: `/category/${params.category}/` } };
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const name = categoryName(params.category);
  if (!CATEGORIES.some((c) => c.slug === params.category)) notFound();
  const articles = getIndex().filter((a) => a.category === params.category);
  const [lead, ...rest] = articles;
  const banner = categoryBanner(params.category);
  return (
    <div className="container">
      <div className="section-head" style={{ marginTop: 24 }}>
        <h2>{name}</h2>
        <span className="meta">{articles.length} articles in the archive</span>
      </div>
      {articles.length === 0 && <p>Nothing published in this section yet.</p>}
      {banner && (
        <figure className="hero-figure" style={{ marginTop: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cat-banner" src={assetSrc(banner.src)} alt={banner.alt} width={banner.width} height={banner.height} />
          <figcaption className="credit">{banner.credit} · illustrative artwork, not a photograph of a reported event</figcaption>
        </figure>
      )}
      {lead && (
        <article style={{ marginBottom: 30 }}>
          <StoryVisual slug={lead.slug} headline={lead.headline} category={lead.category} image={(lead as { image?: never }).image} tall eager />
          <h3 className="hl hl-lg" style={{ marginTop: 10 }}>
            <Link href={`/article/${lead.slug}/`}>{lead.headline}</Link>
          </h3>
          <p className="dek">{lead.subheadline}</p>
          <p className="meta">{lead.author} · {new Date(lead.publishedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })} IST</p>
        </article>
      )}
      <div className="grid-3">
        {rest.map((a) => (
          <article key={a.slug}>
            <StoryVisual slug={a.slug} headline={a.headline} category={a.category} image={(a as { image?: never }).image} />
            <h3 className="hl hl-sm"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
            <p className="dek">{a.subheadline}</p>
            <p className="meta">{new Date(a.publishedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })} IST</p>
          </article>
        ))}
      </div>
    </div>
  );
}
