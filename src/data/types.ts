export type MakeId =
  | "bmw" | "mini" | "mercedes-benz" | "audi" | "porsche" | "land-rover" | "aston-martin" | "rolls-royce";

export type CategoryId =
  | "engine" | "cooling" | "oil-and-filters" | "service-kits" | "ignition-and-fuel" | "turbo-and-intake"
  | "gearbox-and-drivetrain" | "suspension-and-steering" | "brakes" | "electrical" | "body-and-interior";

export type DepartmentId = "powertrain" | "chassis" | "cabin";

/** File name in public/pecas, rendered by scripts/estudio. */
export type ImageId =
  | "disco" | "pastilhas" | "pistao" | "corrente" | "filtro" | "bomba" | "termostato" | "ignicao" | "coxim"
  | "bandeja" | "amortecedor" | "bolsa" | "turbo" | "pressurizacao" | "bateria" | "oleo" | "tampa" | "mecatronica"
  | "bombaalta" | "sensor" | "puxador" | "embreagem" | "direcao"
  | "kit-servico" | "kit-filtros" | "kit-arrefecimento";

export interface Make {
  id: MakeId;
  name: string;
  summary: string;
  /** "research" came from the client's brief. "added" was written for this build and needs a technical review. */
  source: "research" | "added";
}

export interface Category {
  id: CategoryId;
  name: string;
  department: DepartmentId;
  image: ImageId;
  description: string;
}

export interface Engine {
  id: string;
  make: MakeId;
  code: string;
  spec: string;
  from: number;
  /** null means still in production */
  to: number | null;
  fittedTo: string;
  issues: string[];
}

export interface Model {
  id: string;
  make: MakeId;
  name: string;
  chassis: string;
  from: number;
  to: number | null;
  engines: string[];
  issues: string[];
}

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  image: ImageId;
  makes: MakeId[];
  /** Empty means any engine in the listed models. */
  engines: string[];
  /** Empty means any model that uses the listed engines. */
  models: string[];
  summary: string;
  /** What comes in the box, for kits. Empty for a single part. */
  includes: string[];
  symptoms: string[];
  replaceWith: string[];
  /** The shop's own price in pence including VAT. null until the shop sets it, and the guide price shows instead. */
  price: number | null;
  /** Typical UK price in pence, from src/data/prices.ts. */
  guide: number | null;
  featured: boolean;
}

export interface Vehicle {
  make: MakeId;
  model: string;
  /** Engine id, or "other" when the car has an engine we do not list. */
  engine?: string;
  registration?: string;
}
