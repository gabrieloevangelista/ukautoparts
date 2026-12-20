import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/search-results";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return <div className="wrap page"><Suspense fallback={<h1>Search parts</h1>}><SearchResults /></Suspense></div>;
}
