import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container" style={{ padding: "60px 20px" }}>
      <h1 style={{ fontFamily: "var(--serif)", fontSize: 40 }}>Page not found</h1>
      <p>The story you are looking for is not in our archive.</p>
      <p><Link className="btn" href="/">Back to the front page</Link></p>
    </div>
  );
}
