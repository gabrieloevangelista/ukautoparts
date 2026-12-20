"use client";

import { useSyncExternalStore } from "react";
import type { EnquiryDetails } from "./basket";

const EMPTY_ORDER: EnquiryDetails = { name: "", email: "", phone: "", postcode: "", house: "", address: "", town: "", registration: "", notes: "", payment: "" };

/** Answers live in memory only: they survive going back to the basket, and a reload clears the customer's personal data. */
let draft = EMPTY_ORDER;
const listeners = new Set<() => void>();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function setDraft(change: Partial<EnquiryDetails>) {
  draft = { ...draft, ...change };
  listeners.forEach((l) => l());
}
export const getDraft = () => draft;
export const useDraft = () => useSyncExternalStore(subscribe, getDraft, () => EMPTY_ORDER);
