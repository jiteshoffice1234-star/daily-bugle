import type { Metadata } from "next";
export const metadata: Metadata = { title: "Newsroom Admin", robots: { index: false, follow: false } };
import AdminClient from "@/components/AdminClient";

export default function AdminPage() {
  return (
    <div className="container" style={{ padding: "30px 20px" }}>
      <div className="section-head"><h2>Newsroom Control Centre</h2></div>
      <AdminClient />
    </div>
  );
}
