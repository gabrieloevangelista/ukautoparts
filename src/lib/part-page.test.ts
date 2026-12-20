import { describe, expect, it } from "vitest";
import { GUIDE_PRICES } from "@/data/prices";
import { PRODUCTS } from "@/data/products";
import { REVIEWS, type Review } from "@/data/reviews";
import { getProduct } from "./catalogue";
import { faqFor } from "./faq";
import { ratingSummary, reviewMessage, reviewsFor } from "./reviews";

const asked = (slug: string) => faqFor(getProduct(slug)!).map((q) => q.question);

describe("guide prices", () => {
  it("only names parts that exist, with sane values", () => {
    for (const [slug, g] of Object.entries(GUIDE_PRICES)) {
      expect(getProduct(slug), slug).toBeDefined();
      expect(g.low, slug).toBeLessThanOrEqual(g.pence);
      expect(g.high, slug).toBeGreaterThanOrEqual(g.pence);
      expect(g.listings, slug).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("questions", () => {
  it("answers every part without gaps or repeats", () => {
    for (const p of PRODUCTS) {
      const items = faqFor(p);
      expect(new Set(items.map((q) => q.question)).size).toBe(items.length);
      for (const q of items) expect(q.answer, `${p.slug}: ${q.question}`).not.toMatch(/undefined|null|NaN|\b0 models/);
    }
  });
  it("asks about coding and matching parts only when relevant", () => {
    expect(asked("audi-dq200-mechatronic-unit")).toContain("Does it need coding to the car?");
    expect(asked("bmw-n55-aluminium-charge-pipe")).not.toContain("Does it need coding to the car?");
    expect(asked("front-brake-discs")).toContain("What should I change at the same time?");
  });
});

describe("reviews", () => {
  const review = (rating: Review["rating"], date: string, product = "front-brake-pads"): Review => ({ product, author: "Test", rating, date, text: "x", verified: false });
  it("points to real parts", () => REVIEWS.forEach((r) => expect(getProduct(r.product)).toBeDefined()));
  it("sorts newest first and averages", () => {
    const all = [review(5, "2026-01-01"), review(2, "2026-02-01"), review(4, "2026-01-15"), review(1, "2026-01-01", "other")];
    const mine = reviewsFor("front-brake-pads", all);
    expect(mine.map((r) => r.rating)).toEqual([2, 4, 5]);
    expect(ratingSummary(mine)).toMatchObject({ average: 3.7, count: 3 });
    expect(ratingSummary([])).toBeNull();
  });
  it("writes the message for the shop", () =>
    expect(reviewMessage("Pads", { rating: 4, name: " Sam ", car: "", text: "Good fit" })).toBe("Review of: Pads\nRating: 4 out of 5\nName: Sam\n\nGood fit"));
});
