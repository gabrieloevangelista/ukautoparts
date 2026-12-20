import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/postcode/route";
import { formatPostcode, isPostcode } from "./postcode";

describe("postcode mask", () => {
  it.each([
    ["sw1a1aa", "SW1A 1AA"], ["m11ae", "M1 1AE"], ["m113ab", "M11 3AB"], ["ec1a 1bb", "EC1A 1BB"], ["b338th", "B33 8TH"],
    ["sw1a", "SW1A"], ["sw1a1", "SW1A 1"], ["m11", "M11"], ["m11a", "M1 1A"], ["w1a", "W1A"], ["  cr2-6xh!", "CR2 6XH"],
  ])("formats %s", (typed, shown) => expect(formatPostcode(typed)).toBe(shown));
  it("gives the same result when typed one letter at a time", () => {
    for (const p of ["SW1A 1AA", "M1 1AE", "M11 3AB", "B33 8TH", "W1A 0AX", "CR2 6XH", "DN55 1PT"]) {
      expect([...p.replace(" ", "")].reduce((text, letter) => formatPostcode(text + letter), "")).toBe(p);
    }
  });
  it.each(["", "SW1A", "12345", "SW1A 1A"])("is not complete: %j", (p) => expect(isPostcode(p)).toBe(false));
});

describe("POST /api/postcode", () => {
  const ask = (postcode: unknown) => POST(new Request("http://x", { method: "POST", body: JSON.stringify({ postcode }), headers: { "x-forwarded-for": String(Math.random()) } }));
  afterEach(() => vi.unstubAllGlobals());
  const stub = (body: object, status = 200) => {
    const f = vi.fn().mockResolvedValue(Response.json(body, { status }));
    vi.stubGlobal("fetch", f);
    return f;
  };
  it("returns the town for a full postcode", async () => {
    const f = stub({ result: { postcode: "M1 1AE", bua: "Manchester", admin_district: "Manchester" } });
    expect(await (await ask("m1 1ae")).json()).toEqual({ postcode: "M1 1AE", town: "Manchester", roads: [] });
    expect(f.mock.calls[0][0]).toBe("https://api.postcodes.io/postcodes/M11AE");
  });
  it("returns only roads in the same postcode, most common first", async () => {
    const at = (street: string, postcode: string) => ({ properties: { street, postcode } });
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ result: { postcode: "EH3 9QG", bua: null, admin_district: "City of Edinburgh", latitude: 55.9, longitude: -3.2 } }))
      .mockResolvedValueOnce(Response.json({ features: [at("Lochrin Square", "EH3 9QG"), at("Fountainbridge", "EH3 9QG"), at("Fountainbridge", "EH3 9QG"), at("Other Road", "EH3 9QA")] })));
    expect(await (await ask("EH3 9QG")).json()).toEqual({ postcode: "EH3 9QG", town: "Edinburgh", roads: ["Fountainbridge", "Lochrin Square"] });
  });
  it("suggests while typing and copes with no match", async () => {
    stub({ result: ["SW1A 1AA"] });
    expect(await (await ask("SW1A")).json()).toEqual({ suggestions: ["SW1A 1AA"] });
    stub({ result: null });
    expect(await (await ask("ZZ9")).json()).toEqual({ suggestions: [] });
  });
  it("rejects junk and passes on errors", async () => {
    expect((await ask({ a: 1 })).status).toBe(400);
    stub({ error: "x" }, 404);
    expect((await ask("ZZ1 1ZZ")).status).toBe(404);
  });
});
