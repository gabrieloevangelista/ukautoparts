"use client";

import { useSyncExternalStore } from "react";
import type { Vehicle } from "@/data/types";
import { type Basket, cleanBasket } from "./basket";
import { getModel } from "./catalogue";
import { cleanRegistration, isRegistration, OTHER_ENGINE } from "./registration";

/** Small localStorage store. Renders the empty value on the server and during hydration. */
function persisted<T>(key: string, empty: T, parse: (value: unknown) => T) {
  let cache: { raw: string | null; value: T } | undefined;
  const listeners = new Set<() => void>();

  const read = (): T => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return cache?.value ?? empty;
    }
    if (cache?.raw === raw) return cache.value;
    let value = empty;
    try {
      if (raw) value = parse(JSON.parse(raw));
    } catch {
      value = empty;
    }
    cache = { raw, value };
    return value;
  };

  const write = (value: T) => {
    const raw = JSON.stringify(value);
    try {
      localStorage.setItem(key, raw);
    } catch {
      // Private browsing can block storage: keep the value for this visit.
    }
    cache = { raw, value };
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  };

  return { read, write, use: () => useSyncExternalStore(subscribe, read, () => empty) };
}

function parseVehicle(value: unknown): Vehicle | null {
  const v = value as Vehicle | null;
  const model = v && getModel(v.model);
  if (!v || !model || model.make !== v.make) return null;
  const known = v.engine === OTHER_ENGINE || model.engines.includes(v.engine ?? "");
  return {
    make: v.make,
    model: v.model,
    engine: known ? v.engine : undefined,
    registration: typeof v.registration === "string" && isRegistration(v.registration) ? cleanRegistration(v.registration) : undefined,
  };
}

export const basketStore = persisted<Basket>("shop.basket", {}, cleanBasket);
export const vehicleStore = persisted<Vehicle | null>("shop.vehicle", null, parseVehicle);
