import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { ENGINES, MAKES, MODELS } from "@/data/vehicles";
import { basketTotal, cleanBasket, enquiryText, MAX_QUANTITY, setQuantity } from "./basket";
import { fits, getProduct, modelsFor, productsForVehicle, search, vehicleLabel } from "./catalogue";

const part = (slug: string) => getProduct(slug)!;

describe("catalogue data", () => {
  it("covers the eight makes with models, engines and parts", () => {
    expect(MAKES).toHaveLength(8);
    for (const { id } of MAKES) {
      expect(MODELS.some((m) => m.make === id), id).toBe(true);
      expect(ENGINES.some((e) => e.make === id), id).toBe(true);
      expect(PRODUCTS.some((p) => p.makes.includes(id)), id).toBe(true);
    }
  });

  it("has unique ids", () => {
    for (const ids of [MODELS.map((m) => m.id), ENGINES.map((e) => e.id), PRODUCTS.map((p) => p.slug)])
      expect(new Set(ids).size).toBe(ids.length);
  });

  it("only points at engines, models, parts and images that exist", () => {
    const engineIds = new Set(ENGINES.map((e) => e.id));
    const modelIds = new Set(MODELS.map((m) => m.id));
    for (const m of MODELS)
      for (const e of m.engines) {
        expect(engineIds.has(e), `${m.id} > ${e}`).toBe(true);
        expect(ENGINES.find((x) => x.id === e)!.make).toBe(m.make);
      }
    for (const p of PRODUCTS) {
      expect(p.makes.length, p.slug).toBeGreaterThan(0);
      expect(p.engines.every((e) => engineIds.has(e)), p.slug).toBe(true);
      expect(p.models.every((m) => modelIds.has(m)), p.slug).toBe(true);
      expect(p.replaceWith.every((s) => getProduct(s)), p.slug).toBe(true);
      expect(existsSync(`public/pecas/${p.image}.webp`), p.image).toBe(true);
    }
    for (const c of CATEGORIES) expect(PRODUCTS.some((p) => p.category === c.id), c.id).toBe(true);
  });

  it("lists every model-specific part for at least one car that can take it", () => {
    for (const p of PRODUCTS.filter((x) => x.models.length || x.engines.length))
      for (const m of modelsFor(p)) expect(fits(p, { make: m.make, model: m.id }), `${p.slug} > ${m.id}`).not.toBe("no");
  });

  it("matches every chassis fragment to the intended make", () => {
    for (const p of PRODUCTS) for (const id of p.models) expect(p.makes, p.slug).toContain(MODELS.find((m) => m.id === id)!.make);
    expect(part("bmw-fwd-engine-mount").makes).toEqual(["bmw"]);
    expect(part("mercedes-w204-steering-lock").models).toEqual(["mb-c-class-w204"]);
    expect(part("aston-martin-dbx-air-spring").makes).toEqual(["aston-martin"]);
  });
});

describe("kits", () => {
  const kits = PRODUCTS.filter((p) => p.category === "service-kits");
  const f30 = { make: "bmw", model: "bmw-3-series-f30" } as const;
  it("has kits, and every one lists what is in the box and a kit picture", () => {
    expect(kits.length).toBeGreaterThanOrEqual(8);
    for (const k of kits) {
      expect(k.includes.length, k.slug).toBeGreaterThan(1);
      expect(k.image, k.slug).toMatch(/^kit-/);
      expect(k.engines.length, k.slug).toBeGreaterThan(0);
    }
  });
  it("shows a typical UK price on the kits that had enough matching listings", () => {
    for (const slug of ["bmw-b48-b58-service-kit", "porsche-macan-filter-kit", "land-rover-tdv6-filter-kit", "bmw-b48-b58-cooling-kit"]) {
      const kit = part(slug);
      expect(kit.price, slug).toBeNull();
      expect(kit.guide, slug).toBeGreaterThan(1000);
    }
  });
  it("is a single part, with nothing in the box, everywhere else", () => {
    for (const p of PRODUCTS.filter((x) => x.category !== "service-kits")) expect(p.includes, p.slug).toEqual([]);
  });
  it("only fits the engines it names", () => {
    expect(fits(part("bmw-b48-b58-service-kit"), { ...f30, engine: "bmw-b48" })).toBe("yes");
    expect(fits(part("bmw-b48-b58-service-kit"), { ...f30, engine: "bmw-n20" })).toBe("no");
    expect(fits(part("bmw-b48-b58-service-kit"), { make: "audi", model: "audi-a3-8y" })).toBe("no");
  });
  it("keeps the Macan filter kit to the Macan", () => {
    expect(part("porsche-macan-filter-kit").models).toEqual(["por-macan-95b"]);
    expect(modelsFor(part("porsche-macan-filter-kit")).map((m) => m.id)).toEqual(["por-macan-95b"]);
  });
  it("is found by searching for a kit, a filter or a spark plug", () => {
    expect(search("service kit B58").map((p) => p.slug)).toContain("bmw-b48-b58-service-kit");
    expect(search("cabin filter macan").map((p) => p.slug)).toContain("porsche-macan-filter-kit");
    expect(search("spark plugs boxster").map((p) => p.slug)).toContain("porsche-flat-six-service-kit");
  });
});

