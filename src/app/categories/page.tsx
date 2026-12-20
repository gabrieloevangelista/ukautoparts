import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { MakeTiles } from "@/components/make-tiles";
import { CATEGORIES, DEPARTMENTS } from "@/data/products";
import { productsIn } from "@/lib/catalogue";

export const metadata: Metadata = { title: "All categories" };

export default function CategoriesPage() {
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Categories" }]} />
      <header className="page-h"><h1>All categories</h1></header>
      {DEPARTMENTS.map((d) => (
        <section key={d.id} className="dept">
          <h2>{d.name}</h2>
          <div className="cat-grid">
            {CATEGORIES.filter((c) => c.department === d.id).map((c) => (
              <Link key={c.id} href={`/category/${c.id}`}>
                <Image src={`/pecas/${c.image}.webp`} alt="" width={300} height={300} sizes="(max-width: 720px) 40vw, 200px" />
                <strong>{c.name}</strong>
                <span>{productsIn(c.id).length} parts</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <section className="dept"><h2>By make</h2><MakeTiles /></section>
    </div>
  );
}
