"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/data/types";
import { ProductCard } from "./product-card";

export function Shelf({ title, href, products }: { title: string; href?: string; products: Product[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8 });
  if (!products.length) return null;
  return (
    <section className="wrap block">
      <div className="panel">
        <div className="sec-h">
          <h2>{title}</h2>
          {href && <Link href={href} className="link">View all<span className="sr"> {title}</span></Link>}
        </div>
        <div className="rail-w">
          <div className="rail" ref={rail}>{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
          {products.length > 5 && (
            <>
              <button type="button" className="rail-btn l" onClick={() => move(-1)} aria-label={`${title}: back`}><ChevronLeft /></button>
              <button type="button" className="rail-btn r" onClick={() => move(1)} aria-label={`${title}: forward`}><ChevronRight /></button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
