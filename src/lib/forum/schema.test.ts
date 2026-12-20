import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

/**
 * Runs the real Supabase migration on an in-memory Postgres, with a stand-in for Supabase's auth schema,
 * to check the tables, triggers and row level security behave as the README says.
 */
const SQL = readFileSync(path.join(process.cwd(), "supabase/migrations/20261220120000_forum.sql"), "utf8");

let db: PGlite;
const ID1 = "11111111-1111-1111-1111-111111111111";
const ID2 = "22222222-2222-2222-2222-222222222222";

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
  `);
  await db.exec(SQL);
}, 60_000);

const asRole = async <T,>(role: string, fn: () => Promise<T>) => {
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally { await db.exec("reset role"); }
};

describe("forum migration", () => {
  it("creates a profile for each new account, using the chosen display name", async () => {
    await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, 'a@x.test', '{\"display_name\":\"Dave_F30\",\"full_name\":\"Dave Mitchell\",\"phone\":\"07700 900123\"}')", [ID1]);
    await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, 'b@x.test', '{\"display_name\":\"dave_f30\"}')", [ID2]);
    const { rows } = await db.query<{ id: string; display_name: string; is_admin: boolean }>("select * from public.forum_profiles order by display_name");
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.id === ID1)?.display_name).toBe("Dave_F30");
    // The clashing name is made unique instead of failing the sign-up.
    expect(rows.find((r) => r.id === ID2)?.display_name).not.toBe("dave_f30");
    expect(rows.every((r) => r.is_admin === false)).toBe(true);
  });

  it("keeps private details out of reach of the public key", async () => {
    const own = await db.query<{ full_name: string; phone: string }>("select full_name, phone from public.forum_profiles where id = $1", [ID1]);
    expect(own.rows[0]).toEqual({ full_name: "Dave Mitchell", phone: "07700 900123" });
    for (const role of ["anon", "authenticated"]) {
      await expect(asRole(role, () => db.query("select full_name from public.forum_profiles"))).rejects.toThrow();
      await expect(asRole(role, () => db.query("select phone from public.forum_profiles"))).rejects.toThrow();
      await expect(asRole(role, () => db.query("select * from public.forum_profiles"))).rejects.toThrow();
      const ok = await asRole(role, () => db.query<{ display_name: string }>("select display_name from public.forum_profiles where id = $1", [ID1]));
      expect(ok.rows[0].display_name).toBe("Dave_F30");
    }
  });

  it("enforces length limits and status values", async () => {
    await expect(db.query("insert into public.forum_threads (model_id, author_id, title, body) values ('m', $1, 'short', 'x'.repeat(30))", [ID1])).rejects.toThrow();
    await expect(db.query("insert into public.forum_comments (target, author_id, body) values ('t', $1, 'x')", [ID1])).rejects.toThrow();
    await expect(db.query("insert into public.forum_threads (model_id, author_id, title, body, status) values ('m', $1, 'A fine title here', repeat('x', 30), 'weird')", [ID1])).rejects.toThrow();
  });

  it("deletes comments and marks with a thread, and everything with the account", async () => {
    const t = await db.query<{ id: string }>("insert into public.forum_threads (model_id, author_id, title, body) values ('m', $1, 'A fine title here', repeat('x', 30)) returning id", [ID1]);
    const id = t.rows[0].id;
    await db.query("insert into public.forum_comments (target, author_id, body) values ($1, $2, 'same here')", [id, ID2]);
    await db.query("insert into public.forum_comments (target, author_id, body) values ('known:m:k', $1, 'kept')", [ID2]);
    await db.query("insert into public.forum_same (target, user_id) values ($1, $2)", [id, ID2]);
    await db.query("delete from public.forum_threads where id = $1", [id]);
    expect((await db.query("select 1 from public.forum_comments where target = $1", [id])).rows).toHaveLength(0);
    expect((await db.query("select 1 from public.forum_same where target = $1", [id])).rows).toHaveLength(0);
    expect((await db.query("select 1 from public.forum_comments where target = 'known:m:k'")).rows).toHaveLength(1);
    await db.query("delete from auth.users where id = $1", [ID2]);
    expect((await db.query("select 1 from public.forum_comments where target = 'known:m:k'")).rows).toHaveLength(0);
  });

  it("lets the public read only what is visible, and never write", async () => {
    await db.query("insert into public.forum_threads (model_id, author_id, title, body) values ('m', $1, 'Visible thread title', repeat('x', 30))", [ID1]);
    await db.query("insert into public.forum_threads (model_id, author_id, title, body, status) values ('m', $1, 'Hidden thread title', repeat('y', 30), 'hidden')", [ID1]);
    await db.query("insert into public.forum_reports (kind, ref, path, reason) values ('thread', 'x', '/forum/m/x', 'spam')");
    await db.query("insert into public.forum_same (target, user_id) values ('known:m:k', $1)", [ID1]);

    for (const role of ["anon", "authenticated"]) {
      const titles = await asRole(role, () => db.query<{ title: string }>("select title from public.forum_threads"));
      expect(titles.rows.map((r) => r.title)).toEqual(["Visible thread title"]);
      await expect(asRole(role, () => db.query("select * from public.forum_reports"))).rejects.toThrow();
      await expect(asRole(role, () => db.query("select * from public.forum_same"))).rejects.toThrow();
      await expect(asRole(role, () => db.query("insert into public.forum_comments (target, author_id, body) values ('t', $1, 'hello there')", [ID1]))).rejects.toThrow();
      await expect(asRole(role, () => db.query("update public.forum_profiles set is_admin = true"))).rejects.toThrow();
      await expect(asRole(role, () => db.query("delete from public.forum_threads"))).rejects.toThrow();
    }
  });

  it("counts visible threads per model for the index", async () => {
    const { rows } = await db.query<{ model_id: string; total: number }>("select * from public.forum_thread_counts()");
    expect(rows).toEqual([{ model_id: "m", total: 1 }]);
  });
});
