import { describe, expect, it, vi } from "vitest";
import { PRODUCTS } from "@/data/products";
import { ENGINES } from "@/data/vehicles";
import { fits, getModel, getProduct, productsForEngine, search } from "./catalogue";
import { starters, suggest } from "./suggest";

// The registration box is switched off in the shop for now. These tests cover the logic for when it is on.
vi.mock("@/data/shop", async (original) => ({ ...(await original<typeof import("@/data/shop")>()), PLATE_LOOKUP: true }));

const car = { make: "bmw", model: "bmw-3-series-f30", engine: "bmw-n20" } as const;
const ids = (q: string, v: Parameters<typeof suggest>[1] = null) => suggest(q, v).flatMap((g) => g.items.map((i) => i.id));
const titles = (q: string) => suggest(q, null).map((g) => g.title);

describe("suggest", () => {
  it("completes cars by chassis or name", () => {
    expect(ids("f30")).toContain("car-bmw-3-series-f30");
    expect(ids("range rover sp")).toContain("car-lr-sport-l494");
  });
  it("completes engines, makes and categories", () => {
    expect(ids("n2")).toContain("engine-bmw-n20");
    expect(ids("pors")[0]).toBe("make-porsche");
    expect(ids("brak")).toContain("category-brakes");
  });
  it("completes parts and problems", () => {
    expect(titles("rattle")).toContain("Problems");
    expect(ids("timing chain").some((i) => i.startsWith("part-"))).toBe(true);
  });
  it("puts parts for the saved car first", () => {
    const first = suggest("timing chain", car).find((g) => g.title === "Parts")!.items[0];
    expect(first.fitsCar).toBe(true);
    expect(fits(getProduct(first.id.slice(5))!, car)).toBe("yes");
  });
  it("offers a registration lookup without mistaking codes for plates", () => {
    expect(ids("ab12 cde")[0]).toBe("registration");
    for (const q of ["N20", "W176", "F30", "M177"]) expect(ids(q)).not.toContain("registration");
  });
  it("returns nothing when nothing matches", () => expect(suggest("tractor wheel", null)).toEqual([]));
  it("shows problems for the saved car before typing", () => {
    expect(suggest("", car)).toEqual(starters(car));
    expect(starters(car)[0].title).toBe("Common problems on your car");
    expect(starters(null)[0].items).toHaveLength(5);
  });
  it("has unique ids and never leads to an empty page", () => {
    const queries = ["bmw", "au", "me", "co", "pump", "v8", ...ENGINES.map((e) => e.code), ...PRODUCTS.map((p) => p.name)];
    for (const q of queries) {
      const items = suggest(q, null).flatMap((g) => g.items);
      expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
      for (const i of items) {
        if (i.href?.startsWith("/search")) expect(search(decodeURIComponent(i.href.split("q=")[1])).length, i.label).toBeGreaterThan(0);
        if (i.href?.startsWith("/cars/")) expect(getModel(i.href.slice(6))).toBeDefined();
      }
    }
    expect(ENGINES.some((e) => productsForEngine(e.id).length)).toBe(true);
  });
});
