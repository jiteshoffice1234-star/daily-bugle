"use client";
import { useState } from "react";

export default function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "unavailable">("idle");
  const endpoint = process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT || "";
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!endpoint) { setState("unavailable"); return; }
    try {
      await fetch(endpoint, { method: "POST", body: JSON.stringify({ email }) });
      setState("sent");
    } catch {
      setState("unavailable");
    }
  };
  return (
    <section className="newsletter">
      <div className="container newsletter-inner">
        <h2>The Bugle Brief</h2>
        <p style={{ margin: "0 0 14px" }}>
          The day&apos;s AI, markets and business reporting, in your inbox.
        </p>
        {state === "sent" ? (
          <p className="ok-box">Subscribed. A confirmation email is on its way.</p>
        ) : (
          <form onSubmit={submit}>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
            />{" "}
            <button type="submit">Subscribe</button>
          </form>
        )}
        {state === "unavailable" && (
          <p className="error-box">
            Newsletter delivery is not connected yet. The editor wires a mailing provider in site settings; your request was not sent.
          </p>
        )}
        <small>
          We store your email only to send the newsletter. Unsubscribe any time from any edition.
        </small>
      </div>
    </section>
  );
}
