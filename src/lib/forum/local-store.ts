import "server-only";
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import type { Comment, ForumStore, ForumUser, ProductReview, Report, Stats, Thread } from "./types";

/**
 * Development store. Keeps everything in one JSON file so the forum runs on this computer with no
 * database. Not for a live site: it is one file on one machine. Production uses Supabase.
 */

interface User { id: string; email: string; displayName: string; fullName?: string; phone?: string; salt: string; hash: string; createdAt: string }
interface Db {
  secret: string;
  users: User[];
  threads: { id: string; modelId: string; authorId: string; title: string; body: string; status: "visible" | "hidden"; createdAt: string }[];
  comments: { id: string; target: string; authorId: string; body: string; status: "visible" | "hidden"; createdAt: string }[];
  same: { target: string; userId: string }[];
  reviews?: { id: string; product: string; authorId: string; rating: 1 | 2 | 3 | 4 | 5; car: string; body: string; status: "visible" | "hidden"; createdAt: string }[];
  reports: { id: string; kind: Report["kind"]; ref: string; path: string; reason: string; details: string; reporterId: string | null; contact: string | null; status: "open" | "done"; createdAt: string }[];
}

const FILE = path.join(process.cwd(), ".data", "forum.json");
const COOKIE = "forum_session";
const SESSION_MS = 14 * 24 * 3600 * 1000;

let queue: Promise<unknown> = Promise.resolve();
const exclusive = <T,>(fn: () => Promise<T>): Promise<T> => {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
};

async function load(): Promise<Db> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Db;
  } catch {
    return { secret: randomBytes(32).toString("hex"), users: [], threads: [], comments: [], same: [], reports: [] };
  }
}

async function save(db: Db) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(db, null, 2));
  await rename(tmp, FILE);
}

/** Read-only work. */
const read = <T,>(fn: (db: Db) => T): Promise<T> => exclusive(async () => fn(await load()));
/** Work that changes the file. */
const write = <T,>(fn: (db: Db) => T): Promise<T> => exclusive(async () => { const db = await load(); const out = fn(db); await save(db); return out; });

