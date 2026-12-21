import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { COOKIE_OPTIONS } from "./cookie";
import type { Author, Comment, ForumStore, ForumUser, ProductReview, Report, Stats, Thread } from "./types";

/**
 * Production store. Accounts live in Supabase Auth and content in Postgres.
 * The browser never writes to the database: every write goes through a server action, which
 * applies the filters and limits, then uses the service role key kept on the server.
 */

export const supabaseEnv = () => {
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && anon && service ? { url, anon, service } : null;
};

let service: SupabaseClient | undefined;
function db(): SupabaseClient {
  const env = supabaseEnv()!;
  service ??= createClient(env.url, env.service, { auth: { persistSession: false, autoRefreshToken: false } });
  return service;
}

async function authClient() {
  const env = supabaseEnv()!;
  const jar = await cookies();
  return createServerClient(env.url, env.anon, {
    cookieOptions: COOKIE_OPTIONS,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        // Server Components cannot set cookies. The proxy refreshes the session instead.
        try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {}
      },
    },
  });
}

async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3210";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

type Profile = { id: string; display_name: string; is_admin: boolean };
const AUTHOR = "author:forum_profiles!author_id(id,display_name,is_admin)";
const asAuthor = (p: Profile | null | undefined, fallbackId = ""): Author =>
  ({ id: p?.id ?? fallbackId, name: p?.display_name ?? "Former member", isAdmin: !!p?.is_admin });

type ThreadRow = { id: string; model_id: string; title: string; body: string; status: "visible" | "hidden"; created_at: string; author: Profile | null };
const toThread = (r: ThreadRow): Thread => ({ id: r.id, modelId: r.model_id, title: r.title, body: r.body, status: r.status, createdAt: r.created_at, author: asAuthor(r.author) });
type CommentRow = { id: string; target: string; body: string; status: "visible" | "hidden"; created_at: string; author: Profile | null };
const toComment = (r: CommentRow, showHidden: boolean): Comment =>
  ({ id: r.id, target: r.target, body: showHidden || r.status === "visible" ? r.body : "", status: r.status, createdAt: r.created_at, author: asAuthor(r.author) });

const TABLE = { thread: "forum_threads", comment: "forum_comments", review: "product_reviews" } as const;

