import type { Product, Vehicle } from "@/data/types";
import { getProduct, money, vehicleLabel } from "./catalogue";

export type Basket = Record<string, number>;

export const MAX_QUANTITY = 20;

/** Drops unknown parts and bad quantities, so an old or edited basket never breaks the page. */
export function cleanBasket(value: unknown): Basket {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([slug, n]) => getProduct(slug) && Number.isInteger(n) && (n as number) > 0 && (n as number) <= MAX_QUANTITY,
    ),
  ) as Basket;
}

export function setQuantity(basket: Basket, slug: string, quantity: number): Basket {
  const next = { ...basket };
  const n = Math.min(Math.trunc(quantity), MAX_QUANTITY);
  if (n > 0) next[slug] = n;
  else delete next[slug];
  return next;
}

export const basketLines = (basket: Basket) =>
  Object.entries(basket).flatMap(([slug, quantity]) => {
    const product: Product | undefined = getProduct(slug);
    return product ? [{ product, quantity }] : [];
  });

export const basketCount = (basket: Basket) => Object.values(basket).reduce((a, b) => a + b, 0);

export function basketTotal(basket: Basket) {
  let pence = 0;
  let guide = 0;
  let unpriced = 0;
  for (const { product, quantity } of basketLines(basket)) {
    if (product.price !== null) pence += product.price * quantity;
    else if (product.guide !== null) guide += product.guide * quantity;
    else unpriced += quantity;
  }
  return { pence, guide, unpriced };
}

export interface EnquiryDetails {
  name: string;
  email: string;
  phone: string;
  /** House number or name. */
  house: string;
  /** Road. */
  address: string;
  town: string;
  postcode: string;
  registration: string;
  notes: string;
  /** One of SHOP.payments. */
  payment: string;
}

const priceText = ({ price, guide }: Product) =>
  price !== null ? `, ${money(price)} each` : guide !== null ? `, typical UK price ${money(guide)} each` : ", price on request";

export function enquiryText(basket: Basket, vehicle: Vehicle | null, details: EnquiryDetails) {
  const { pence, guide, unpriced } = basketTotal(basket);
  const deliver = [[details.house.trim(), details.address.trim()].filter(Boolean).join(" "), details.town, details.postcode.toUpperCase()].map((s) => s.trim()).filter(Boolean).join(", ");
  const blocks = [
    ["Hello, I would like to order these parts:"],
    basketLines(basket).map(({ product, quantity }) => `${quantity} x ${product.name}${priceText(product)}`),
    [
      vehicle && `Car: ${vehicleLabel(vehicle)}`,
      details.registration.trim() && `Registration or VIN: ${details.registration.trim().toUpperCase()}`,
      details.name.trim() && `Name: ${details.name.trim()}`,
      details.phone.trim() && `Phone: ${details.phone.trim()}`,
      details.email.trim() && `Email: ${details.email.trim()}`,
      deliver && `Deliver to: ${deliver}`,
      details.payment && `Payment method: ${details.payment}`,
      details.notes.trim() && `Notes: ${details.notes.trim()}`,
    ],
    [
      pence > 0 && `Total for priced parts: ${money(pence)}`,
      guide > 0 && `Typical UK price, total: ${money(guide)}`,
      guide + unpriced > 0 && "Please confirm price and availability.",
    ],
  ];
  return blocks.map((lines) => lines.filter(Boolean).join("\n")).filter(Boolean).join("\n\n");
}