const adminEmails = () => (process.env.FORUM_LOCAL_ADMIN_EMAIL ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
/** On this test store the first account created is the administrator, so no setup is needed. FORUM_LOCAL_ADMIN_EMAIL adds more. */
const isAdmin = (db: Db, u: User) => db.users[0]?.id === u.id || adminEmails().includes(u.email);
const author = (db: Db, id: string) => {
  const u = db.users.find((x) => x.id === id);
  return { id, name: u?.displayName ?? "Former member", isAdmin: !!u && isAdmin(db, u) };
};
const hashPassword = (password: string, salt: string) => scryptSync(password, salt, 64).toString("hex");
const sign = (db: Db, payload: string) => createHmac("sha256", db.secret).update(payload).digest("hex");

const toThread = (db: Db, t: Db["threads"][number]): Thread => ({ ...t, author: author(db, t.authorId) });
const toComment = (db: Db, c: Db["comments"][number]): Comment => ({ ...c, author: author(db, c.authorId) });

export const localStore: ForumStore = {
  name: "local",

  async currentUser() {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return null;
    const [id, exp, sig] = raw.split(".");
    return read((db) => {
      if (!id || !exp || !sig || Number(exp) < Date.now()) return null;
      const want = Buffer.from(sign(db, `${id}.${exp}`));
      const got = Buffer.from(sig);
      if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
      const u = db.users.find((x) => x.id === id);
      return u ? ({ id: u.id, email: u.email, displayName: u.displayName, isAdmin: isAdmin(db, u) } satisfies ForumUser) : null;
    });
  },

  async signUp({ email, password, displayName, fullName, phone }) {
    const result: { error: string } | { user: User } = await write((db): { error: string } | { user: User } => {
      if (db.users.some((u) => u.email === email)) return { error: "An account with that email already exists. Try logging in." };
      const salt = randomBytes(16).toString("hex");
      const user: User = { id: randomUUID(), email, displayName, fullName, phone, salt, hash: hashPassword(password, salt), createdAt: new Date().toISOString() };
      db.users.push(user);
      return { user };
    });
    if ("error" in result) return result;
    await startSession(result.user.id);
    return { ok: true };
  },

  async signIn({ email, password }) {
    const id = await read((db) => {
      const u = db.users.find((x) => x.email === email);
      if (!u) { hashPassword(password, "0".repeat(32)); return null; } // keeps the timing alike
      const a = Buffer.from(hashPassword(password, u.salt));
      const b = Buffer.from(u.hash);
      return a.length === b.length && timingSafeEqual(a, b) ? u.id : null;
    });
    if (!id) return { error: "Email or password is not right." };
    await startSession(id);
    return { ok: true };
  },

  async signOut() { (await cookies()).delete(COOKIE); },

  async deleteAccount(userId) {
    await write((db) => {
      const mine = new Set(db.threads.filter((t) => t.authorId === userId).map((t) => t.id));
      db.users = db.users.filter((u) => u.id !== userId);
      db.threads = db.threads.filter((t) => t.authorId !== userId);
      db.comments = db.comments.filter((c) => c.authorId !== userId && !mine.has(c.target));
      db.same = db.same.filter((s) => s.userId !== userId && !mine.has(s.target));
      db.reviews = (db.reviews ?? []).filter((r) => r.authorId !== userId);
      db.reports.forEach((r) => { if (r.reporterId === userId) r.reporterId = null; });
    });
    (await cookies()).delete(COOKIE);
  },

  nameTaken: (name) => read((db) => db.users.some((u) => u.displayName.toLowerCase() === name.toLowerCase())),

  threadCounts: () => read((db) => {
    const out: Record<string, number> = {};
    for (const t of db.threads) if (t.status === "visible") out[t.modelId] = (out[t.modelId] ?? 0) + 1;
    return out;
  }),

  listThreads: (modelId, includeHidden) => read((db) =>
    db.threads.filter((t) => t.modelId === modelId && (includeHidden || t.status === "visible"))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((t) => toThread(db, t))),

  latestThreads: (limit) => read((db) =>
    db.threads.filter((t) => t.status === "visible")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit).map((t) => toThread(db, t))),

  getThread: (id) => read((db) => { const t = db.threads.find((x) => x.id === id); return t ? toThread(db, t) : null; }),

  createThread: ({ modelId, authorId, title, body }) => write((db) => {
    const t = { id: randomUUID(), modelId, authorId, title, body, status: "visible" as const, createdAt: new Date().toISOString() };
    db.threads.push(t);
    return toThread(db, t);
  }),

  listComments: (target, includeHidden) => read((db) =>
    db.comments.filter((c) => c.target === target)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((c) => toComment(db, includeHidden || c.status === "visible" ? c : { ...c, body: "" }))),

  addComment: ({ target, authorId, body }) => write((db) => {
    const c = { id: randomUUID(), target, authorId, body, status: "visible" as const, createdAt: new Date().toISOString() };
    db.comments.push(c);
    return toComment(db, c);
  }),

  stats: (targets, viewerId) => read((db) => {
    const out: Record<string, Stats> = {};
    for (const t of targets) {
      out[t] = {
        same: db.same.filter((s) => s.target === t).length,
        comments: db.comments.filter((c) => c.target === t && c.status === "visible").length,
        mine: !!viewerId && db.same.some((s) => s.target === t && s.userId === viewerId),
      };
    }
    return out;
  }),

  toggleSame: (target, userId) => write((db) => {
    const i = db.same.findIndex((s) => s.target === target && s.userId === userId);
    if (i >= 0) { db.same.splice(i, 1); return false; }
    db.same.push({ target, userId });
    return true;
  }),

  recentActivity: (userId, sinceMs) => read((db) => ({
    threads: db.threads.filter((t) => t.authorId === userId && Date.parse(t.createdAt) >= sinceMs).map((t) => Date.parse(t.createdAt)),
    comments: db.comments.filter((c) => c.authorId === userId && Date.parse(c.createdAt) >= sinceMs).map((c) => Date.parse(c.createdAt)),
  })),

  listReviews: (product, includeHidden) => read((db) =>
    (db.reviews ?? []).filter((r) => r.product === product && (includeHidden || r.status === "visible"))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r): ProductReview => ({ ...r, author: author(db, r.authorId) }))),

  hasReviewed: (product, userId) => read((db) => (db.reviews ?? []).some((r) => r.product === product && r.authorId === userId)),

  addReview: ({ product, authorId, rating, car, body }) => write((db) => {
    (db.reviews ??= []).push({ id: randomUUID(), product, authorId, rating: rating as 1 | 2 | 3 | 4 | 5, car, body, status: "visible", createdAt: new Date().toISOString() });
  }),

  setHidden: (kind, id, hidden) => write((db) => {
    const list = kind === "thread" ? db.threads : kind === "comment" ? db.comments : (db.reviews ?? []);
    const row = list.find((x) => x.id === id);
    if (row) row.status = hidden ? "hidden" : "visible";
  }),

  remove: (kind, id) => write((db) => {
    if (kind === "review") {
      db.reviews = (db.reviews ?? []).filter((r) => r.id !== id);
    } else if (kind === "thread") {
      db.threads = db.threads.filter((t) => t.id !== id);
      db.comments = db.comments.filter((c) => c.target !== id);
      db.same = db.same.filter((s) => s.target !== id);
    } else {
      db.comments = db.comments.filter((c) => c.id !== id);
    }
  }),

  createReport: (input) => write((db) => { db.reports.push({ id: randomUUID(), status: "open", createdAt: new Date().toISOString(), ...input }); }),

  listReports: (status) => read((db) => db.reports.filter((r) => r.status === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r): Report => {
      const text = r.kind === "thread" ? db.threads.find((t) => t.id === r.ref)?.body : r.kind === "comment" ? db.comments.find((c) => c.id === r.ref)?.body : null;
      return { ...r, reporterName: r.reporterId ? author(db, r.reporterId).name : null, excerpt: text ? text.slice(0, 300) : null };
    })),

  resolveReport: (id) => write((db) => { const r = db.reports.find((x) => x.id === id); if (r) r.status = "done"; }),
};

async function startSession(userId: string) {
  const exp = Date.now() + SESSION_MS;
  const secret = await read((db) => db.secret);
  const sig = createHmac("sha256", secret).update(`${userId}.${exp}`).digest("hex");
  (await cookies()).set(COOKIE, `${userId}.${exp}.${sig}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_MS / 1000 });
}
