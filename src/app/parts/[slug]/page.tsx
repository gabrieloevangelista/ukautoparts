import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { Faq } from "@/components/faq";
import { FitBox } from "@/components/fit-box";
import { AddButton, Price } from "@/components/product-card";
import { Reviews, Stars } from "@/components/reviews";
import { Shelf } from "@/components/shelf";
import { GUIDE_PRICES, PRICES_CHECKED } from "@/data/prices";
import { PRODUCTS } from "@/data/products";
import { getCategory, getEngine, getMake, getProduct, modelsFor, productsIn, years } from "@/lib/catalogue";
import { faqFor } from "@/lib/faq";
import { ratingSummary, reviewsFor } from "@/lib/reviews";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.summary } : {};
}

export default async function PartPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const category = getCategory(product.category)!;
  const universal = !product.models.length && !product.engines.length;
  const cars = universal ? [] : modelsFor(product);
  const together = product.replaceWith.map((s) => getProduct(s)!);
  const rating = ratingSummary(reviewsFor(product.slug));
  const related = productsIn(product.category).filter((p) => p.slug !== product.slug && p.makes.some((m) => product.makes.includes(m)));

  return (
    <div className="page">
      <div className="wrap">
        <Crumbs items={[{ name: category.name, href: `/category/${category.id}` }, { name: product.name }]} />
        <div className="pdp">
          <div className="pdp-img"><Image src={`/pecas/${product.image}.webp`} alt={`Illustration of ${product.name}`} width={900} height={900} sizes="(max-width: 860px) 90vw, 560px" priority /></div>
          <div className="pdp-info">
            <h1>{product.name}</h1>
            <p className="lead">{product.summary}</p>
            {rating && <a className="rating-link" href="#reviews"><Stars value={rating.average} />{rating.average.toFixed(1)} ({rating.count})</a>}
            <div>
              <Price product={product} />
              {product.price === null && product.guide !== null && <p className="muted small">{GUIDE_PRICES[product.slug]?.note} Based on UK listings, {PRICES_CHECKED}. We confirm yours before you pay.</p>}
            </div>
            <FitBox product={product} />
            <div className="buy"><AddButton slug={product.slug} className="btn plate-btn big" /><Link href="/basket" className="btn outline big">Go to basket</Link></div>
            {product.includes.length > 0 && (
              <>
                <h2>What is in the kit</h2>
                <ul className="issues">{product.includes.map((i) => <li key={i}>{i}</li>)}</ul>
                <p className="muted small">We confirm the exact parts and brands for your car, and any oil approval it needs, before you pay.</p>
              </>
            )}
            <h2>Signs you may need it</h2>
            <ul className="issues">{product.symptoms.map((s) => <li key={s}>{s}</li>)}</ul>
            <p className="muted small">Several faults share the same symptoms. Have the car diagnosed before you order.</p>
          </div>
        </div>
        <section className="panel block">
          <h2>Cars it is listed for</h2>
          {universal ? (
            <p>Matched to your car for {product.makes.map((m) => getMake(m)!.name).join(", ")}. Send your registration or VIN with the order.</p>
          ) : (
            <div className="table-w">
              <table>
                <thead><tr><th scope="col">Model</th><th scope="col">Chassis</th><th scope="col">Years</th><th scope="col">Engine</th></tr></thead>
                <tbody>
                  {cars.map((m) => (
                    <tr key={m.id}>
                      <td><Link href={`/cars/${m.id}`}>{getMake(m.make)!.name} {m.name}</Link></td>
                      <td>{m.chassis}</td>
                      <td>{years(m)}</td>
                      <td>{product.engines.length ? m.engines.filter((e) => product.engines.includes(e)).map((e) => getEngine(e)!.code).join(", ") : "All listed engines"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <Faq items={faqFor(product)} />
        <Reviews product={product} />
      </div>
      <Shelf title="Change at the same time" products={together} />
      <Shelf title={`More ${category.name.toLowerCase()} parts`} href={`/category/${category.id}`} products={related} />
    </div>
  );
}
