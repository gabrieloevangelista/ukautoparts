import { CarFront, ClipboardList, Stethoscope } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CarBar } from "@/components/car-picker";
import { Hero } from "@/components/hero";
import { MakeTiles } from "@/components/make-tiles";
import { Shelf } from "@/components/shelf";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { productsIn } from "@/lib/catalogue";

const SYMPTOMS = [
  "Rattle on a cold start", "Coolant level drops", "Burning oil smell", "Vibration through the cabin at idle", "Misfire under load",
  "One corner sits low overnight", "Judder when pulling away", "Knock over small bumps", "Wet carpet", "Start-stop not working",
];
/** One part per image first, so the shelf opens with variety. */
const FEATURED = PRODUCTS.filter((p) => p.featured);
const WEAK_POINTS = [...new Set([...FEATURED.filter((p, i) => FEATURED.findIndex((q) => q.image === p.image) === i), ...FEATURED])];
/** One kit per picture first, so the shelf opens with variety. */
const KIT_LIST = productsIn("service-kits");
const KITS = [...new Set([...KIT_LIST.filter((p, i) => KIT_LIST.findIndex((q) => q.image === p.image) === i), ...KIT_LIST])];
const SHELVES = ["cooling", "suspension-and-steering", "engine", "gearbox-and-drivetrain"] as const;

export default function Home() {
  return (
    <>
      <Hero />
      <CarBar />
      <section className="wrap block">
        <div className="sec-h"><h2>Shop by make</h2></div>
        <MakeTiles />
      </section>
      <section className="wrap block" aria-label="Categories">
        <div className="panel shortcuts">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/category/${c.id}`}>
              <span><Image src={`/pecas/${c.image}.webp`} alt="" width={160} height={160} sizes="96px" /></span>
              {c.name}
            </Link>
          ))}
        </div>
      </section>
      <Shelf title="Kits" href="/category/service-kits" products={KITS} />
      <Shelf title="Known weak points" href="/categories" products={WEAK_POINTS} />
      <section className="wrap block">
        <div className="symptoms">
          <div>
            <h2>Start from the symptom</h2>
            <p>Pick what the car is doing and see the parts most often behind it.</p>
          </div>
          <ul>{SYMPTOMS.map((s) => <li key={s}><Link href={`/search?q=${encodeURIComponent(s)}`}>{s}</Link></li>)}</ul>
        </div>
      </section>
      {SHELVES.map((id) => {
        const c = CATEGORIES.find((x) => x.id === id)!;
        return <Shelf key={id} title={c.name} href={`/category/${id}`} products={productsIn(id)} />;
      })}
      <section className="wrap block">
        <div className="panel perks">
          <div><CarFront /><p><strong>Listed by chassis code</strong>F30 and G20 are both a 3 Series. Their parts are not the same.</p></div>
          <div><Stethoscope /><p><strong>Built around known faults</strong>Each engine page shows what tends to fail and the part that fixes it.</p></div>
          <div><ClipboardList /><p><strong>One order for everything</strong>Fill the basket, add your registration or VIN and send a single list.</p></div>
        </div>
      </section>
    </>
  );
}
