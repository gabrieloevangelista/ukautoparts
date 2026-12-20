import "server-only";
import { localStore } from "./local-store";
import { supabaseEnv, supabaseStore } from "./supabase-store";
import type { ForumStore } from "./types";

/**
 * Which backend runs the forum.
 * - supabase: SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are set.
 * - local: a JSON file in .data, for working on this computer. Only outside production unless FORUM_BACKEND=local.
 * - off: nothing is set up, so the forum shows a "coming soon" page.
 */
export function forumBackend(): "supabase" | "local" | "off" {
  if (supabaseEnv() && process.env.FORUM_BACKEND !== "local") return "supabase";
  if (process.env.NODE_ENV !== "production" || process.env.FORUM_BACKEND === "local") return "local";
  return "off";
}

export function getStore(): ForumStore | null {
  const b = forumBackend();
  return b === "supabase" ? supabaseStore : b === "local" ? localStore : null;
}
