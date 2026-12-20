import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { ForumOff } from "@/components/forum/forum-bar";
import { REPORT_REASONS } from "@/lib/forum/content";
import { resolveReportAction } from "@/lib/forum/actions";
import { gate, when } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Moderation", robots: { index: false, follow: false } };

// Reads the signed-in person and the environment on every request, so it must never be prerendered.
export const dynamic = "force-dynamic";

export default async function Moderation() {
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  if (!ctx.user?.isAdmin) redirect("/forum");
  const reports = await ctx.store.listReports("open");
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Forum", href: "/forum" }, { name: "Moderation" }]} />
      <header className="page-h"><h1>Moderation</h1><p>Open reports. Open the post to hide or delete it, then mark the report as dealt with.</p></header>
      <section className="panel">
        <h2>{reports.length} open {reports.length === 1 ? "report" : "reports"}</h2>
        {reports.length === 0 ? <p className="muted">Nothing to deal with.</p> : (
          <ul className="fm-reports">
            {reports.map((r) => (
              <li key={r.id}>
                <p className="fm-meta"><b>{REPORT_REASONS.find((x) => x.id === r.reason)?.label ?? r.reason}</b><span>{r.kind}</span><span>{when(r.createdAt)}</span><span>from {r.reporterName ?? r.contact ?? "someone not signed in"}</span></p>
                {r.details && <p className="fm-body">{r.details}</p>}
                {r.excerpt && <blockquote className="fm-quote">{r.excerpt}</blockquote>}
                <div className="fm-row">
                  <Link href={r.path} className="btn outline">Open the post</Link>
                  <form action={resolveReportAction}><input type="hidden" name="id" value={r.id} /><button className="btn dark" type="submit">Mark as dealt with</button></form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
