import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getIndex, getArticle as loadArticle, assetSrc } from "@/lib/content";
import { categoryName } from "@/lib/format";
import CategoryArt from "@/components/CategoryArt";
import ShareRow from "@/components/ShareRow";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://jiteshoffice1234-star.github.io/daily-bugle";

export function generateStaticParams() {
  return getIndex().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = loadArticle(params.slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.headline,
    description: article.summary.slice(0, 300),
    alternates: { canonical: `/article/${article.slug}/` },
    openGraph: {
      type: "article",
      title: article.headline,
      description: article.summary.slice(0, 300),
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      url: `${SITE_URL}/article/${article.slug}/`,
    },
    twitter: { card: "summary_large_image", title: article.headline, description: article.summary.slice(0, 300) },
  };
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const article = getArticle(params.slug);
  if (!article) notFound();
  const toc = article.body.filter((b) => b.type === "h2");
  const related = getIndex().filter((a) => a.slug !== article.slug && a.category === article.category).slice(0, 4);
  const url = `${SITE_URL}/article/${article.slug}/`;
  const updated = article.updatedAt || article.publishedAt;
  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: article.headline,
            description: article.summary,
            datePublished: article.publishedAt,
            dateModified: updated,
            author: { "@type": "Organization", name: article.author },
            publisher: { "@type": "Organization", name: "DAILY BUGLE" },
            mainEntityOfPage: url,
            articleSection: categoryName(article.category),
            keywords: article.tags.join(", "),
            isAccessibleForFree: true,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Front Page", item: SITE_URL + "/" },
              { "@type": "ListItem", position: 2, name: categoryName(article.category), item: `${SITE_URL}/category/${article.category}/` },
              { "@type": "ListItem", position: 3, name: article.headline, item: url },
            ],
          }),
        }}
      />
      <article className="article-page">
        <header className="article-head">
          <p className="kicker">
            {article.developing ? "Developing story · " : ""}
            <Link href={`/category/${article.category}/`}>{categoryName(article.category)}</Link>
          </p>
          <h1>{article.headline}</h1>
          {article.subheadline && <p className="standfirst">{article.subheadline}</p>}
          <div className="byline">
            By <b>{article.author}</b> · Published {new Date(article.publishedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })} IST
            {article.updatedAt && <> · Last updated {new Date(article.updatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })} IST</>}
            {" "}| {Math.max(1, Math.round(article.wordCount / 220))} min read
          </div>
        </header>
        {article.image ? (
          <figure className="hero-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetSrc(article.image.src)} alt={article.image.alt} width={article.image.width} height={article.image.height} />
            <figcaption className="credit">{article.image.credit} · illustrative artwork, not a documentary photograph of the reported event</figcaption>
          </figure>
        ) : (
          <>
            <CategoryArt category={article.category} title={article.headline} seed={article.slug.length} tall />
            <p className="credit">Illustrative category artwork for visual context; this is not a documentary photograph of the reported event.</p>
          </>
        )}
        <ShareRow url={url} headline={article.headline} />
        {toc.length >= 3 && (
          <nav className="toc" aria-label="Table of contents">
            <b>In this article</b>
            <ol>
              {toc.map((b, i) => (
                <li key={i}><a href={`#s-${i}`}>{(b as { text: string }).text}</a></li>
              ))}
            </ol>
          </nav>
        )}
        {article.updates?.length ? (
          <div className="updates-block">
            <b>Updates:</b>
            {article.updates.map((u, i) => (
              <p key={i} style={{ margin: "6px 0 0" }}>
                <i>{new Date(u.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })} IST</i> — {u.text}
              </p>
            ))}
          </div>
        ) : null}
        <div className="article-body">
          {article.body.map((b, i) => {
            if (b.type === "h2") {
              const idx = article.body.slice(0, i + 1).filter((x) => x.type === "h2").length - 1;
              return <h2 key={i} id={`s-${idx}`}>{b.text}</h2>;
            }
            if (b.type === "note") return <p key={i} className="note">{b.text}</p>;
            if (b.type === "list") return <ul key={i}>{b.items.map((li, j) => <li key={j}>{li}</li>)}</ul>;
            return <p key={i}>{b.text}</p>;
          })}
          <p className="note">
            {article.editorialNote}
          </p>
        </div>
        <section className="sources">
          <h3>Sources &amp; further reading</h3>
          <ul>
            {article.sources.map((s, i) => (
              <li key={i}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a> — {s.url}
              </li>
            ))}
          </ul>
        </section>
        {related.length > 0 && (
          <section className="section">
            <div className="section-head"><h2>Related stories</h2></div>
            <div className="stack">
              {related.map((r) => (
                <article key={r.slug}>
                  <p className="kicker">{categoryName(r.category)}</p>
                  <h3 className="hl hl-sm"><Link href={`/article/${r.slug}/`}>{r.headline}</Link></h3>
                  <p className="meta">{r.author} · {new Date(r.publishedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })} IST</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
