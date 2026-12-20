"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { basketCount, basketLines, MAX_QUANTITY, setQuantity } from "@/lib/basket";
import { fits } from "@/lib/catalogue";
import { basketStore, vehicleStore } from "@/lib/store";
import { OrderTotals } from "./order-totals";
import { Plate } from "./plate";
import { Price } from "./product-card";

export function BasketView() {
  const basket = basketStore.use();
  const vehicle = vehicleStore.use();
  const lines = basketLines(basket);

  if (!lines.length)
    return (
      <div className="panel empty">
        <h1>Your basket is empty</h1>
        <p>Add parts and send them as one order.</p>
        <Link href="/categories" className="btn plate-btn">Browse categories</Link>
      </div>
    );

  const misfits = vehicle ? lines.filter(({ product }) => fits(product, vehicle) === "no").length : 0;
  return (
    <>
      <header className="page-h"><h1>Basket ({basketCount(basket)})</h1></header>
      <div className="basket">
        <ul className="panel lines">
          {lines.map(({ product, quantity }) => {
            const change = (n: number) => basketStore.write(setQuantity(basket, product.slug, n));
            return (
              <li key={product.slug}>
                <Image src={`/pecas/${product.image}.webp`} alt="" width={120} height={120} />
                <div>
                  <Link href={`/parts/${product.slug}`}>{product.name}</Link>
                  <Price product={product} />
                  {vehicle && fits(product, vehicle) === "no" && <p className="fit no">Not for your car</p>}
                </div>
                <div className="qty" role="group" aria-label={`Quantity of ${product.name}`}>
                  <button type="button" onClick={() => change(quantity - 1)} aria-label="One less"><Minus /></button>
                  <output>{quantity}</output>
                  <button type="button" onClick={() => change(quantity + 1)} disabled={quantity >= MAX_QUANTITY} aria-label="One more"><Plus /></button>
                </div>
                <button type="button" className="icon-btn" onClick={() => change(0)} aria-label={`Remove ${product.name}`}><Trash2 /></button>
              </li>
            );
          })}
        </ul>
        <section className="panel summary">
          <h2>Summary</h2>
          <Plate />
          {misfits > 0 && <p className="warn">{misfits === 1 ? "One part is" : `${misfits} parts are`} not listed for this car.</p>}
          <OrderTotals basket={basket} />
          <Link href="/checkout" className="btn plate-btn big">Go to checkout</Link>
        </section>
      </div>
    </>
  );
}
