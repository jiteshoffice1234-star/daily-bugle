import type { Metadata } from "next";
export const metadata: Metadata = { title: "Search", alternates: { canonical: "/search/" } };
import SearchClient from "@/components/SearchClient";

export default function SearchPage() {
  return (
    <div className="container" style={{ padding: "30px 20px" }}>
      <div className="section-head"><h2>Search the archive</h2></div>
      <SearchClient />
    </div>
  );
}
