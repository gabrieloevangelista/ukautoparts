import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Crumbs } from "@/components/crumbs";
import { SHOP } from "@/data/shop";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {
  const details = [
    SHOP.phone && { label: "Phone", value: SHOP.phone },
    SHOP.email && { label: "Email", value: SHOP.email },
    SHOP.address && { label: "Address", value: SHOP.address },
  ].filter((d): d is { label: string; value: string } => Boolean(d));

  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Contact us" }]} />
      <header className="page-h">
        <h1>Contact us</h1>
        <p className="muted">Tell us what you need and we reply on WhatsApp.</p>
      </header>

      <div className="contact-grid">
        <section className="panel" aria-labelledby="contact-form-h">
          <h2 id="contact-form-h">Send us a message</h2>
          <ContactForm />
        </section>

        <div className="contact-side">
          {details.length > 0 && (
            <section className="panel" aria-labelledby="contact-details-h">
              <h2 id="contact-details-h">Our details</h2>
              <dl className="contact-list">
                {details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}
              </dl>
            </section>
          )}
          <section className="panel" aria-labelledby="contact-help-h">
            <h2 id="contact-help-h">Quicker answers</h2>
            <ul className="contact-links">
              <li><Link href="/forum">Community forum</Link><span>Known problems and what other owners did</span></li>
              <li><Link href="/returns">Returns and refunds</Link><span>Your rights and how to send a part back</span></li>
              <li><Link href="/terms">Terms and conditions</Link><span>Delivery, payment and warranty</span></li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
