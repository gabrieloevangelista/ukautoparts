import Link from "next/link";
import type { ReactNode } from "react";
import { SHOP } from "@/data/shop";

export const UPDATED = "20 December 2026";
export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms and conditions" },
  { href: "/privacy", label: "Privacy notice" },
  { href: "/cookies", label: "Cookie policy" },
  { href: "/returns", label: "Returns and refunds" },
  { href: "/community-rules", label: "Community rules" },
];

const TBC = "To be confirmed";

/** Who the customer is dealing with. Anything the shop has not filled in says so, never a guess. */
export function ShopDetails() {
  const rows: [string, string][] = [
    ["Trading name", SHOP.name || TBC],
    ["Registered name", SHOP.legalName || SHOP.name || TBC],
    ["Company number", SHOP.companyNumber || TBC],
    ["Registered address", SHOP.address || TBC],
    ["Email", SHOP.email || TBC],
    ["Phone", SHOP.phone || TBC],
    ["VAT number", SHOP.vatNumber || "Not VAT registered, or to be confirmed"],
  ];
  return <dl className="legal-who">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const missing = !SHOP.name || !SHOP.email || !SHOP.address;
  return (
    <div className="wrap page">
      <header className="page-h">
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      {missing && (
        <p className="legal-draft" role="note">
          <b>Draft.</b> The shop name, address and email are not filled in yet, so some lines say &ldquo;To be confirmed&rdquo;. Have this page checked by a solicitor and complete the details before the site goes live.
        </p>
      )}
      <article className="panel legal">
        {children}
        <p className="muted small">Last updated {UPDATED}.</p>
      </article>
      <nav className="legal-nav" aria-label="Legal pages">
        {LEGAL_LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
      </nav>
    </div>
  );
}
