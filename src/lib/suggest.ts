import { CATEGORIES, PRODUCTS } from "@/data/products";
import { PLATE_LOOKUP } from "@/data/shop";
import type { ImageId, MakeId, Vehicle } from "@/data/types";
import { ENGINES, MAKES, MODELS } from "@/data/vehicles";
import { fits, getMake, normalise, productsForEngine, search, years } from "./catalogue";
import { formatRegistration, isRegistration } from "./registration";

export interface Suggestion {
  id: string;
  label: string;
  detail?: string;
  make?: MakeId;
  image?: ImageId;
  fitsCar?: boolean;
  /** Where to go. */
  href?: string;
  /** Or a registration to look up. */
  registration?: string;
  /** Text left in the search box after choosing. */
  fill?: string;
}

export interface SuggestionGroup {
  title: string;
  items: Suggestion[];
}

export const MIN_LETTERS = 2;
const CURRENT_PLATE = /^[A-Z]{2}\d{2}[A-Z]{3}$/i;

const searchFor = (q: string) => `/search?q=${encodeURIComponent(q)}`;
const problem = (text: string): Suggestion => ({ id: `problem-${normalise(text).replaceAll(" ", "-")}`, label: text, href: searchFor(text), fill: text });

/** Every typed word has to start a word of the text. */
const startsWords = (words: string[]) => (text: string) => {
  const padded = ` ${normalise(text)}`;
  return words.every((w) => padded.includes(` ${w}`));
};

const problemsOf = (products: typeof PRODUCTS) => [...new Set(products.flatMap((p) => p.symptoms))];

/** Shown before typing: one known problem per part, for the saved car when there is one. */
export function starters(vehicle: Vehicle | null): SuggestionGroup[] {
  const mine = vehicle ? PRODUCTS.filter((p) => fits(p, vehicle) === "yes") : [];
  const from = mine.length ? mine : PRODUCTS.filter((p) => p.featured);
  const items = [...new Set(from.flatMap((p) => p.symptoms.slice(0, 1)))].slice(0, 5).map(problem);
  return items.length ? [{ title: mine.length ? "Common problems on your car" : "Common problems", items }] : [];
}

export function suggest(query: string, vehicle: Vehicle | null): SuggestionGroup[] {
  const typed = normalise(query);
  if (typed.replaceAll(" ", "").length < MIN_LETTERS) return starters(vehicle);
  const has = startsWords(typed.split(" "));

  const pages: Suggestion[] = [
    ...MAKES.filter((m) => has(m.name)).map((m) => ({ id: `make-${m.id}`, label: `${m.name} parts`, make: m.id, href: `/brands/${m.id}` })),
    ...CATEGORIES.filter((c) => has(c.name)).map((c) => ({ id: `category-${c.id}`, label: c.name, image: c.image, href: `/category/${c.id}` })),
  ];
  const cars: Suggestion[] = MODELS.map((m) => ({
    id: `car-${m.id}`, label: `${getMake(m.make)!.name} ${m.name} ${m.chassis}`, detail: years(m), make: m.make, href: `/cars/${m.id}`,
  })).filter((c) => has(c.label));
  const engines: Suggestion[] = ENGINES.filter((e) => has(`${getMake(e.make)!.name} ${e.code}`) && !has(getMake(e.make)!.name))
    .map((e) => ({ id: `engine-${e.id}`, label: `${getMake(e.make)!.name} ${e.code}`, detail: e.spec, make: e.make,
      // An engine we list but sell nothing for yet still leads somewhere useful.
      ...(productsForEngine(e.id).length ? { href: searchFor(e.code), fill: e.code } : { href: `/brands/${e.make}` }),
    }));

  const found = search(query).map((p) => ({ p, fitsCar: vehicle ? fits(p, vehicle) === "yes" : false }));
  const parts: Suggestion[] = found
    .sort((a, b) => Number(b.fitsCar) - Number(a.fitsCar))
    .slice(0, 4)
    .map(({ p, fitsCar }) => ({ id: `part-${p.slug}`, label: p.name, image: p.image, fitsCar, href: `/parts/${p.slug}` }));
  if (found.length > parts.length) {
    const q = query.trim();
    parts.push({ id: "all-parts", label: `See all ${found.length} parts`, href: searchFor(q), fill: q });
  }

  const groups = [
    { title: "Makes and categories", items: pages.slice(0, 2) },
    { title: "Cars", items: cars.slice(0, 4) },
    { title: "Engines", items: engines.slice(0, 3) },
    { title: "Parts", items: parts },
    { title: "Problems", items: problemsOf(PRODUCTS).filter(has).slice(0, 3).map(problem) },
  ].filter((g) => g.items.length);

  // "N20" is also a valid dateless plate, so older formats only count when nothing else matches.
  const compact = query.replace(/[^a-z0-9]/gi, "");
  if (PLATE_LOOKUP && (CURRENT_PLATE.test(compact) || (!groups.length && isRegistration(compact)))) {
    const label = formatRegistration(compact);
    groups.unshift({ title: "Registration", items: [{ id: "registration", label, detail: "Find parts for this car", registration: label }] });
  }
  return groups;
}
