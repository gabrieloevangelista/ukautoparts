import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { EngineCard } from "@/components/engine-card";
import { MakeLogo } from "@/components/make-logo";
import { ProductList } from "@/components/product-list";
import { MAKES } from "@/data/vehicles";
import { enginesOf, getMake, modelsOf, productsForMake, years } from "@/lib/catalogue";

type Props = { params: Promise<{ make: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => MAKES.map((m) => ({ make: m.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getMake((await params).make);
  return m ? { title: `${m.name} parts`, description: `Parts for ${m.name}. ${m.summary}` } : {};
}

export default async function MakePage({ params }: Props) {
  const make = getMake((await params).make);
  if (!make) notFound();
  const families = Map.groupBy(modelsOf(make.id), (m) => m.name);
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: make.name }]} />
      <header className="page-h with-logo"><MakeLogo make={make.id} /><div><h1>{make.name} parts</h1><p>{make.summary}</p></div></header>
      <section className="panel">
        <h2>Choose your model</h2>
        <div className="families">
          {[...families].map(([name, models]) => (
            <div key={name}>
              <h3>{name}</h3>
              <ul>{models.map((m) => <li key={m.id}><Link href={`/cars/${m.id}`}><strong>{m.chassis}</strong>{years(m)}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section className="block">
        <h2>Engines and what tends to fail</h2>
        <div className="engines">{enginesOf(make.id).map((e) => <EngineCard key={e.id} engine={e} />)}</div>
      </section>
      <section className="panel block">
        <h2>All {make.name} parts</h2>
        <ProductList products={productsForMake(make.id)} showMakes={false} />
      </section>
    </div>
  );
}
