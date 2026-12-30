import type { Metadata } from "next";
import Link from "next/link";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import LiveClock from "@/components/LiveClock";
import BreakingBar from "@/components/BreakingBar";
import NewsletterForm from "@/components/NewsletterForm";
import { getIndex, getLatestLog } from "@/lib/content";
import { formatWhen, CATEGORIES } from "@/lib/format";

const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "700", "800", "900"],
  variable: "--font-serif",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://jiteshoffice1234-star.github.io/daily-bugle";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DAILY BUGLE | The World Moves. We Report.",
    template: "%s | DAILY BUGLE",
  },
  description:
    "Independent digital publication covering artificial intelligence, financial markets, business, economics, technology and global developments.",
  openGraph: {
    type: "website",
    siteName: "DAILY BUGLE",
    title: "DAILY BUGLE | The World Moves. We Report.",
    description:
      "Independent digital publication covering artificial intelligence, financial markets, business, economics, technology and global developments.",
  },
  twitter: { card: "summary_large_image", site: "@dailybugle" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const index = getIndex();
  const latest = index[0];
  const lastLog = getLatestLog();
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "NewsMediaOrganization",
              name: "DAILY BUGLE",
              url: SITE_URL,
              slogan: "The World Moves. We Report.",
            }),
          }}
        />
        <header className="masthead">
          <div className="container">
            <div className="masthead-top">
              <span><LiveClock /></span>
              <span>Independent · AI, Finance &amp; Technology</span>
              <span>
                Last update:{" "}
                <b>{latest ? formatWhen(latest.publishedAt) : "starting up"}</b>
                {lastLog?.finishedAt ? ` · pipeline ran ${formatWhen(lastLog.finishedAt)}` : ""}
              </span>
            </div>
            <div className="masthead-main">
              <svg className="logo-seal" width="58" height="58" viewBox="0 0 58 58" aria-hidden="true">
                <circle cx="29" cy="29" r="27" fill="none" stroke="#16130f" strokeWidth="2" />
                <circle cx="29" cy="29" r="22" fill="#16130f" />
                <text x="29" y="37" textAnchor="middle" fill="#faf7f0" fontFamily="Georgia, serif" fontSize="20" fontWeight="bold">DB</text>
              </svg>
              <h1 className="logotype">Daily Bugle</h1>
            </div>
            <p className="tagline">The World Moves. We Report.</p>
          </div>
          <BreakingBar />
          <nav className="navbar">
            <div className="container navbar-inner">
              <Link href="/">Front Page</Link>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}/`}>{c.name}</Link>
              ))}
              <Link href="/search/">Search</Link>
              <Link href="/info/sources/">Sources</Link>
            </div>
          </nav>
        </header>
        <main>{children}</main>
        <section className="newsletter">
          <div className="container newsletter-inner">
            <h2>The Bugle Brief</h2>
            <p style={{ margin: "0 0 14px" }}>The day&apos;s AI, markets and business reporting, in your inbox.</p>
            <NewsletterForm />
          </div>
        </section>
        <footer className="site-footer">
          <div className="container">
            <div className="footer-cols">
              <div>
                <h4>DAILY BUGLE</h4>
                <p style={{ maxWidth: 260 }}>
                  An independent, automated digital newspaper covering artificial intelligence,
                  financial markets, business, economics and technology, with a focus on India
                  and global developments.
                </p>
              </div>
              <div>
                <h4>The Paper</h4>
                <ul>
                  <li><Link href="/info/about/">About</Link></li>
                  <li><Link href="/info/editorial-policy/">Editorial Policy</Link></li>
                  <li><Link href="/info/corrections/">Corrections</Link></li>
                  <li><Link href="/info/sources/">Sources</Link></li>
                </ul>
              </div>
              <div>
                <h4>Legal</h4>
                <ul>
                  <li><Link href="/info/contact/">Contact</Link></li>
                  <li><Link href="/info/privacy/">Privacy</Link></li>
                  <li><Link href="/info/terms/">Terms</Link></li>
                </ul>
              </div>
              <div>
                <h4>Newsroom</h4>
                <ul>
                  <li><a href="https://github.com/jiteshoffice1234-star/daily-bugle" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                  <li><Link href="/rss.xml/">RSS</Link></li>
                  <li><Link href="/admin/">Editor</Link></li>
                </ul>
              </div>
            </div>
            <div className="footer-base">
              © {new Date().getFullYear()} DAILY BUGLE. Independent publication. Articles carry their
              sources; quotations are never invented. Market data is delayed and indicative, not advice.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
