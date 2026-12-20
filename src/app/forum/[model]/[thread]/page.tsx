import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { ForumOff } from "@/components/forum/forum-bar";
import { ModButtons } from "@/components/forum/mod-buttons";
import { CommentForm } from "@/components/forum/post-forms";
import { Avatar, ShopTag } from "@/components/forum/thread-row";
import { toggleSameAction } from "@/lib/forum/actions";
import { findKnownIssue, forumModel, isKnownKey, knownTarget, modelTitle } from "@/lib/forum/known";
import { gate, when } from "@/lib/forum/session";

type Props = { params: Promise<{ model: string; thread: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { model, thread } = await params;
  if (isKnownKey(thread)) {
    const k = findKnownIssue(model, thread);
    return { title: k ? `${k.title}, known problem` : "Forum thread" };
  }
  return { title: "Forum thread" };
}

export default async function ThreadPage({ params }: Props) {
  const { model: modelId, thread: param } = await params;
  const model = forumModel(modelId);
  if (!model) notFound();
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  const { store, user } = ctx;
  const admin = !!user?.isAdmin;
  const here = `/forum/${model.id}/${param}`;

  let title: string;
  let target: string;
  let body: React.ReactNode;
  let authorLine: React.ReactNode;
  let hidden = false;
  let report: { kind: string; ref: string };
  let threadId: string | null = null;

  if (isKnownKey(param)) {
    const k = findKnownIssue(model.id, param);
    if (!k) notFound();
    title = k.title;
    target = knownTarget(model.id, k.key);
    report = { kind: "known", ref: target };
    authorLine = <>Pinned by the shop</>;
    body = (
      <>
        <p>{k.engine
          ? <>Reported on <b>{k.engine.code}</b> engines ({k.engine.spec}), fitted to {k.engine.fittedTo}. The {modelTitle(model)} can have this engine.</>
          : <>Reported on the {modelTitle(model)}, built {model.from} to {model.to ?? "today"}.</>}
        </p>
        <p className="muted">This is general information, not a diagnosis. Whether it affects your car depends on its age, mileage and history. Have it checked by a qualified mechanic.</p>
      </>
    );
  } else {
    const t = await store.getThread(param);
    if (!t || t.modelId !== model.id || (t.status === "hidden" && !admin)) notFound();
    title = t.title;
    target = t.id;
    threadId = t.id;
    hidden = t.status === "hidden";
    report = { kind: "thread", ref: t.id };
    authorLine = <><b>{t.author.name}</b>{t.author.isAdmin && <ShopTag />}<span>{when(t.createdAt)}</span></>;
    body = <p className="fm-body">{t.body}</p>;
  }

  const [comments, stats] = await Promise.all([store.listComments(target, admin), store.stats([target], user?.id ?? null)]);
  const s = stats[target];
  const visibleCount = comments.filter((c) => c.status === "visible").length;
  const reportHref = (kind: string, ref: string) => `/forum/report?kind=${kind}&ref=${encodeURIComponent(ref)}&path=${encodeURIComponent(here)}`;

  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Forum", href: "/forum" }, { name: `${model.name} ${model.chassis}`, href: `/forum/${model.id}` }, { name: title }]} />
      <article className="panel fm-post">
        {hidden && <p className="fm-hidden-note" role="note">Hidden. Only you can see this, as the administrator.</p>}
        <h1 className="fm-h1">{title}</h1>
        <p className="fm-meta">{authorLine}</p>
        <div className="fm-text">{body}</div>
        <div className="fm-row">
          <form action={toggleSameAction.bind(null, model.id, param)}>
            <button type="submit" className="fm-same" aria-pressed={s.mine}>
              <span>{s.mine ? "You have this too" : "I have this too"}</span><b>{s.same}</b>
            </button>
          </form>
          {user && <Link href={reportHref(report.kind, report.ref)} className="fm-linkbtn">Report</Link>}
          {admin && threadId && <ModButtons kind="thread" id={threadId} path={here} hidden={hidden} />}
        </div>
      </article>

      <section className="panel block" id="comments" aria-labelledby="fm-comments">
        <h2 id="fm-comments">{visibleCount} {visibleCount === 1 ? "comment" : "comments"}</h2>
        {comments.length === 0 ? <p className="muted">No comments yet. Do you have the same problem?</p> : (
          <ol className="fm-comments">
            {comments.map((c) => (
              <li key={c.id} id={`c-${c.id}`}>
                <Avatar name={c.author.name} shop={c.author.isAdmin} />
                <div>
                <p className="fm-meta">
                  <b>{c.author.name}</b>{c.author.isAdmin && <ShopTag>Shop reply</ShopTag>}<span>{when(c.createdAt)}</span>
                  {c.status === "hidden" && <i className="fm-tag red">Hidden</i>}
                </p>
                {c.status === "hidden" && !admin
                  ? <p className="muted"><em>This comment was removed by a moderator.</em></p>
                  : <p className="fm-body">{c.body}</p>}
                <div className="fm-row">
                  {user && c.status === "visible" && <Link href={reportHref("comment", c.id)} className="fm-linkbtn">Report</Link>}
                  {admin && <ModButtons kind="comment" id={c.id} path={here} hidden={c.status === "hidden"} />}
                </div>
                </div>
              </li>
            ))}
          </ol>
        )}
        <div className="fm-reply">
          {user
            ? <CommentForm modelId={model.id} param={param} admin={admin} />
            : <p><Link href={`/login?next=${encodeURIComponent(here)}`} className="btn plate-btn">Log in to comment</Link> <span className="muted">or <Link href={`/signup?next=${encodeURIComponent(here)}`}>create an account</Link>.</span></p>}
        </div>
      </section>
    </div>
  );
}
