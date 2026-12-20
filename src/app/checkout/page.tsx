import type { Metadata } from "next";
import { Checkout } from "@/components/checkout";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return <div className="wrap page"><Checkout /></div>;
}
