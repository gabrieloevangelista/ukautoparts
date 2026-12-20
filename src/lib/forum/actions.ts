"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkComment, checkDisplayName, checkEmail, checkFullName, checkPhone, checkPassword, checkThreadBody, checkTitle, isReason, LIMITS, safeNext, tidy,
} from "./content";
import { findKnownIssue, forumModel, isKnownKey, knownTarget } from "./known";
import { createThrottle, decidePost } from "./rate";
import { getStore } from "./store";
import type { ForumStore, ForumUser, ReportKind } from "./types";

export type FormState = { error?: string; message?: string; values?: Record<string, string> } | undefined;

const authThrottle = createThrottle(10, 10 * 60_000);
const reportThrottle = createThrottle(6, 60 * 60_000);
const OFF = "The forum is not switched on yet.";

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
const text = (fd: FormData, key: string) => (typeof fd.get(key) === "string" ? (fd.get(key) as string) : "");
const values = (fd: FormData, keys: string[]) => Object.fromEntries(keys.map((k) => [k, text(fd, k)]));
/** Bots fill hidden fields. Pretend it worked and do nothing. */
const trapped = (fd: FormData) => text(fd, "website") !== "";

async function who(): Promise<{ store: ForumStore; user: ForumUser | null } | null> {
  const store = getStore();
  return store ? { store, user: await store.currentUser() } : null;
}

async function run(fn: () => Promise<FormState>): Promise<FormState> {
  try { return await fn(); } catch (e) {
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e;
    console.error("forum action failed", e);
    return { error: "Something went wrong on our side. Please try again in a moment." };
  }
}

export async function signUpAction(_prev: FormState, fd: FormData): Promise<FormState> {
  return run(async () => {
  const v = values(fd, ["email", "displayName", "fullName", "phone"]);
  if (trapped(fd)) return { message: "Check your email to confirm your account." };
  const ctx = await who();
  if (!ctx) return { error: OFF, values: v };
  if (authThrottle(`up:${await ip()}`)) return { error: "Too many attempts. Please wait a few minutes.", values: v };
  const email = checkEmail(text(fd, "email"));
  const name = checkDisplayName(text(fd, "displayName"));
  const fullName = checkFullName(text(fd, "fullName"));
  const phone = checkPhone(text(fd, "phone"));
  const password = checkPassword(text(fd, "password"));
  for (const c of [fullName, name, email, phone, password]) if (!c.ok) return { error: c.error, values: v };
  if (text(fd, "password") !== text(fd, "confirmPassword")) return { error: "The two passwords do not match.", values: v };
  if (text(fd, "agree") !== "on") return { error: "Please tick the box to accept the terms and community rules.", values: v };
  if (!email.ok || !name.ok || !password.ok || !fullName.ok || !phone.ok) return { error: "Check the details and try again.", values: v };
  if (await ctx.store.nameTaken(name.value)) return { error: "That username is taken. Please choose another.", values: v };
  const res = await ctx.store.signUp({ email: email.value, password: password.value, displayName: name.value, fullName: fullName.value, phone: phone.value });
  if ("error" in res) return { error: res.error, values: v };
  if (res.needsConfirmation) return { message: "Almost there. We have sent you an email. Click the link in it to confirm your account, then log in." };
  redirect(safeNext(text(fd, "next")));
  });
}

export async function signInAction(_prev: FormState, fd: FormData): Promise<FormState> {
  return run(async () => {
  const v = values(fd, ["email"]);
  const ctx = await who();
  if (!ctx) return { error: OFF, values: v };
  if (authThrottle(`in:${await ip()}`)) return { error: "Too many attempts. Please wait a few minutes.", values: v };
  const email = checkEmail(text(fd, "email"));
  if (!email.ok) return { error: email.error, values: v };
  const res = await ctx.store.signIn({ email: email.value, password: text(fd, "password") });
  if ("error" in res) return { error: res.error, values: v };
  redirect(safeNext(text(fd, "next")));
  });
}

export async function signOutAction() {
  await getStore()?.signOut();
  redirect("/forum");
}

export async function deleteAccountAction() {
  const ctx = await who();
  if (ctx?.user) await ctx.store.deleteAccount(ctx.user.id);
  redirect("/forum");
}

/** The discussion a request refers to: a known problem or a community thread, checked against the model. */
async function resolveTarget(store: ForumStore, modelId: string, param: string, user: ForumUser | null) {
  if (!forumModel(modelId)) return null;
  if (isKnownKey(param)) return findKnownIssue(modelId, param) ? { target: knownTarget(modelId, param), kind: "known" as const } : null;
  const thread = await store.getThread(param);
  if (!thread || thread.modelId !== modelId || (thread.status === "hidden" && !user?.isAdmin)) return null;
  return { target: thread.id, kind: "thread" as const };
}

