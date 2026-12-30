"use client";
import { useState } from "react";

export default function NewsletterForm() {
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
  if (state === "sent") return <p className="ok-box">Subscribed. A confirmation email is on its way.</p>;
  return (
    <div>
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
      {state === "unavailable" && (
        <p className="error-box">Newsletter delivery is not connected yet. Nothing was sent.</p>
      )}
      <small>We store your email only to send the newsletter. Unsubscribe any time.</small>
    </div>
  );
}
