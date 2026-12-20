import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForumBar, ForumOff } from "@/components/forum/forum-bar";
import { AuthForm } from "@/components/forum/auth-form";
import { safeNext } from "@/lib/forum/content";
import { gate } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };
type Props = { searchParams: Promise<{ next?: string }> };

export default async function Signup({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  if (ctx.user) redirect(next);
  return (
    <>
      <ForumBar />
      <div className="wrap page"><AuthForm mode="signup" next={next} /></div>
    </>
  );
}
