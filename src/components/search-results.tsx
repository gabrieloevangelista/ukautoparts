"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/data/products";
import { search } from "@/lib/catalogue";
import { ProductList } from "./product-list";

export function SearchResults() {
  const q = (useSearchParams().get("q") ?? "").trim();
  const found = search(q);
  return (
    <>
      <header className="page-h">
        <h1>{q ? `Results for “${q}”` : "Search parts"}</h1>
        {!q && <p>Use the search box above. Try an engine code such as N55, a chassis such as W176, or a symptom.</p>}
      </header>
      {found.length > 0 ? (
        <div className="panel"><ProductList key={q} products={found} /></div>
      ) : (
        <div className="panel empty">
          <p>{q ? "Nothing matches all of those words. Try fewer words or browse a category." : "Or browse a category."}</p>
          <div className="chips wrap-chips">{CATEGORIES.map((c) => <Link key={c.id} href={`/category/${c.id}`}>{c.name}</Link>)}</div>
        </div>
      )}
    </>
  );
}
