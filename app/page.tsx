import Link from "next/link";
import { getIndex, type ArticleMeta } from "@/lib/content";
import { formatWhen, formatTime, formatEditionDate, categoryName } from "@/lib/format";
import MarketStrip from "@/components/MarketStrip";
import StoryVisual from "@/components/StoryVisual";

/**
 * Front page, redesigned as a newspaper front page rather than a card wall:
 * - one lead story carries the large image (top story with artwork wins
 *   the lead slot when several are close in importance)
 * - Top Stories, Editor's Picks, Latest Wire and Finance are typographic:
 *   numbers, labels and rules instead of a generic graphic on every card
 * - every headline appears exactly once, in the job it belongs to: the
 *   `used` set is threaded through every section so nothing repeats
 * - the wire is timestamps + headlines only, so raw feed metadata
 *   (URLs, points, comment counts) can never leak onto the page
 */

function SectionHead({ title, href }: { title: string; href?: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {href ? <Link href={href}>All {title.toLowerCase()} →</Link> : null}
    </div>
  );
}

/** Take up to `n` unused articles matching `pred`, marking each as used. */
function takeFrom(
  pool: ArticleMeta[],
  pred: (a: ArticleMeta) => boolean,
  n: number,
  used: Set<string>
): ArticleMeta[] {
  const out: ArticleMeta[] = [];
  for (const a of pool) {
    if (out.length >= n) break;
    if (used.has(a.slug) || !pred(a)) continue;
    used.add(a.slug);
    out.push(a);
  }
  return out;
}

/**
 * The big figure for the finance strip, taken verbatim from the story's own
 * headline/summary (a percentage, bps move, or money amount). Falls back to
 * the desk label — never an invented number.
 */
function financeFigure(a: ArticleMeta): string {
  const hay = `${a.headline} ${a.summary || ""}`;
  // Any real number in the story's own text; the plain-number pass skips
  // bare years (2026) so the figure is a story number, not a date.
  const plain = (s: string) =>
    s.match(/(?<![\d.,])(?!19\d{2}(?!\d)|20\d{2}(?!\d))(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/)?.[0];
  const m =
    hay.match(/\d+(?:\.\d+)?\s*(?:%|bps)\b/i)?.[0] ||
    hay.match(/[$₹]\s*\d[\d,]*(?:\.\d+)?\s*(?:bn|billion|trillion|mn|million|crore|lakh)?/i)?.[0] ||
    hay.match(/\b\d+(?:\.\d+)?\s*(?:billion|trillion)\b/i)?.[0] ||
    plain(a.headline) ||
    plain(a.summary || "");
  return m ? m.replace(/\s+/g, " ").trim() : categoryName(a.category);
}

export default function Home() {
  const index = getIndex();
  if (!index.length) {
    return (
      <div className="container" style={{ padding: "60px 20px" }}>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: 34 }}>The presses are warming up</h1>
        <p>
          The Daily Bugle newsroom pipeline has not published its first edition yet.
          It runs automatically every hour; check back shortly.
        </p>
      </div>
    );
  }

  const byImportance = [...index].sort((a, b) => (b.importance || 0) - (a.importance || 0));
  const byFresh = [...index].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const used = new Set<string>();

  // Lead: the most important story; prefer one with real artwork among the
  // top few so the front page opens with a genuine image, not clip-art.
  const lead =
    byImportance.slice(0, 5).find((a) => a.image) || byImportance[0];
  used.add(lead.slug);

  const supporters = takeFrom(byImportance, () => true, 3, used);

  // Editor's picks: substantial reads first (deep stories), then the next
  // most important unused stories. Marked used so the wire can't repeat them.
  const picks = [
    ...takeFrom(byImportance, (a) => a.wordCount >= 600, 3, used),
  ];
  if (picks.length < 3) picks.push(...takeFrom(byImportance, () => true, 3 - picks.length, used));

  const wire = takeFrom(byFresh, () => true, 8, used);

  const finance = takeFrom(
    byImportance,
    (a) => a.category === "finance" || a.category === "markets",
    3,
    used
  );

  return (
    <>
      <div className="container">
        <div className="edition-line">
          <span>{formatEditionDate()}</span>
          <span>India &amp; Global Markets</span>
          <span>Hourly Edition</span>
        </div>
      </div>
      <MarketStrip />
      <div className="container">
        <section className="section">
          <div className="front-grid">
            <article className="lead-story">
              <StoryVisual
                slug={lead.slug}
                headline={lead.headline}
                category={lead.category}
                image={lead.image}
                tall
                eager
              />
              <p className="kicker">
                Lead Story · {lead.developing ? "Developing · " : ""}
                {categoryName(lead.category)}
              </p>
              <h2 className="hl hl-lg">
                <Link href={`/article/${lead.slug}/`}>{lead.headline}</Link>
              </h2>
              <p className="dek">{lead.subheadline}</p>
              <p className="meta">
                <b>{lead.author}</b> · {formatWhen(lead.publishedAt)} · {lead.wordCount} words
              </p>
            </article>

            {supporters.length > 0 && (
              <aside className="top-stories">
                <p className="kicker">Top Stories</p>
                {supporters.map((s, i) => (
                  <div className="top-num" key={s.slug}>
                    <span className="top-n">{i + 1}</span>
                    <div>
                      <h3 className="hl hl-md">
                        <Link href={`/article/${s.slug}/`}>{s.headline}</Link>
                      </h3>
                      <p className="dek">{s.subheadline}</p>
                      <p className="meta">
                        {categoryName(s.category)} · {formatTime(s.publishedAt)} IST
                      </p>
                    </div>
                  </div>
                ))}
              </aside>
            )}
          </div>
        </section>

        {picks.length > 0 && (
          <section className="section">
            <SectionHead title="Editor's Picks" />
            <div className="picks-grid">
              {picks.map((a, i) => (
                <article key={a.slug} className={`pick pick-${i + 1}`}>
                  <p className="kicker">
                    {categoryName(a.category)} · {a.wordCount >= 600 ? "Long Read" : "Worth Your Time"}
                  </p>
                  <h3 className="hl hl-md">
                    <Link href={`/article/${a.slug}/`}>{a.headline}</Link>
                  </h3>
                  <p className="dek">{a.subheadline}</p>
                  <p className="meta">{formatWhen(a.publishedAt)}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {wire.length > 0 && (
          <section className="section">
            <SectionHead title="Latest Wire" />
            <div className="wire-list">
              {wire.map((a) => (
                <div className="wire-row" key={a.slug}>
                  <span className="wire-time">{formatTime(a.publishedAt)}</span>
                  <Link href={`/article/${a.slug}/`} className="wire-headline">
                    {a.headline}
                  </Link>
                  <span className="wire-cat">{categoryName(a.category)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {finance.length > 0 && (
          <section className="section">
            <SectionHead title="Finance" href="/category/finance/" />
            <div className="fin-strip">
              {finance.map((a) => (
                <article key={a.slug} className="fin-item">
                  <div className="fin-big">{financeFigure(a)}</div>
                  <h3 className="hl hl-sm">
                    <Link href={`/article/${a.slug}/`}>{a.headline}</Link>
                  </h3>
                  <p className="fin-note">{a.subheadline}</p>
                </article>
              ))}
            </div>
            <p className="meta" style={{ marginTop: 8 }}>
              Figures are as reported by the cited sources. Market data above is delayed and indicative, not advice.
            </p>
          </section>
        )}
      </div>
    </>
  );
}
