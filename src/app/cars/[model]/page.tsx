import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { EngineCard } from "@/components/engine-card";
import { MakeLogo } from "@/components/make-logo";
import { ProductList } from "@/components/product-list";
import { UseCarButton } from "@/components/use-car-button";
import { MODELS } from "@/data/vehicles";
import { getEngine, getMake, getModel, productsForVehicle, years } from "@/lib/catalogue";

type Props = { params: Promise<{ model: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => MODELS.map((m) => ({ model: m.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getModel((await params).model);
  if (!m) return {};
  const name = `${getMake(m.make)!.name} ${m.name} ${m.chassis}`;
  return { title: `${name} parts`, description: `Parts and known faults for the ${name}, ${years(m)}.` };
}

export default async function ModelPage({ params }: Props) {
  const model = getModel((await params).model);
  if (!model) notFound();
  const make = getMake(model.make)!;
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: make.name, href: `/brands/${make.id}` }, { name: `${model.name} ${model.chassis}` }]} />
      <header className="page-h with-action">
        <div className="with-logo"><MakeLogo make={make.id} /><div><h1>{make.name} {model.name} {model.chassis}</h1><p>Built {years(model)}</p></div></div>
        <UseCarButton model={model} />
      </header>
      <p className="notice"><Link href={`/forum/${model.id}`}><b>Community forum:</b> known problems and owners&rsquo; experiences for this car</Link></p>
      {model.issues.length > 0 && (
        <section className="panel"><h2>Worth checking on this model</h2><ul className="issues">{model.issues.map((i) => <li key={i}>{i}</li>)}</ul></section>
      )}
      <section className="panel block">
        <h2>Parts for this car</h2>
        <ProductList products={productsForVehicle({ make: model.make, model: model.id })} />
      </section>
      {model.engines.length > 0 && (
        <section className="block"><h2>Engines in this model</h2><div className="engines">{model.engines.map((e) => <EngineCard key={e} engine={getEngine(e)!} />)}</div></section>
      )}
    </div>
  );
}
