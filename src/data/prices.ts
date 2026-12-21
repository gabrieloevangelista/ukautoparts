/**
 * Typical UK prices, used until the shop sets its own in products.ts.
 * Each one is the median of new-part listings from eBay UK whose title matches the part, read on 19 December 2026.
 * The kits, and the parts added with them, were read the same way on 21 December 2026, with at least three matching listings each.
 * low and high are the middle half of those listings. Parts with no comparable listings are left out on purpose.
 */
export const PRICES_CHECKED = "December 2026";

export interface GuidePrice {
  /** Median, in pence, rounded to the pound (to £5 above £100). */
  pence: number;
  low: number;
  high: number;
  /** How many listings the median comes from. */
  listings: number;
  /** What the price covers, when it is not obvious. */
  note?: string;
}

export const GUIDE_PRICES: Record<string, GuidePrice> = {
  "bmw-n20-timing-chain-kit": { pence: 10500, low: 7500, high: 13500, listings: 44 },
  "bmw-n20-rocker-cover": { pence: 3300, low: 2200, high: 9400, listings: 46 },
  "mini-n14-n18-timing-chain-kit": { pence: 9100, low: 6700, high: 15000, listings: 54 },
  "mini-n14-n18-rocker-cover": { pence: 5200, low: 3900, high: 9800, listings: 49 },
  "mercedes-m271-camshaft-adjusters": { pence: 16000, low: 10000, high: 20500, listings: 58 },
  "mercedes-m274-piston-set": { pence: 26000, low: 17000, high: 29500, listings: 17 },
  "audi-ea888-gen2-piston-set": { pence: 43500, low: 22500, high: 52000, listings: 17 },
  "audi-ea888-gen2-timing-chain-kit": { pence: 18000, low: 14000, high: 19000, listings: 27 },
  "land-rover-v6-v8-timing-chain-kit": { pence: 20000, low: 15000, high: 27500, listings: 32 },
  "bmw-b48-b58-water-pump": { pence: 7700, low: 5500, high: 9600, listings: 29 },
  "bmw-b48-b58-coolant-return-hose": { pence: 3000, low: 1800, high: 4800, listings: 26 },
  "bmw-n55-electric-water-pump": { pence: 33500, low: 24500, high: 40500, listings: 58 },
  "mini-b38-b48-water-pump": { pence: 7200, low: 6000, high: 8300, listings: 99 },
  "mercedes-m270-m274-thermostat": { pence: 6200, low: 4400, high: 8000, listings: 64 },
  "mercedes-m270-m274-water-pump": { pence: 13500, low: 7900, high: 14000, listings: 73 },
  "mercedes-m282-thermostat-housing": { pence: 10000, low: 8500, high: 10000, listings: 36 },
  "audi-ea888-gen3-water-pump-thermostat": { pence: 15000, low: 7700, high: 20500, listings: 60 },
  "audi-ea211-water-pump": { pence: 11000, low: 10500, high: 13000, listings: 43 },
  "porsche-flat-six-water-pump": { pence: 8400, low: 8000, high: 12000, listings: 32 },
  "land-rover-ingenium-water-pump": { pence: 13000, low: 7400, high: 20500, listings: 44 },
  "bmw-mini-oil-filter-housing": { pence: 5700, low: 5400, high: 6700, listings: 50 },
  "bmw-n55-oil-filter-housing-gasket": { pence: 1600, low: 1000, high: 2500, listings: 60 },
  "engine-oil-5w30": { pence: 3700, low: 3400, high: 4700, listings: 41, note: "5 litres." },
  "mini-n14-n18-high-pressure-fuel-pump": { pence: 51000, low: 51000, high: 51000, listings: 25 },
  "audi-ea211-ignition-coils": { pence: 7400, low: 6600, high: 9900, listings: 8 },
  "audi-ea855-coils-and-plugs": { pence: 21000, low: 20000, high: 43000, listings: 6, note: "Set of five coils. Plugs are extra." },
  "mercedes-amg-coils-and-plugs": { pence: 20000, low: 20000, high: 22500, listings: 14, note: "Set of four coils. Plugs are extra." },
  "porsche-flat-six-coils": { pence: 17000, low: 17000, high: 20500, listings: 19, note: "Set of six coils." },
  "aston-martin-v12-coils-and-plugs": { pence: 17000, low: 14000, high: 26500, listings: 39, note: "Set of twelve coils. Plugs are extra." },
  "rolls-royce-v12-coils-and-plugs": { pence: 17000, low: 17000, high: 19000, listings: 3, note: "Set of twelve coils. Plugs are extra." },
  "bmw-n55-aluminium-charge-pipe": { pence: 4400, low: 4400, high: 7000, listings: 54 },
  "audi-ea888-gen3-pcv-valve": { pence: 6500, low: 5200, high: 7900, listings: 22 },
  "audi-ea888-gen3-intake-gaskets": { pence: 2000, low: 1300, high: 2400, listings: 49 },
  "bmw-b48-b58-turbocharger": { pence: 49000, low: 32500, high: 69000, listings: 20 },
  "mercedes-7g-dct-clutch": { pence: 110000, low: 95000, high: 110000, listings: 5 },
  "mercedes-7g-dct-mechatronic-unit": { pence: 45000, low: 45000, high: 61500, listings: 13 },
  "audi-dq200-mechatronic-unit": { pence: 55000, low: 33000, high: 57000, listings: 29 },
  "audi-dl501-service-kit": { pence: 15500, low: 14000, high: 19000, listings: 22 },
  "porsche-transfer-case": { pence: 36000, low: 34000, high: 79000, listings: 25 },
  "aston-martin-vantage-clutch": { pence: 30500, low: 29500, high: 37500, listings: 16 },
  "bmw-fwd-engine-mount": { pence: 3500, low: 1800, high: 5000, listings: 53 },
  "mini-upper-right-engine-mount": { pence: 6500, low: 4500, high: 8200, listings: 36 },
  "bmw-electric-steering-rack": { pence: 71000, low: 53000, high: 73500, listings: 10, note: "New or reconditioned." },
  "bmw-front-control-arms": { pence: 9400, low: 6500, high: 9400, listings: 48 },
  "mini-suspension-refresh-kit": { pence: 12000, low: 8000, high: 22000, listings: 21, note: "Front and rear shock absorbers only." },
  "land-rover-front-lower-arms": { pence: 11000, low: 11000, high: 12500, listings: 51 },
  "mercedes-airmatic-air-spring": { pence: 7800, low: 5200, high: 8200, listings: 5, note: "Rear air spring." },
  "porsche-air-spring": { pence: 34500, low: 29000, high: 46500, listings: 19 },
  "range-rover-air-spring": { pence: 17500, low: 16500, high: 22000, listings: 43 },
  "rolls-royce-air-spring": { pence: 16500, low: 5000, high: 41000, listings: 42 },
  "front-brake-discs": { pence: 8400, low: 6500, high: 14500, listings: 48, note: "Pair for a BMW 3 Series. Larger brakes cost more." },
  "front-brake-pads": { pence: 7000, low: 4000, high: 7800, listings: 15, note: "Set for a BMW 3 Series. Larger brakes cost more." },
  "mercedes-m270-m274-crankshaft-sensor": { pence: 2400, low: 1800, high: 3100, listings: 70 },
  "agm-start-stop-battery": { pence: 13500, low: 12000, high: 14500, listings: 27, note: "80 Ah size." },
  "bmw-interior-door-pull": { pence: 2200, low: 1900, high: 2300, listings: 8, note: "Set of pulls." },
  "audi-sunroof-drain-kit": { pence: 2100, low: 1200, high: 3300, listings: 60, note: "One drain tube." },
  "mini-sunroof-seal-kit": { pence: 5800, low: 4600, high: 6700, listings: 4, note: "Roof seal only." },
  "bmw-b48-b58-service-kit": { pence: 4900, low: 4800, high: 5000, listings: 5, note: "Oil, air and cabin filter kit, oil not included. Based on BMW petrol 2.0 and 3.0 turbo models." },
  "bmw-n20-n55-service-kit": { pence: 4900, low: 4800, high: 5000, listings: 5, note: "Oil, air and cabin filter kit, oil not included. Based on BMW petrol 2.0 and 3.0 turbo models." },
  "mini-b38-b48-service-kit": { pence: 4000, low: 3700, high: 4800, listings: 5, note: "Oil, air and cabin filter kit, oil not included." },
  "mercedes-m270-m274-service-kit": { pence: 20000, low: 15000, high: 23000, listings: 6, note: "Genuine Mercedes-Benz filter kits. Aftermarket kits cost less." },
  "audi-ea888-service-kit": { pence: 3900, low: 3600, high: 4800, listings: 6, note: "Oil, air and cabin filter kit, oil not included." },
  "porsche-flat-six-service-kit": { pence: 4800, low: 4000, high: 5200, listings: 8, note: "Oil, air and cabin filter kit for Boxster and Cayman, oil not included." },
  "porsche-macan-filter-kit": { pence: 5400, low: 5000, high: 5800, listings: 6, note: "Oil, air and cabin filter kit, oil not included." },
  "land-rover-tdv6-filter-kit": { pence: 7500, low: 7000, high: 10000, listings: 25, note: "Full filter kit for the 3.0 diesel, oil not included." },
  "bmw-b48-b58-cooling-kit": { pence: 10700, low: 7300, high: 14400, listings: 26, note: "Water pump and return hose together. Coolant is extra." },
  "porsche-macan-v6-timing-cover-kit": { pence: 2200, low: 1400, high: 2700, listings: 53, note: "Based on timing cover gaskets." },
  "aston-martin-v8-timing-cover-kit": { pence: 1200, low: 1000, high: 1600, listings: 19, note: "Based on timing cover gaskets." },
  "land-rover-coolant-pipe-kit": { pence: 3000, low: 2800, high: 4900, listings: 32, note: "Aftermarket pipe sets." },
  "mini-oil-cooler": { pence: 5600, low: 5100, high: 5700, listings: 57, note: "Oil cooler with filter housing." },
  "oil-service-kit": { pence: 2100, low: 2000, high: 3400, listings: 9, note: "Oil filter and sump plug washer. The price depends on the engine." },
};