describe("fits", () => {
  const f30 = { make: "bmw", model: "bmw-3-series-f30" } as const;
  it("says yes when the engine matches", () => expect(fits(part("bmw-n20-timing-chain-kit"), { ...f30, engine: "bmw-n20" })).toBe("yes"));
  it("says no when the engine differs", () => expect(fits(part("bmw-n20-timing-chain-kit"), { ...f30, engine: "bmw-b48" })).toBe("no"));
  it("asks for the engine when the model has several", () => expect(fits(part("bmw-n20-timing-chain-kit"), f30)).toBe("check"));
  it("says yes by model when no engine is needed", () => expect(fits(part("bmw-interior-door-pull"), f30)).toBe("yes"));
  it("never promises parts that are sized per car", () => expect(fits(part("front-brake-discs"), f30)).toBe("check"));
  it("says no for another make", () => expect(fits(part("audi-ea211-water-pump"), f30)).toBe("no"));
  it("puts confirmed parts first", () => {
    const found = productsForVehicle({ ...f30, engine: "bmw-n20" }).map((p) => fits(p, { ...f30, engine: "bmw-n20" }));
    expect(found.indexOf("check")).toBeGreaterThan(found.lastIndexOf("yes"));
  });
  it("builds a label", () => expect(vehicleLabel({ ...f30, engine: "bmw-n20" })).toBe("BMW 3 Series F30 N20"));
});

describe("search", () => {
  it("finds by symptom, chassis and engine code", () => {
    expect(search("rattle cold start").map((p) => p.slug)).toContain("bmw-n20-timing-chain-kit");
    expect(search("w176 clutch")[0].slug).toBe("mercedes-7g-dct-clutch");
    expect(search("N55 charge pipe")[0].slug).toBe("bmw-n55-aluminium-charge-pipe");
  });
  it("returns nothing for empty or unknown queries", () => {
    expect(search("  ")).toEqual([]);
    expect(search("tractor")).toEqual([]);
  });
});

describe("basket", () => {
  it("drops unknown parts and invalid quantities", () => {
    expect(cleanBasket({ "front-brake-pads": 2, ghost: 1, "front-brake-discs": -3, "oil-service-kit": "4" })).toEqual({ "front-brake-pads": 2 });
    for (const bad of [null, "x", [1], 3]) expect(cleanBasket(bad)).toEqual({});
  });
  it("removes at zero and caps the quantity", () => {
    expect(setQuantity({ "front-brake-pads": 1 }, "front-brake-pads", 0)).toEqual({});
    expect(setQuantity({}, "front-brake-pads", 999)).toEqual({ "front-brake-pads": MAX_QUANTITY });
  });
  it("adds up guide prices and counts parts without any", () => {
    const pads = getProduct("front-brake-pads")!;
    expect(basketTotal({ "front-brake-pads": 2, "mercedes-48v-battery": 1 })).toEqual({ pence: 0, guide: pads.guide! * 2, unpriced: 1 });
  });
  it("writes the enquiry", () => {
    const text = enquiryText({ "front-brake-pads": 2 }, { make: "bmw", model: "bmw-3-series-f30" }, { name: "Sam", email: "sam@example.com", phone: "07700 900123", house: "1", address: "High Street", town: "London", postcode: "sw1a 1aa", registration: "", notes: "", payment: "Bank transfer" });
    expect(text).toMatch(/2 x Front brake pad set with wear sensor, typical UK price £\d+ each/);
    expect(text).toMatch(/Typical UK price, total: £\d+/);
    expect(text).toContain("Car: BMW 3 Series F30");
    expect(text).toContain("Deliver to: 1 High Street, London, SW1A 1AA");
    expect(text).toContain("Phone: 07700 900123\nEmail: sam@example.com");
    expect(text).toContain("Payment method: Bank transfer");
    expect(text).not.toContain("Registration");
    expect(text).not.toContain("\n\n\n");
  });
});
