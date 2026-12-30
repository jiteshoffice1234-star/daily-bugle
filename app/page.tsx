import Link from "next/link";
import { getIndex } from "@/lib/content";
import { formatWhen, categoryName } from "@/lib/format";
import MarketStrip from "@/components/MarketStrip";
import StoryVisual from "@/components/StoryVisual";

function when(iso: string) { return formatWhen(iso); }

function SectionHead({ title, href }: { title: string; href: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      <Link href={href}>All {title.toLowerCase()} →</Link>
    </div>
  );
}

export default function Home() {
  const index = getIndex();
  if (!index.length) {
    return (
      <div className="container" style={{ padding: "60px 20px" }}>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: 34 }}>The presses are warming up</h1>
        <p>
          The Daily Bugle newsroom pipeline has not published its first edition yet.
          It runs automatically every two hours; check back shortly.
        </p>
      </div>
    );
  }
  const byFresh = [...index].sort((a, b) => (b.importance || 0) - (a.importance || 0));
  const featured = byFresh[0];
  const supporters = byFresh.slice(1, 3);
  const used = new Set([featured.slug, ...supporters.map((s) => s.slug)]);
  const latest = index.filter((a) => !used.has(a.slug)).slice(0, 12);
  const pick = (cat: string[], n: number) =>
    index.filter((a) => cat.includes(a.category) && !used.has(a.slug)).slice(0, n);
  const ai = pick(["ai"], 4);
  const fin = pick(["finance", "markets"], 4);
  const biz = pick(["business", "technology"], 4);
  const deep = index.filter((a) => a.wordCount >= 900).slice(0, 3);

  return (
    <>
      <MarketStrip />
      <div className="container">
        <section className="section">
          <SectionHead title="Main Headlines" href="/" />
          <div className="grid-lead">
            <article className="lead-story">
              <StoryVisual slug={featured.slug} headline={featured.headline} category={featured.category} image={(featured as { image?: never }).image} tall eager />
              <p className="kicker">{featured.developing ? "Developing story · " : ""}{categoryName(featured.category)}</p>
              <h3 className="hl hl-lg">
                <Link href={`/article/${featured.slug}/`}>{featured.headline}</Link>
              </h3>
              <p className="dek">{featured.subheadline}</p>
              <p className="meta">
                <b>{featured.author}</b> · {when(featured.publishedAt)} · {featured.wordCount} words
              </p>
            </article>
            <div className="stack">
              {supporters.map((s) => (
                <article key={s.slug}>
                  <StoryVisual slug={s.slug} headline={s.headline} category={s.category} image={(s as { image?: never }).image} />
                  <p className="kicker">{categoryName(s.category)}</p>
                  <h3 className="hl hl-md"><Link href={`/article/${s.slug}/`}>{s.headline}</Link></h3>
                  <p className="dek">{s.subheadline}</p>
                  <p className="meta">{when(s.publishedAt)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <SectionHead title="Latest News" href="/" />
          <div className="stack">
            {latest.map((a) => (
              <article key={a.slug}>
                <p className="kicker">{a.developing ? "Developing · " : ""}{categoryName(a.category)}</p>
                <h3 className="hl hl-md"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
                <p className="dek">{a.subheadline}</p>
                <p className="meta">{a.author} · {when(a.publishedAt)}{a.updatedAt ? ` · updated ${when(a.updatedAt)}` : ""}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="AI News" href="/category/ai/" />
          <div className="grid-3">
            {ai.map((a) => (
              <article key={a.slug}>
                <StoryVisual slug={a.slug} headline={a.headline} category={a.category} image={(a as { image?: never }).image} />
                <p className="kicker">{categoryName(a.category)}</p>
                <h3 className="hl hl-sm"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
                <p className="dek">{a.subheadline}</p>
                <p className="meta">{when(a.publishedAt)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="Finance News" href="/category/finance/" />
          <div className="grid-3">
            {fin.map((a) => (
              <article key={a.slug}>
                <StoryVisual slug={a.slug} headline={a.headline} category={a.category} image={(a as { image?: never }).image} />
                <p className="kicker">{categoryName(a.category)}</p>
                <h3 className="hl hl-sm"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
                <p className="dek">{a.subheadline}</p>
                <p className="meta">{when(a.publishedAt)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="Business & Technology" href="/category/business/" />
          <div className="grid-3">
            {biz.map((a) => (
              <article key={a.slug}>
                <StoryVisual slug={a.slug} headline={a.headline} category={a.category} image={(a as { image?: never }).image} />
                <p className="kicker">{categoryName(a.category)}</p>
                <h3 className="hl hl-sm"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
                <p className="dek">{a.subheadline}</p>
                <p className="meta">{when(a.publishedAt)}</p>
              </article>
            ))}
          </div>
        </section>

        {deep.length > 0 && (
          <section className="section">
            <SectionHead title="Deep Analysis" href="/category/analysis/" />
            <div className="stack">
              {deep.map((a) => (
                <article key={a.slug}>
                  <p className="kicker">{categoryName(a.category)}</p>
                  <h3 className="hl hl-md"><Link href={`/article/${a.slug}/`}>{a.headline}</Link></h3>
                  <p className="dek">{a.subheadline}</p>
                  <p className="meta">{a.wordCount} words · {when(a.publishedAt)}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