export const supabaseStore: ForumStore = {
  name: "supabase",

  async currentUser() {
    const { data } = await (await authClient()).auth.getUser();
    const user = data.user;
    if (!user) return null;
    const profile = check(await db().from("forum_profiles").select("id,display_name,is_admin").eq("id", user.id).maybeSingle<Profile>());
    if (!profile) return null;
    return { id: user.id, email: user.email ?? "", displayName: profile.display_name, isAdmin: profile.is_admin } satisfies ForumUser;
  },

  async signUp({ email, password, displayName, fullName, phone }) {
    const { data, error } = await (await authClient()).auth.signUp({
      email, password,
      options: { data: { display_name: displayName, full_name: fullName, phone }, emailRedirectTo: `${await siteUrl()}/auth/callback` },
    });
    if (error) {
      if (error.code === "weak_password") return { error: "That password is too weak. Try a longer one." };
      if (error.code === "over_email_send_rate_limit" || error.status === 429) return { error: "Too many sign-up emails just now. Please try again in a few minutes." };
      return { error: "We could not create that account. Check the details and try again." };
    }
    // With email confirmation on, Supabase returns no session. It also hides whether the email is already registered.
    return { ok: true, needsConfirmation: !data.session };
  },

  async signIn({ email, password }) {
    const { error } = await (await authClient()).auth.signInWithPassword({ email, password });
    if (!error) return { ok: true };
    if (error.code === "email_not_confirmed") return { error: "Please confirm your email first. Check your inbox for our message." };
    return { error: "Email or password is not right." };
  },

  async signOut() { await (await authClient()).auth.signOut(); },

  async deleteAccount(userId) {
    check(await db().auth.admin.deleteUser(userId).then((r) => ({ data: r.data, error: r.error })));
    await (await authClient()).auth.signOut().catch(() => undefined);
  },

  async nameTaken(name) {
    const rows = check(await db().from("forum_profiles").select("id").ilike("display_name", name.replace(/[%_\\]/g, "\\$&")).limit(1));
    return (rows ?? []).length > 0;
  },

  async threadCounts() {
    const rows = check(await db().rpc("forum_thread_counts")) as { model_id: string; total: number }[];
    return Object.fromEntries(rows.map((r) => [r.model_id, Number(r.total)]));
  },

  async listThreads(modelId, includeHidden) {
    let q = db().from("forum_threads").select(`id,model_id,title,body,status,created_at,${AUTHOR}`).eq("model_id", modelId).order("created_at", { ascending: false }).limit(200);
    if (!includeHidden) q = q.eq("status", "visible");
    return (check(await q) as unknown as ThreadRow[]).map(toThread);
  },

  async latestThreads(limit) {
    const rows = check(await db().from("forum_threads").select(`id,model_id,title,body,status,created_at,${AUTHOR}`).eq("status", "visible").order("created_at", { ascending: false }).limit(limit));
    return (rows as unknown as ThreadRow[]).map(toThread);
  },

  async getThread(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const row = check(await db().from("forum_threads").select(`id,model_id,title,body,status,created_at,${AUTHOR}`).eq("id", id).maybeSingle());
    return row ? toThread(row as unknown as ThreadRow) : null;
  },

  async createThread({ modelId, authorId, title, body }) {
    const row = check(await db().from("forum_threads").insert({ model_id: modelId, author_id: authorId, title, body }).select(`id,model_id,title,body,status,created_at,${AUTHOR}`).single());
    return toThread(row as unknown as ThreadRow);
  },

  async listComments(target, includeHidden) {
    const rows = check(await db().from("forum_comments").select(`id,target,body,status,created_at,${AUTHOR}`).eq("target", target).order("created_at", { ascending: true }).limit(500));
    return (rows as unknown as CommentRow[]).map((r) => toComment(r, includeHidden));
  },

  async addComment({ target, authorId, body }) {
    const row = check(await db().from("forum_comments").insert({ target, author_id: authorId, body }).select(`id,target,body,status,created_at,${AUTHOR}`).single());
    return toComment(row as unknown as CommentRow, true);
  },

  async stats(targets, viewerId) {
    const out: Record<string, Stats> = Object.fromEntries(targets.map((t) => [t, { same: 0, comments: 0, mine: false }]));
    if (!targets.length) return out;
    const same = check(await db().from("forum_same").select("target,user_id").in("target", targets)) as { target: string; user_id: string }[];
    for (const s of same) { out[s.target].same += 1; if (s.user_id === viewerId) out[s.target].mine = true; }
    const comments = check(await db().from("forum_comments").select("target").in("target", targets).eq("status", "visible").limit(5000)) as { target: string }[];
    for (const c of comments) out[c.target].comments += 1;
    return out;
  },

  async toggleSame(target, userId) {
    const existing = check(await db().from("forum_same").select("target").eq("target", target).eq("user_id", userId).maybeSingle());
    if (existing) { check(await db().from("forum_same").delete().eq("target", target).eq("user_id", userId)); return false; }
    check(await db().from("forum_same").insert({ target, user_id: userId }));
    return true;
  },

  async recentActivity(userId, sinceMs) {
    const since = new Date(sinceMs).toISOString();
    const [t, c] = await Promise.all([
      db().from("forum_threads").select("created_at").eq("author_id", userId).gte("created_at", since),
      db().from("forum_comments").select("created_at").eq("author_id", userId).gte("created_at", since),
    ]);
    const ms = (rows: { created_at: string }[]) => rows.map((r) => Date.parse(r.created_at));
    return { threads: ms(check(t) ?? []), comments: ms(check(c) ?? []) };
  },

  async listReviews(product, includeHidden) {
    let q = db().from("product_reviews").select(`id,product,rating,car,body,status,created_at,${AUTHOR}`).eq("product", product).order("created_at", { ascending: false }).limit(200);
    if (!includeHidden) q = q.eq("status", "visible");
    const rows = check(await q) as unknown as { id: string; product: string; rating: 1 | 2 | 3 | 4 | 5; car: string; body: string; status: "visible" | "hidden"; created_at: string; author: Profile | null }[];
    return rows.map((r): ProductReview => ({ id: r.id, product: r.product, rating: r.rating, car: r.car, body: r.body, status: r.status, createdAt: r.created_at, author: asAuthor(r.author) }));
  },

  async hasReviewed(product, userId) {
    const row = check(await db().from("product_reviews").select("id").eq("product", product).eq("author_id", userId).maybeSingle());
    return !!row;
  },

  async addReview({ product, authorId, rating, car, body }) {
    check(await db().from("product_reviews").insert({ product, author_id: authorId, rating, car, body }));
  },

  async setHidden(kind, id, hidden) {
    check(await db().from(TABLE[kind]).update({ status: hidden ? "hidden" : "visible" }).eq("id", id));
  },

  async remove(kind, id) {
    check(await db().from(TABLE[kind]).delete().eq("id", id));
  },

  async createReport({ kind, ref, path, reason, details, reporterId, contact }) {
    check(await db().from("forum_reports").insert({ kind, ref, path, reason, details, reporter_id: reporterId, contact }));
  },

  async listReports(status) {
    const rows = check(await db().from("forum_reports").select("id,kind,ref,path,reason,details,contact,status,created_at,reporter:forum_profiles!reporter_id(display_name)").eq("status", status).order("created_at", { ascending: false }).limit(200)) as unknown as {
      id: string; kind: Report["kind"]; ref: string; path: string; reason: string; details: string; contact: string | null; status: "open" | "done"; created_at: string; reporter: { display_name: string } | null;
    }[];
    const threadIds = rows.filter((r) => r.kind === "thread").map((r) => r.ref).filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    const commentIds = rows.filter((r) => r.kind === "comment").map((r) => r.ref).filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    const [t, c] = await Promise.all([
      threadIds.length ? db().from("forum_threads").select("id,body").in("id", threadIds) : Promise.resolve({ data: [], error: null }),
      commentIds.length ? db().from("forum_comments").select("id,body").in("id", commentIds) : Promise.resolve({ data: [], error: null }),
    ]);
    const text = new Map<string, string>([...(check(t) as { id: string; body: string }[]), ...(check(c) as { id: string; body: string }[])].map((x) => [x.id, x.body]));
    return rows.map((r) => ({
      id: r.id, kind: r.kind, ref: r.ref, path: r.path, reason: r.reason, details: r.details, contact: r.contact, status: r.status,
      createdAt: r.created_at, reporterName: r.reporter?.display_name ?? null, excerpt: text.get(r.ref)?.slice(0, 300) ?? null,
    }));
  },

  async resolveReport(id) {
    check(await db().from("forum_reports").update({ status: "done", resolved_at: new Date().toISOString() }).eq("id", id));
  },
};
