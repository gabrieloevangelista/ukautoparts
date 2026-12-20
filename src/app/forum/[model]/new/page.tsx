import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { ForumOff } from "@/components/forum/forum-bar";
import { ThreadForm } from "@/components/forum/post-forms";
import { forumModel, modelTitle } from "@/lib/forum/known";
import { gate } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Start a thread" };
type Props = { params: Promise<{ model: string }> };

export default async function NewThread({ params }: Props) {
  const model = forumModel((await params).model);
  if (!model) notFound();
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  if (!ctx.user) redirect(`/login?next=${encodeURIComponent(`/forum/${model.id}/new`)}`);
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Forum", href: "/forum" }, { name: `${model.name} ${model.chassis}`, href: `/forum/${model.id}` }, { name: "Start a thread" }]} />
      <header className="page-h"><h1>Start a thread</h1><p>{modelTitle(model)}. Tell other owners what you are seeing.</p></header>
      <div className="panel fm-narrow">
        <ThreadForm modelId={model.id} />
        <p className="muted small">By posting you agree to the <Link href="/community-rules">community rules</Link>.</p>
      </div>
    </div>
  );
}
