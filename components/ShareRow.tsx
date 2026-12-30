"use client";
export default function ShareRow({ url, headline }: { url: string; headline: string }) {
  const enc = encodeURIComponent;
  return (
    <div className="share-row">
      <a href={`https://twitter.com/intent/tweet?text=${enc(headline)}&url=${enc(url)}`} target="_blank" rel="noopener noreferrer">Share on X</a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href={`https://api.whatsapp.com/send?text=${enc(headline + " " + url)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <button onClick={() => navigator.clipboard?.writeText(url)}>Copy link</button>
    </div>
  );
}
