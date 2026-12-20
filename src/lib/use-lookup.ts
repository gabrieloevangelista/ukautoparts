"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { MakeId } from "@/data/types";
import { cleanRegistration, isRegistration, type Match } from "./registration";
import { vehicleStore } from "./store";

export interface LookupState {
  registration: string;
  loading: boolean;
  /** Shown above the choices in the car dialog. */
  message: string;
  make?: MakeId;
  matches: Match[];
}

const IDLE: LookupState = { registration: "", loading: false, message: "", matches: [] };
let state = IDLE;
const listeners = new Set<() => void>();
const set = (next: LookupState) => {
  state = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

const MANUAL = "Choose your make, model and engine below.";
const ERRORS: Record<string, string> = {
  invalid: "That does not look like a UK registration. Check it and try again.",
  "not-found": `We could not find that registration. Check it, or ${MANUAL.toLowerCase()}`,
  "not-configured": `Registration lookup is not switched on yet. ${MANUAL}`,
  busy: "Too many lookups in a row. Wait a minute and try again.",
  unavailable: `The lookup service is not answering. ${MANUAL}`,
};

export const resetLookup = () => set(IDLE);
export const dialog = () => document.getElementById("car-dialog") as HTMLDialogElement | null;
const show = (next: LookupState) => {
  set(next);
  const d = dialog();
  if (d && !d.open) d.showModal();
};

export function useLookup() {
  const router = useRouter();
  const current = useSyncExternalStore(subscribe, () => state, () => IDLE);

  const choose = (make: MakeId, match: Match, registration: string) => {
    vehicleStore.write({ make, ...match, registration });
    dialog()?.close();
    resetLookup();
    router.push("/my-car");
  };

  const run = async (value: string) => {
    const registration = cleanRegistration(value);
    const base = { ...IDLE, registration };
    if (!isRegistration(registration)) return show({ ...base, registration: "", message: ERRORS.invalid });
    set({ ...base, loading: true });
    try {
      const response = await fetch("/api/vehicle", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ registration }),
      });
      const data = await response.json();
      if (!response.ok) return show({ ...base, message: ERRORS[data.error] ?? ERRORS.unavailable });
      const { make, matches, description } = data as { make: MakeId | null; matches: Match[]; description: string };
      if (!make) return show({ ...base, message: `That is a ${description}. We only list parts for the makes below.` });
      if (matches.length === 1) return choose(make, matches[0], registration);
      show({
        ...base, make, matches,
        message: matches.length ? `We found a ${description}. Which one is it?` : `We found a ${description}, but we do not list that model yet.`,
      });
    } catch {
      show({ ...base, message: ERRORS.unavailable });
    }
  };

  return { ...current, run, choose };
}
