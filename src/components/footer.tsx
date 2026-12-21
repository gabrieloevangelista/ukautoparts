import Link from "next/link";
import { CATEGORIES } from "@/data/products";
import { SHOP, SHOP_LABEL } from "@/data/shop";
import { MAKES } from "@/data/vehicles";
import { LEGAL_LINKS } from "./legal-page";

export function Footer() {
  const contact = [SHOP.phone, SHOP.email, SHOP.address].filter(Boolean);
  const legal = [SHOP.companyNumber && `Company number ${SHOP.companyNumber}`, SHOP.vatNumber && `VAT number ${SHOP.vatNumber}`].filter(Boolean);
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="foot-about">
          <p className="brand">{SHOP_LABEL}</p>
          <p>Parts for premium cars, listed by chassis and engine code.</p>
          {contact.map((c) => <p key={c}>{c}</p>)}
        </div>
        <div>
          <h2>Makes</h2>
          <ul>{MAKES.map((m) => <li key={m.id}><Link href={`/brands/${m.id}`}>{m.name}</Link></li>)}</ul>
        </div>
        <div>
          <h2>Categories</h2>
          <ul>
            {CATEGORIES.map((c) => <li key={c.id}><Link href={`/category/${c.id}`}>{c.name}</Link></li>)}
            <li><Link href="/forum">Community forum</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
          </ul>
        </div>
      </div>
      <nav className="wrap foot-legal" aria-label="Legal">
        {LEGAL_LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
      </nav>
      <p className="wrap foot-note">
        We are an independent parts retailer. Car makes, model names and logos belong to their owners and are used only to show what each part fits.
        Product images are illustrative. {[SHOP.legalName && `${SHOP.legalName}.`, legal.join(". ")].filter(Boolean).join(" ")}
      </p>
    </footer>
  );
}
