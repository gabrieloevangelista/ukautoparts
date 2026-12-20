import { type Basket, basketTotal } from "@/lib/basket";
import { money } from "@/lib/catalogue";

export function OrderTotals({ basket }: { basket: Basket }) {
  const { pence, guide, unpriced } = basketTotal(basket);
  return (
    <>
      <dl className="totals">
        {pence > 0 && <div><dt>Priced parts</dt><dd>{money(pence)}</dd></div>}
        {guide > 0 && <div><dt>Typical UK price, total</dt><dd>{money(guide)}</dd></div>}
        {unpriced > 0 && <div><dt>{unpriced} {unpriced === 1 ? "part" : "parts"}</dt><dd>Price on request</dd></div>}
      </dl>
      {guide > 0 && <p className="muted small">A guide, not our quote. We confirm the final price, including VAT where it applies and any delivery charge, before you pay.</p>}
    </>
  );
}