export async function createThreadAction(modelId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  return run(async () => {
  const v = values(fd, ["title", "body"]);
  const ctx = await who();
  if (!ctx) return { error: OFF, values: v };
  if (!ctx.user) return { error: "Please log in to start a thread.", values: v };
  if (!forumModel(modelId)) return { error: "That car was not found.", values: v };
  if (trapped(fd)) redirect(`/forum/${modelId}`);
  const title = checkTitle(text(fd, "title"), ctx.user.isAdmin);
  const body = checkThreadBody(text(fd, "body"), ctx.user.isAdmin);
  if (!title.ok) return { error: title.error, values: v };
  if (!body.ok) return { error: body.error, values: v };
  const now = Date.now();
  const rate = decidePost("thread", await ctx.store.recentActivity(ctx.user.id, now - 86_400_000), now, ctx.user.isAdmin);
  if (!rate.ok) return { error: rate.error, values: v };
  const thread = await ctx.store.createThread({ modelId, authorId: ctx.user.id, title: title.value, body: body.value });
  revalidatePath(`/forum/${modelId}`);
  redirect(`/forum/${modelId}/${thread.id}`);
  });
}

export async function addCommentAction(modelId: string, param: string, _prev: FormState, fd: FormData): Promise<FormState> {
  return run(async () => {
  const v = values(fd, ["body"]);
  const ctx = await who();
  if (!ctx) return { error: OFF, values: v };
  if (!ctx.user) return { error: "Please log in to comment.", values: v };
  const t = await resolveTarget(ctx.store, modelId, param, ctx.user);
  if (!t) return { error: "That discussion was not found.", values: v };
  if (trapped(fd)) return { message: "Comment posted." };
  const body = checkComment(text(fd, "body"), ctx.user.isAdmin);
  if (!body.ok) return { error: body.error, values: v };
  const now = Date.now();
  const rate = decidePost("comment", await ctx.store.recentActivity(ctx.user.id, now - 86_400_000), now, ctx.user.isAdmin);
  if (!rate.ok) return { error: rate.error, values: v };
  await ctx.store.addComment({ target: t.target, authorId: ctx.user.id, body: body.value });
  revalidatePath(`/forum/${modelId}/${param}`);
  return { message: "Comment posted." };
  });
}

export async function toggleSameAction(modelId: string, param: string) {
  const ctx = await who();
  const path = `/forum/${modelId}/${param}`;
  if (!ctx) return;
  if (!ctx.user) redirect(`/login?next=${encodeURIComponent(path)}`);
  const t = await resolveTarget(ctx.store, modelId, param, ctx.user);
  if (!t) return;
  await ctx.store.toggleSame(t.target, ctx.user.id);
  revalidatePath(path);
  revalidatePath(`/forum/${modelId}`);
}

export async function reportAction(_prev: FormState, fd: FormData): Promise<FormState> {
  return run(async () => {
  const v = values(fd, ["reason", "details", "contact"]);
  const ctx = await who();
  if (!ctx) return { error: OFF, values: v };
  if (trapped(fd)) return { message: "Thank you. We will look at this as soon as we can." };
  if (reportThrottle(`report:${ctx.user?.id ?? await ip()}`)) return { error: "You have sent several reports already. Please wait a while.", values: v };
  const kind = text(fd, "kind") as ReportKind;
  const ref = text(fd, "ref");
  const path = text(fd, "path");
  const reason = text(fd, "reason");
  if (!["thread", "comment", "known"].includes(kind) || !ref || ref.length > 200) return { error: "We could not tell what you are reporting. Use the Report link next to the post.", values: v };
  if (!path.startsWith("/forum/") || path.length > 300 || path.includes("//")) return { error: "We could not tell where that post is.", values: v };
  if (!isReason(reason)) return { error: "Please choose a reason.", values: v };
  const details = tidy(text(fd, "details")).slice(0, LIMITS.report.max);
  const contact = tidy(text(fd, "contact")).slice(0, 254) || null;
  await ctx.store.createReport({ kind, ref, path, reason, details, reporterId: ctx.user?.id ?? null, contact });
  return { message: "Thank you. We will look at this as soon as we can." };
  });
}

async function adminOnly() {
  const ctx = await who();
  if (!ctx?.user?.isAdmin) redirect("/forum");
  return { store: ctx.store, user: ctx.user };
}

export async function moderateAction(fd: FormData) {
  const { store } = await adminOnly();
  const op = text(fd, "op");
  const kind = text(fd, "kind");
  const id = text(fd, "id");
  const path = text(fd, "path");
  if ((kind !== "thread" && kind !== "comment") || !id) return;
  if (op === "hide" || op === "unhide") await store.setHidden(kind, id, op === "hide");
  else if (op === "delete") await store.remove(kind, id);
  revalidatePath("/forum", "layout");
  const next = safeNext(path, "/forum");
  // A deleted thread has no page to go back to.
  redirect(op === "delete" && kind === "thread" ? next.split("/").slice(0, 3).join("/") || "/forum" : next);
}

export async function resolveReportAction(fd: FormData) {
  const { store } = await adminOnly();
  await store.resolveReport(text(fd, "id"));
  revalidatePath("/forum/moderation");
}
