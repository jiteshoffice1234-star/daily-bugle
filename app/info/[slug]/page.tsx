import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";

type InfoPage = { slug: string; title: string; updated: string; paragraphs: string[] };

function pages(): InfoPage[] {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "info.json"), "utf8"));
  } catch {
    return [];
  }
}

export function generateStaticParams() {
  return pages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = pages().find((x) => x.slug === params.slug);
  return p ? { title: p.title, alternates: { canonical: `/info/${p.slug}/` } } : {};
}

export default function InfoPage({ params }: { params: { slug: string } }) {
  const page = pages().find((x) => x.slug === params.slug);
  if (!page) notFound();
  return (
    <div className="container article-page" style={{ paddingBottom: 30 }}>
      <header className="article-head">
        <h1>{page.title}</h1>
        <div className="byline">Last reviewed {page.updated}</div>
      </header>
      <div className="article-body" style={{ fontSize: 16.5 }}>
        {page.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </div>
  );
}
