"use client";

import { Check, CircleHelp, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/types";
import { setQuantity } from "@/lib/basket";
import { fits, money } from "@/lib/catalogue";
import { basketStore, vehicleStore } from "@/lib/store";

export function Price({ product: { price, guide } }: { product: Product }) {
  if (price !== null) return <p className="price">{money(price)}</p>;
  if (guide !== null) return <p className="price">{money(guide)} <span>typical UK price</span></p>;
  return <p className="price ask">Price on request</p>;
}

export function AddButton({ slug, className = "btn outline" }: { slug: string; className?: string }) {
  const basket = basketStore.use();
  const n = basket[slug] ?? 0;
  return (
    <button type="button" className={`${className}${n ? " added" : ""}`} onClick={() => basketStore.write(setQuantity(basket, slug, n + 1))}>
      <ShoppingBag />
      <span aria-live="polite">{n ? `In basket (${n})` : "Add to basket"}</span>
    </button>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const vehicle = vehicleStore.use();
  const fit = vehicle && fits(product, vehicle);
  return (
    <article className="card">
      <Link href={`/parts/${product.slug}`} className="thumb" tabIndex={-1} aria-hidden>
        <Image src={`/pecas/${product.image}.webp`} alt="" width={450} height={450} sizes="(max-width: 720px) 45vw, 220px" />
      </Link>
      <div className="card-body">
        <h3><Link href={`/parts/${product.slug}`}>{product.name}</Link></h3>
        {fit === "yes" && <p className="fit yes"><Check />Fits your car</p>}
        {fit === "check" && <p className="fit check"><CircleHelp />We check the fit</p>}
        {fit === "no" && <p className="fit no">Not for your car</p>}
        <Price product={product} />
        <AddButton slug={product.slug} />
      </div>
    </article>
  );
}
