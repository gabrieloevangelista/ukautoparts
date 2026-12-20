import type { Metadata } from "next";
import { BasketView } from "@/components/basket-view";

export const metadata: Metadata = { title: "Basket" };

export default function BasketPage() {
  return <div className="wrap page"><BasketView /></div>;
}
