import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { ProductList } from "@/components/product-list";
import { CATEGORIES } from "@/data/products";
import { getCategory, productsIn } from "@/lib/catalogue";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).id);
  return c ? { title: c.id === "service-kits" ? "Service, filter and cooling kits" : `${c.name} parts`, description: c.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategory((await params).id);
  if (!category) notFound();
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Categories", href: "/categories" }, { name: category.name }]} />
      <header className="page-h"><h1>{category.name}</h1><p>{category.description}</p></header>
      <div className="panel"><ProductList key={category.id} products={productsIn(category.id)} /></div>
    </div>
  );
}
