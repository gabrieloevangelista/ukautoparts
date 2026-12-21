import { CATEGORIES, PRODUCTS } from "@/data/products";
import type { Category, Engine, Make, Model, Product, Vehicle } from "@/data/types";
import { ENGINES, MAKES, MODELS } from "@/data/vehicles";

export type Fit = "yes" | "check" | "no";

const index = <T, K extends string>(items: T[], key: (item: T) => K) => new Map<string, T>(items.map((i) => [key(i), i]));

const makes = index(MAKES, (m) => m.id);
const models = index(MODELS, (m) => m.id);
const engines = index(ENGINES, (e) => e.id);
const products = index(PRODUCTS, (p) => p.slug);
const categories = index(CATEGORIES, (c) => c.id);

export const getMake = (id: string): Make | undefined => makes.get(id);
export const getModel = (id: string): Model | undefined => models.get(id);
export const getEngine = (id: string): Engine | undefined => engines.get(id);
export const getProduct = (slug: string): Product | undefined => products.get(slug);
export const getCategory = (id: string): Category | undefined => categories.get(id);

export const modelsOf = (make: string) => MODELS.filter((m) => m.make === make);
export const enginesOf = (make: string) => ENGINES.filter((e) => e.make === make);
export const productsIn = (category: string) => PRODUCTS.filter((p) => p.category === category);
export const productsForMake = (make: string) => PRODUCTS.filter((p) => p.makes.some((m) => m === make));
export const productsForEngine = (engine: string) => PRODUCTS.filter((p) => p.engines.includes(engine));

export const years = ({ from, to }: { from: number; to: number | null }) => (to ? `${from} to ${to}` : `${from} onwards`);

/** Does the part fit? "check" means the model matches but we still need the engine, or a chassis number check. */
export function fits(product: Product, vehicle: Vehicle): Fit {
  if (!product.makes.includes(vehicle.make)) return "no";
  // Sized per car: the catalogue alone cannot promise a match.
  if (!product.models.length && !product.engines.length) return "check";
  if (product.models.length && !product.models.includes(vehicle.model)) return "no";
  if (!product.engines.length) return "yes";
  if (vehicle.engine) return product.engines.includes(vehicle.engine) ? "yes" : "no";
  const options = getModel(vehicle.model)?.engines ?? [];
  const matching = options.filter((e) => product.engines.includes(e));
  if (!matching.length) return "no";
  return matching.length === options.length ? "yes" : "check";
}

export const productsForVehicle = (vehicle: Vehicle) => {
  const ranked = PRODUCTS.map((p) => ({ p, fit: fits(p, vehicle) })).filter((x) => x.fit !== "no");
  return ranked.sort((a, b) => Number(b.fit === "yes") - Number(a.fit === "yes")).map((x) => x.p);
};

/** Models a part is listed for, following its engines when no model is named. */
export const modelsFor = (product: Product) =>
  MODELS.filter((m) => {
    if (product.models.length) return product.models.includes(m.id);
    return m.engines.some((e) => product.engines.includes(e));
  });

export function vehicleLabel(vehicle: Vehicle) {
  const model = getModel(vehicle.model);
  const make = getMake(vehicle.make);
  if (!model || !make) return "";
  const engine = vehicle.engine ? getEngine(vehicle.engine) : undefined;
  return [make.name, model.name, model.chassis, engine?.code].filter(Boolean).join(" ");
}

export const normalise = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const haystacks = new Map(
  PRODUCTS.map((p) => [
    p.slug,
    normalise(
      [
        p.name, p.summary, ...p.includes, ...p.symptoms, getCategory(p.category)?.name,
        ...p.makes.map((m) => getMake(m)?.name),
        ...modelsFor(p).map((m) => `${m.name} ${m.chassis}`),
        ...p.engines.map((e) => `${getEngine(e)?.code} ${getEngine(e)?.fittedTo}`),
      ].join(" "),
    ),
  ]),
);

/** Every word has to appear. Parts whose name matches come first. */
export function search(query: string): Product[] {
  const words = normalise(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const score = (p: Product) => words.filter((w) => normalise(p.name).includes(w)).length;
  return PRODUCTS.filter((p) => words.every((w) => haystacks.get(p.slug)!.includes(w))).sort((a, b) => score(b) - score(a));
}

export const money = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", trailingZeroDisplay: "stripIfInteger" }).format(pence / 100);
