"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ArticleMeta, RunLog } from "@/lib/content";
import { formatWhen, categoryName, CATEGORIES } from "@/lib/format";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function AdminClient() {
  const expectedHash = process.env.NEXT_PUBLIC_ADMIN_PASSWORD_HASH || "";
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [index, setIndex] = useState<ArticleMeta[]>([]);
  const [logs, setLogs] = useState<RunLog[]>([]);
  const bp = process.env.NEXT_PUBLIC_BASE_PATH || "";

  useEffect(() => {
    if (!authed) return;
    Promise.all([
      fetch(`${bp}/data/index.json`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${bp}/data/logs.json`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([i, l]) => { setIndex(i); setLogs(l); })
      .catch(() => {});
  }, [authed, bp]);

  const stats = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 3600 * 1000;
    const today = index.filter((a) => now - new Date(a.publishedAt).getTime() < dayMs).length;
    const updatedToday = index.filter((a) => a.updatedAt && now - new Date(a.updatedAt).getTime() < dayMs).length;
    const last = logs[0];
    const failures = logs.reduce((n, l) => n + (l.errors?.length || 0), 0);
    const failedSources = last ? last.sources.filter((s) => s.status !== "ok") : [];
    return { total: index.length, today, updatedToday, failures, failedSources, last };
  }, [index, logs]);

  if (!expectedHash) {
    return <p className="error-box">Admin access is not configured in this build. Set the ADMIN_PASSWORD secret so the deployment bakes an access hash.</p>;
  }

  if (!authed) {
    return (
      <div style={{ maxWidth: 420 }}>
        <p style={{ fontSize: 14.5 }}>Enter the editor password. Access attempts are not logged; this gate is a light guard for a static deployment, not a hardened security boundary.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const h = await sha256(pw);
            if (h === expectedHash) { setAuthed(true); setError(""); }
            else setError("That password does not match.");
          }}
        >
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Editor password" aria-label="Editor password" />
          {" "}
          <button className="btn" type="submit">Unlock</button>
        </form>
        {error && <p className="error-box">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <table className="data" style={{ maxWidth: 720, marginBottom: 22 }}>
        <tbody>
          <tr><th>Total published articles</th><td>{stats.total}</td></tr>
          <tr><th>Published in the last 24h</th><td>{stats.today}</td></tr>
          <tr><th>Updated in the last 24h</th><td>{stats.updatedToday}</td></tr>
          <tr><th>Last successful pipeline run</th><td>{stats.last ? formatWhen(stats.last.finishedAt) : "none yet"}</td></tr>
          <tr><th>Next scheduled update</th><td>every 2 hours on even IST hours (00:00, 02:00 … 22:00); runs may slip a few minutes on shared runners</td></tr>
          <tr><th>Recorded pipeline errors</th><td>{stats.failures}</td></tr>
        </tbody>
      </table>

      <div className="section-head"><h2>Source monitoring</h2><Link href="/info/sources/">Source list</Link></div>
      {stats.last ? (
        <table className="data" style={{ maxWidth: 720, marginBottom: 22 }}>
          <thead><tr><th>Source</th><th>Status</th><th>Items in last run</th></tr></thead>
          <tbody>
            {stats.last.sources.map((s: { name: string; status: string; items: number }, i: number) => (
              <tr key={i}><td>{s.name}</td><td className={s.status === "ok" ? "up" : "down"}>{s.status}</td><td>{s.items}</td></tr>
            ))}
          </tbody>
        </table>
      ) : <p className="meta">No pipeline run recorded yet.</p>}

      <div className="section-head"><h2>Recent runs</h2></div>
      <table className="data" style={{ maxWidth: 900, marginBottom: 22 }}>
        <thead><tr><th>Finished</th><th>Trigger</th><th>New</th><th>Updated</th><th>Duplicates</th><th>Errors</th></tr></thead>
        <tbody>
          {logs.slice(0, 12).map((l, i) => (
            <tr key={i}>
              <td>{formatWhen(l.finishedAt)}</td>
              <td>{l.trigger}</td>
              <td>{(l.counts?.briefs || 0) + (l.counts?.llmArticles || 0)}</td>
              <td>{l.counts?.updated || 0}</td>
              <td>{l.duplicatesRemoved || 0}</td>
              <td>{l.errors?.length || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="section-head"><h2>Editing &amp; publishing</h2></div>
      <p style={{ fontSize: 14.5, maxWidth: 720 }}>
        Articles are files in the repository, so edits, unpublishing and image swaps happen through GitHub
        (edit <code>content/articles/&lt;slug&gt;.json</code> and merge; the next build republishes). Full-text search,
        category management and SEO settings are config-driven in the repo. Newsletter delivery needs a mailing
        provider endpoint; until one is set, the subscribe form reports itself as disconnected.
      </p>
      <p><a className="btn" href="https://github.com/jiteshoffice1234-star/daily-bugle" target="_blank" rel="noopener noreferrer">Open the newsroom repo</a></p>
    </div>
  );
}
