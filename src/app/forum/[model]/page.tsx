import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { ForumOff } from "@/components/forum/forum-bar";
import { TextPlate } from "@/components/forum/text-plate";
import { ShopTag, ThreadRow } from "@/components/forum/thread-row";
import { years } from "@/lib/catalogue";
import { forumMake, forumModel, knownIssuesFor, knownTarget, modelTitle } from "@/lib/forum/known";
import { gate, when } from "@/lib/forum/session";

type Props = { params: Promise<{ model: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = forumModel((await params).model);
  return m ? { title: `${modelTitle(m)} forum`, description: `Known problems and owners' experiences for the ${modelTitle(m)}.` } : {};
}

export default async function ModelForum({ params }: Props) {
  const model = forumModel((await params).model);
  if (!model) notFound();
  const make = forumMake(model.make)!;
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  const known = knownIssuesFor(model.id);
  const threads = await ctx.store.listThreads(model.id, !!ctx.user?.isAdmin);
  const stats = await ctx.store.stats([...known.map((k) => knownTarget(model.id, k.key)), ...threads.map((t) => t.id)], ctx.user?.id ?? null);
  const here = `/forum/${model.id}`;
  const start = ctx.user ? `${here}/new` : `/login?next=${encodeURIComponent(`${here}/new`)}`;

  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Forum", href: "/forum" }, { name: make.name, href: `/forum?make=${make.id}` }, { name: `${model.name} ${model.chassis}` }]} />
      <header className="fm-head">
        <div className="fm-head-car">
          <TextPlate text={model.chassis} />
          <div><h1>{make.name} {model.name}</h1><p>{years(model)}</p></div>
        </div>
        <div className="fm-actions">
          <Link href={`/cars/${model.id}`} className="btn outline">See parts for this car</Link>
          <Link href={start} className="btn plate-btn">Start a thread</Link>
        </div>
      </header>

      <section className="panel" aria-labelledby="fm-known">
        <div className="fm-sec-h"><h2 id="fm-known">Known problems</h2><p className="muted">Pinned by the shop. Open one to say you have it too.</p></div>
        {known.length === 0 ? (
          <p className="fm-empty">We have not recorded any for this car yet.</p>
        ) : (
          <ul className="fm-list">
            {known.map((k) => (
              <ThreadRow key={k.key} href={`${here}/${k.key}`} title={k.title} stats={stats[knownTarget(model.id, k.key)]}
                meta={k.engine ? `${k.engine.code} engine` : "Any engine"} />
            ))}
          </ul>
        )}
      </section>

      <section className="panel block" aria-labelledby="fm-threads">
        <div className="fm-sec-h"><h2 id="fm-threads">From owners</h2></div>
        {threads.length === 0 ? (
          <p className="fm-empty">Nobody has posted about this car yet. Start a thread with the year, engine and mileage.</p>
        ) : (
          <ul className="fm-list">
            {threads.map((t) => (
              <ThreadRow key={t.id} href={`${here}/${t.id}`} title={t.title} stats={stats[t.id]} hidden={t.status === "hidden"}
                meta={<><span>{t.author.name}</span>{t.author.isAdmin && <ShopTag />}<span>{when(t.createdAt)}</span></>} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
