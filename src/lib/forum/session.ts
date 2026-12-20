import "server-only";
import { getStore } from "./store";
import type { ForumStore, ForumUser } from "./types";

/** The store and the signed-in person, or null when the forum is not switched on. */
export async function gate(): Promise<{ store: ForumStore; user: ForumUser | null } | null> {
  const store = getStore();
  return store ? { store, user: await store.currentUser() } : null;
}

export const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
