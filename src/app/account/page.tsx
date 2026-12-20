import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ForumBar, ForumOff } from "@/components/forum/forum-bar";
import { deleteAccountAction } from "@/lib/forum/actions";
import { gate } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

// Reads the signed-in person and the environment on every request, so it must never be prerendered.
export const dynamic = "force-dynamic";

export default async function Account() {
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  if (!ctx.user) redirect("/login?next=/account");
  const { user } = ctx;
  return (
    <>
      <ForumBar />
      <div className="wrap page">
        <header className="page-h"><h1>Your account</h1></header>
        <div className="panel fm-narrow">
          <dl className="legal-who">
            <div><dt>Username</dt><dd>{user.displayName}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            {user.isAdmin && <div><dt>Role</dt><dd>Administrator</dd></div>}
          </dl>
          <h2 className="fm-h2">Delete your account</h2>
          <p>This removes your account, your threads and your comments for good. It cannot be undone. See the <Link href="/privacy">privacy notice</Link>.</p>
          <details className="fm-del">
            <summary>I want to delete my account</summary>
            <form action={deleteAccountAction}><button type="submit" className="fm-danger">Yes, delete everything</button></form>
          </details>
        </div>
      </div>
    </>
  );
}
