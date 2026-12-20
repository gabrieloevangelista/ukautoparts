import { ENGINES, MAKES, MODELS } from "@/data/vehicles";
import type { Engine, Make, Model } from "@/data/types";

export interface KnownIssue {
  /** Stable key used in the URL and as the discussion target, for example "known-rocker-cover-oil-leaks-1a2b". */
  key: string;
  modelId: string;
  title: string;
  /** Where the fault comes from: the model itself or one of its engines. */
  origin: "model" | "engine";
  engine?: Pick<Engine, "id" | "code" | "spec" | "fittedTo">;
}

export const KNOWN_PREFIX = "known-";

function hash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).slice(0, 4).padStart(4, "0");
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/g, "");
}

export function issueKey(title: string): string {
  return `${KNOWN_PREFIX}${slugify(title)}-${hash(title)}`;
}

const cache = new Map<string, KnownIssue[]>();

/** The model's own faults first, then each engine's, without repeats. */
export function knownIssuesFor(modelId: string): KnownIssue[] {
  const hit = cache.get(modelId);
  if (hit) return hit;
  const model = MODELS.find((m) => m.id === modelId);
  if (!model) return [];
  const seen = new Set<string>();
  const out: KnownIssue[] = [];
  const add = (title: string, origin: KnownIssue["origin"], engine?: Engine) => {
    const key = issueKey(title);
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ key, modelId, title, origin, engine: engine && { id: engine.id, code: engine.code, spec: engine.spec, fittedTo: engine.fittedTo } });
  };
  for (const t of model.issues) add(t, "model");
  for (const id of model.engines) {
    const e = ENGINES.find((x) => x.id === id);
    if (e) for (const t of e.issues) add(t, "engine", e);
  }
  cache.set(modelId, out);
  return out;
}

export const isKnownKey = (value: string) => value.startsWith(KNOWN_PREFIX);

export function findKnownIssue(modelId: string, key: string): KnownIssue | undefined {
  return knownIssuesFor(modelId).find((i) => i.key === key);
}

export function modelsByMake(): { make: Make; models: Model[] }[] {
  return MAKES.map((make) => ({ make, models: MODELS.filter((m) => m.make === make.id) }));
}

export const forumModel = (id: string) => MODELS.find((m) => m.id === id);
export const forumMake = (id: string) => MAKES.find((m) => m.id === id);
export const modelTitle = (m: Model) => `${forumMake(m.make)?.name ?? ""} ${m.name} ${m.chassis}`.trim();

/** A target is what people discuss: a community thread (uuid) or a known problem (key). */
export type Target = string;

/** Discussion target for a known problem. The same wording on two cars is two separate discussions. */
export const knownTarget = (modelId: string, key: string): Target => `known:${modelId}:${key}`;
