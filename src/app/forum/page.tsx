import type { Metadata } from "next";
import Link from "next/link";
import { ForumOff } from "@/components/forum/forum-bar";
import { YourCar } from "@/components/forum/your-car";
import { MakeLogo } from "@/components/make-logo";
import { years } from "@/lib/catalogue";
import { forumModel, knownIssuesFor, modelsByMake, modelTitle } from "@/lib/forum/known";
import { gate, when } from "@/lib/forum/session";

export const metadata: Metadata = { title: "Community forum", description: "Known problems for every car we list, and a place to share what you have found on yours." };

// Reads the signed-in person and the environment on every request, so it must never be prerendered.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ make?: string | string[] }> };
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export default async function ForumIndex({ searchParams }: Props) {
  const ctx = await gate();
  if (!ctx) return <ForumOff />;
  const all = modelsByMake();
  const wanted = (await searchParams).make;
  const { make, models } = all.find((m) => m.make.id === wanted) ?? all[0];
  const [counts, latest] = await Promise.all([ctx.store.threadCounts(), ctx.store.latestThreads(6)]);
  return (
    <div className="wrap page">
      <header className="fm-top">
        <div>
          <h1>What goes wrong, and what fixes it</h1>
          <p>Choose your car to see its known problems and what other owners have found.</p>
        </div>
        <YourCar />
      </header>
      <nav className="fm-makes" aria-label="Makes">
        {all.map((m) => (
          <Link key={m.make.id} href={`/forum?make=${m.make.id}`} scroll={false} aria-current={m.make.id === make.id ? "true" : undefined}>
            <MakeLogo make={m.make.id} />{m.make.name}
          </Link>
        ))}
      </nav>
      <div className="fm-cols">
        <section className="panel" aria-labelledby="fm-models">
          <h2 id="fm-models">{make.name} models</h2>
          <div className="fm-families">
            {[...Map.groupBy(models, (m) => m.name)].map(([name, group]) => (
              <div key={name}>
                <h3>{name}</h3>
                <ul>
                  {group.map((m) => {
                    const threads = counts[m.id] ?? 0;
                    return (
                      <li key={m.id}>
                        <Link href={`/forum/${m.id}`}>
                          <strong>{m.chassis}</strong>
                          <span>{years(m)}<small>{threads ? plural(threads, "thread") : plural(knownIssuesFor(m.id).length, "problem")}</small></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <aside className="panel" aria-labelledby="fm-latest">
          <h2 id="fm-latest">Latest from owners</h2>
          {latest.length ? (
            <ul className="fm-latest">
              {latest.map((t) => {
                const m = forumModel(t.modelId);
                return <li key={t.id}><Link href={`/forum/${t.modelId}/${t.id}`}><strong>{t.title}</strong><span className="fm-meta">{m && <span>{modelTitle(m)}</span>}<span>{when(t.createdAt)}</span></span></Link></li>;
              })}
            </ul>
          ) : <p className="fm-empty">No threads yet. Choose your car and start the first one.</p>}
          <p className="fm-fine">Posts are people&rsquo;s own experience, not professional advice. For brakes, steering or anything safety related, ask a qualified mechanic.</p>
        </aside>
      </div>
    </div>
  );
}
