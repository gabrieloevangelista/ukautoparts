import type { Engine, MakeId, Model, Vehicle } from "@/data/types";
import { getEngine, modelsOf } from "./catalogue";

/** Saved as the engine when we know the car but its engine is not in the catalogue, such as a diesel 3 Series. */
export const OTHER_ENGINE = "other";

const FORMATS = [
  /^([A-Z]{2}\d{2})([A-Z]{3})$/, // AB12 CDE, since 2001
  /^([A-Z]\d{1,3})([A-Z]{3})$/, // A123 BCD, 1983 to 2001
  /^([A-Z]{3})(\d{1,3}[A-Z])$/, // ABC 123D, 1963 to 1983
  /^([A-Z]{1,3})(\d{1,4})$/, // dateless and Northern Ireland
  /^(\d{1,4})([A-Z]{1,3})$/,
];

export const cleanRegistration = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);

const match = (value: string) => {
  const clean = cleanRegistration(value);
  return FORMATS.map((f) => f.exec(clean)).find(Boolean);
};

export const isRegistration = (value: string) => Boolean(match(value));

export function formatRegistration(value: string) {
  const parts = match(value);
  return parts ? `${parts[1]} ${parts[2]}` : cleanRegistration(value);
}

/** What the official services tell us about a car, already merged. */
export interface RegisteredCar {
  make: string;
  model?: string;
  year?: number;
  engineCc?: number;
  fuel?: string;
}

const MAKE_NAMES: [RegExp, MakeId][] = [
  [/^BMW/, "bmw"],
  [/^MINI/, "mini"],
  [/^MERCEDES/, "mercedes-benz"],
  [/^AUDI/, "audi"],
  [/^PORSCHE/, "porsche"],
  [/^(LAND ?ROVER|RANGE ROVER)/, "land-rover"],
  [/^ASTON/, "aston-martin"],
  [/^ROLLS/, "rolls-royce"],
];

export const makeFromName = (name: string) => MAKE_NAMES.find(([re]) => re.test(name.toUpperCase().trim()))?.[1];

/**
 * Registered model text ("320I M SPORT", "C 200 AMG LINE") to our model names. First match wins.
 * Unlisted body styles (X2, Clubman, 5 Series) match nothing, so we never guess.
 */
const MODEL_NAMES: Record<MakeId, [RegExp, string[]][]> = {
  bmw: [
    [/^X1\b/, ["X1"]],
    [/^X3\b/, ["X3"]],
    [/^X5\b/, ["X5"]],
    [/^(1 SERIES|M?1\d\dX?[DIE]?\b)/, ["1 Series"]],
    [/^(3 SERIES|M?3\d\dX?[DIE]?\b)/, ["3 Series"]],
  ],
  mini: [
    [/COUNTRYMAN/, ["Countryman"]],
    [/CLUBMAN|CONVERTIBLE|PACEMAN|COUPE|ROADSTER|ACEMAN/, []],
    [/COOPER|^ONE\b|HATCH|JOHN COOPER|^MINI\b/, ["Hatch", "3-door Hatch", "5-door Hatch"]],
  ],
  "mercedes-benz": [
    [/\bCLA\b/, ["CLA"]],
    [/\bGLA\b/, ["GLA"]],
    [/\bGLC\b/, ["GLC"]],
    [/\bGLE\b/, ["GLE"]],
    [/^(AMG )?C[ -]?(CLASS|\d{2,3})\b/, ["C-Class"]],
    [/^(AMG )?A[ -]?(CLASS|\d{2,3})\b/, ["A-Class"]],
  ],
  audi: [
    [/^R?S?A?3\b/, ["A3"]],
    [/^(A|S|RS)[ ]?[45]\b/, ["A4 and A5", "A5"]],
    [/^(RS ?)?Q3\b/, ["Q3"]],
    [/^S?Q5\b/, ["Q5"]],
  ],
  porsche: [
    [/^911|^CARRERA/, ["911"]],
    [/718/, ["718 Boxster and Cayman"]],
    [/BOXSTER|CAYMAN/, ["Boxster and Cayman", "718 Boxster and Cayman"]],
    [/MACAN/, ["Macan"]],
    [/CAYENNE/, ["Cayenne"]],
    [/PANAMERA/, ["Panamera"]],
  ],
  "land-rover": [
    [/EVOQUE/, ["Range Rover Evoque"]],
    [/VELAR/, ["Range Rover Velar"]],
    [/DISCOVERY SPORT/, ["Discovery Sport"]],
    [/RANGE ROVER SPORT/, ["Range Rover Sport"]],
    [/RANGE ROVER/, ["Range Rover"]],
    [/DISCOVERY/, ["Discovery 5"]],
    [/DEFENDER/, ["Defender"]],
  ],
  "aston-martin": [
    [/VANTAGE/, ["Vantage"]],
    [/DB9/, ["DB9"]],
    [/DB11/, ["DB11"]],
    [/DBX/, ["DBX"]],
  ],
  "rolls-royce": [
    [/PHANTOM/, ["Phantom VII", "Phantom VIII"]],
    [/GHOST/, ["Ghost"]],
    [/WRAITH/, ["Wraith"]],
    [/DAWN/, ["Dawn"]],
    [/CULLINAN/, ["Cullinan"]],
  ],
};

const inYears = ({ from, to }: { from: number; to: number | null }, year?: number) =>
  year === undefined || (year >= from && year <= (to ?? Infinity));

const litres = (e: Engine) => [...`${e.code} ${e.spec}`.matchAll(/\b\d\.\d{1,2}\b/g)].map(([n]) => Number(n));

function runsOn(e: Engine, fuel?: string) {
  if (!fuel) return true;
  if (/petrol or diesel/i.test(e.spec)) return /PETROL|DIESEL|HYBRID/i.test(fuel);
  const diesel = /DIESEL|HEAVY OIL/i.test(fuel);
  if (/diesel/i.test(e.spec)) return diesel;
  return !diesel && /PETROL|HYBRID/i.test(fuel);
}

/** Engine id, "other" when the car has an engine we do not list, or undefined when the customer has to tell us. */
function engineFor(model: Model, car: RegisteredCar): string | undefined {
  const listed = model.engines.map((id) => getEngine(id)!);
  if (!listed.length) return undefined;
  const fuelled = listed.filter((e) => runsOn(e, car.fuel));
  if (!fuelled.length) return OTHER_ENGINE;
  const found = fuelled.filter((e) => {
    const sizes = litres(e);
    const sameSize = !car.engineCc || !sizes.length || sizes.some((l) => Math.abs(l - car.engineCc! / 1000) < 0.08);
    return sameSize && inYears(e, car.year);
  });
  if (found.length === 1 && car.fuel && car.engineCc) return found[0].id;
  return !found.length && car.fuel && car.engineCc ? OTHER_ENGINE : undefined;
}

export type Match = Pick<Vehicle, "model" | "engine">;

/**
 * Models that fit the registered car. With no model text (DVLA does not send one) the customer picks from the right years.
 * An empty list means the make is ours but that model is not in the catalogue.
 */
export function matchCar(car: RegisteredCar): { make: MakeId; matches: Match[] } | null {
  const make = makeFromName(car.make);
  if (!make) return null;
  let options = modelsOf(make).filter((m) => inYears(m, car.year));
  const text = car.model?.toUpperCase().trim();
  if (text && text !== "UNCLASSIFIED") {
    const names = MODEL_NAMES[make].find(([re]) => re.test(text))?.[1] ?? [];
    options = options.filter((m) => names.includes(m.name));
  }
  return { make, matches: options.map((m) => ({ model: m.id, engine: engineFor(m, car) })) };
}
