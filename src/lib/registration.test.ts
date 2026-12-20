import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/vehicle/route";
import { fits, getProduct, vehicleLabel } from "./catalogue";
import { cleanRegistration, formatRegistration, isRegistration, matchCar, OTHER_ENGINE } from "./registration";

vi.mock("server-only", () => ({}));

const models = (car: Parameters<typeof matchCar>[0]) => matchCar(car)?.matches.map((m) => m.model);

describe("registration format", () => {
  it.each([["ab12cde", "AB12 CDE"], ["A123 BCD", "A123 BCD"], ["abc-123d", "ABC 123D"], ["RIA 1234", "RIA 1234"], ["1 rr", "1 RR"]])("accepts %s", (input, shown) => {
    expect(isRegistration(input)).toBe(true);
    expect(formatRegistration(input)).toBe(shown);
  });
  it.each(["", "12", "ABCDEFG", "AB123CD", "<script>"])("rejects %j", (input) => expect(isRegistration(input)).toBe(false));
  it("cleans while typing", () => expect(cleanRegistration(" ab12 c!de99")).toBe("AB12CDE"));
});

describe("matchCar", () => {
  it("finds model and engine from year, size and fuel", () => {
    expect(matchCar({ make: "BMW", model: "320I M SPORT", year: 2014, engineCc: 1997, fuel: "PETROL" })).toEqual({
      make: "bmw", matches: [{ model: "bmw-3-series-f30", engine: "bmw-n20" }],
    });
    expect(matchCar({ make: "MERCEDES-BENZ", model: "A 200 AMG LINE", year: 2021, engineCc: 1332, fuel: "PETROL" })!.matches).toEqual([
      { model: "mb-a-class-w177", engine: "mb-m282" },
    ]);
  });
  it("marks diesels as another engine and never as a petrol one", () => {
    const { make, matches } = matchCar({ make: "BMW", model: "320D SE", year: 2014, engineCc: 1995, fuel: "DIESEL" })!;
    expect(matches).toEqual([{ model: "bmw-3-series-f30", engine: OTHER_ENGINE }]);
    const car = { make, ...matches[0] };
    expect(fits(getProduct("bmw-n20-timing-chain-kit")!, car)).toBe("no");
    expect(fits(getProduct("bmw-interior-door-pull")!, car)).toBe("yes");
    expect(vehicleLabel(car)).toBe("BMW 3 Series F30");
  });
  it("matches diesel Land Rovers to their diesel engine", () =>
    expect(matchCar({ make: "LAND ROVER", model: "RANGE ROVER SPORT HSE SDV6", year: 2015, engineCc: 2993, fuel: "DIESEL" })!.matches).toEqual([{ model: "lr-sport-l494", engine: "lr-tdv6" }]));
  it("offers both generations in a changeover year", () => expect(models({ make: "BMW", model: "320I", year: 2019 })).toEqual(["bmw-3-series-f30", "bmw-3-series-g20"]));
  it("leaves the engine open when two fit", () => expect(matchCar({ make: "BMW", model: "320I", year: 2016, engineCc: 1998, fuel: "PETROL" })!.matches[0].engine).toBeUndefined());
  it("lists every model of the right years when the model is unknown", () => {
    const found = models({ make: "PORSCHE", year: 2015 })!;
    expect(found).toContain("por-911-991");
    expect(found).toContain("por-macan-95b");
    expect(found).not.toContain("por-911-992");
  });
  it.each([
    ["LAND ROVER", "RANGE ROVER EVOQUE", 2020, ["lr-evoque-l551"]],
    ["LAND ROVER", "RANGE ROVER VOGUE", 2018, ["lr-range-rover-l405"]],
    ["PORSCHE", "718 CAYMAN S", 2018, ["por-718-982"]],
    ["MERCEDES-BENZ", "CLA 200", 2015, ["mb-cla-c117"]],
    ["MERCEDES-BENZ", "C 200", 2017, ["mb-c-class-w205"]],
    ["AUDI", "RS3 QUATTRO", 2018, ["audi-a3-8v"]],
    ["AUDI", "S3", 2018, ["audi-a3-8v"]],
    ["AUDI", "A5 SPORTBACK", 2018, ["audi-a4-b9"]],
    ["MINI", "COOPER S", 2018, ["mini-hatch-f56", "mini-hatch-f55"]],
    ["BMW", "M140I", 2017, ["bmw-1-series-f20"]],
  ] as const)("reads %s %s", (make, model, year, expected) => expect(models({ make, model, year })).toEqual(expected));
  it.each([["BMW", "520D"], ["BMW", "X2"], ["MINI", "CLUBMAN"], ["AUDI", "A6"], ["MERCEDES-BENZ", "CLS 350"], ["MERCEDES-BENZ", "E 220"]])("does not guess %s %s", (make, model) =>
    expect(models({ make, model, year: 2018 })).toEqual([]));
  it("returns null for other makes", () => expect(matchCar({ make: "FORD" })).toBeNull());
});

describe("POST /api/vehicle", () => {
  const ask = (registration: unknown, ip = String(Math.random())) =>
    POST(new Request("http://x/api/vehicle", { method: "POST", body: JSON.stringify({ registration }), headers: { "x-forwarded-for": ip } }));
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const k of ["DVLA_API_KEY", "DVSA_CLIENT_ID", "DVSA_CLIENT_SECRET", "DVSA_TOKEN_URL", "DVSA_API_KEY"]) vi.stubEnv(k, "");
  });
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rejects a bad registration without calling anyone", async () => {
    expect((await ask("nonsense!!")).status).toBe(400);
    expect((await ask(42)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("says so when no service is connected", async () => {
    const r = await ask("AB12CDE");
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ error: "not-configured" });
  });
  it("works with DVLA alone and keeps the key on the server", async () => {
    vi.stubEnv("DVLA_API_KEY", "test-key");
    fetchMock.mockResolvedValue(Response.json({ make: "ROLLS ROYCE", yearOfManufacture: 2016, engineCapacity: 6592, fuelType: "PETROL" }));
    const body = await (await ask("ab12 cde")).json();
    expect(body.make).toBe("rolls-royce");
    expect(body.matches.map((m: { model: string }) => m.model)).toContain("rr-dawn-rr6");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ registrationNumber: "AB12CDE" });
    expect(JSON.stringify(body)).not.toContain("test-key");
  });
  it("adds the model from DVSA and survives a DVLA outage", async () => {
    vi.stubEnv("DVLA_API_KEY", "k");
    for (const k of ["DVSA_CLIENT_ID", "DVSA_CLIENT_SECRET", "DVSA_API_KEY"]) vi.stubEnv(k, "k");
    vi.stubEnv("DVSA_TOKEN_URL", "https://login.test/token");
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes("login.test")) return Response.json({ access_token: "t", expires_in: 1199 });
      if (url.includes("mot")) return Response.json({ make: "BMW", model: "320I", manufactureDate: "2014-03-01", engineSize: "1997", fuelType: "Petrol" });
      throw new Error("timeout");
    });
    expect((await (await ask("AB12CDE")).json()).matches).toEqual([{ model: "bmw-3-series-f30", engine: "bmw-n20" }]);
  });
  it("passes on not found", async () => {
    vi.stubEnv("DVLA_API_KEY", "k");
    fetchMock.mockResolvedValue(new Response("{}", { status: 404 }));
    expect((await ask("AB12CDE")).status).toBe(404);
  });
  it("limits repeated lookups", async () => {
    for (let i = 0; i < 10; i++) await ask("AB12CDE", "same");
    expect((await ask("AB12CDE", "same")).status).toBe(429);
  });
});
