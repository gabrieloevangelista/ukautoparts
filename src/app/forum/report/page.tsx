import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { ForumOff } from "@/components/forum/forum-bar";
import { ReportForm } from "@/components/forum/post-forms";
import { gate } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Report a post" };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Report({ searchParams }: Props) {
  const q = await searchParams;
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  const kind = one(q.kind), ref = one(q.ref), path = one(q.path);
  const ok = ["thread", "comment", "known"].includes(kind) && ref && path.startsWith("/forum/");
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Forum", href: "/forum" }, { name: "Report a post" }]} />
      <header className="page-h"><h1>Report a post</h1><p>Tell us what is wrong and we will look at it. Illegal content is removed as quickly as we can.</p></header>
      <div className="panel fm-narrow">
        {ok ? (
          <>
            <p className="small"><Link href={path}>Back to the post</Link></p>
            <ReportForm kind={kind} refId={ref} path={path} signedIn={!!ctx.user} />
          </>
        ) : (
          <p>Open the post you want to report and use the <b>Report</b> link beside it. See the <Link href="/community-rules#report">community rules</Link> for other ways to reach us.</p>
        )}
      </div>
    </div>
  );
}
