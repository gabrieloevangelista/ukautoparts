import Link from "next/link";
import type { Engine } from "@/data/types";
import { productsForEngine, years } from "@/lib/catalogue";

export function EngineCard({ engine }: { engine: Engine }) {
  const parts = productsForEngine(engine.id);
  return (
    <article className="engine" id={engine.id}>
      <header><h3>{engine.code}</h3><p>{engine.spec}, {years(engine)}</p></header>
      <p className="muted">Fitted to {engine.fittedTo}</p>
      <ul className="issues">{engine.issues.map((i) => <li key={i}>{i}</li>)}</ul>
      {parts.length > 0 && (
        <ul className="engine-parts">{parts.map((p) => <li key={p.slug}><Link href={`/parts/${p.slug}`}>{p.name}</Link></li>)}</ul>
      )}
    </article>
  );
}
