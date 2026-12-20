import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForumBar, ForumOff } from "@/components/forum/forum-bar";
import { AuthForm } from "@/components/forum/auth-form";
import { safeNext } from "@/lib/forum/content";
import { gate } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };
type Props = { searchParams: Promise<{ next?: string; confirmed?: string; error?: string }> };

export default async function Login({ searchParams }: Props) {
  const q = await searchParams;
  const next = safeNext(q.next);
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  if (ctx.user) redirect(next);
  return (
    <>
      <ForumBar />
      <div className="wrap page"><AuthForm mode="login" next={next} notice={<>
        {q.confirmed && <p className="fm-ok" role="status">Your email is confirmed. You can log in now.</p>}
        {q.error && <p className="field-error" role="alert">That confirmation link has expired or was already used. Try logging in, or sign up again.</p>}
      </>} /></div>
    </>
  );
}
