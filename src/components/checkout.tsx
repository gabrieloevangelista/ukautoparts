"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useRef, useState } from "react";
import { SHOP } from "@/data/shop";
import { type EnquiryDetails, basketLines, enquiryText } from "@/lib/basket";
import { fits } from "@/lib/catalogue";
import { emailSuggestions, formatPhone } from "@/lib/contact";
import { getDraft, setDraft, useDraft } from "@/lib/order-draft";
import { formatRegistration, isRegistration } from "@/lib/registration";
import { basketStore, vehicleStore } from "@/lib/store";
import { OrderTotals } from "./order-totals";
import { Plate } from "./plate";
import { PostcodeField } from "./postcode-field";

/** Our own wording, because browsers write theirs in the language of the device. */
const ERRORS: Record<string, string> = {
  name: "Enter your name.",
  email: "Enter a full email address, such as name@example.com.",
  phone: "Enter a UK phone number, or an international one starting with +.",
  postcode: "Enter a full UK postcode, such as SW1A 1AA.",
  house: "Enter the house number or name.",
  address: "Enter the road.",
  town: "Enter the town or city.",
  payment: "Choose how you would like to pay.",
};

export function Checkout() {
  const basket = basketStore.use();
  const vehicle = vehicleStore.use();
  const draft = useDraft();
  const form = useRef<HTMLFormElement>(null);
  /** What we filled in, so we never overwrite an answer the customer typed. */
  const filled = useRef({ town: "", address: "" });
  const [roads, setRoads] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const lines = basketLines(basket);

  if (!lines.length)
    return (
      <div className="panel empty">
        <h1>Your basket is empty</h1>
        <p>Add parts first, then send them as one order.</p>
        <Link href="/categories" className="btn plate-btn">Browse categories</Link>
      </div>
    );

  const registration = draft.registration || (vehicle?.registration ? formatRegistration(vehicle.registration) : "");
  const details: EnquiryDetails = { ...draft, registration };
  const misfits = vehicle ? lines.filter(({ product }) => fits(product, vehicle) === "no").length : 0;

  const change = (next: Partial<EnquiryDetails>) => {
    setDraft(next);
    setSent(false);
    setWrong((now) => (now.length ? now.filter((name) => !(name in next)) : now));
  };
  const invalid = (name: string) => (wrong.includes(name) ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});
  const field = (name: keyof EnquiryDetails) => ({
    name,
    value: draft[name],
    onChange: (e: { target: { value: string } }) => change({ [name]: e.target.value }),
    ...invalid(name),
  });
  const error = (name: string) => wrong.includes(name) && <p className="field-error" id={`${name}-error`}>{ERRORS[name]}</p>;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const fields = [...(form.current?.querySelectorAll<HTMLInputElement>("input:invalid") ?? [])];
    setWrong([...new Set(fields.map((f) => f.name))]);
    if (fields.length) return fields[0].focus();
    window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(enquiryText(basket, vehicle, details))}`, "_blank", "noopener");
    setSent(true);
  };

  return (
    <>
      <header className="page-h">
        <Link href="/basket" className="link back"><ArrowLeft />Basket</Link>
        <h1>Checkout</h1>
      </header>
      <form ref={form} className="basket checkout" onSubmit={submit} noValidate>
        <div className="checkout-main">
          <section className="panel" aria-labelledby="details-h">
            <h2 id="details-h">Your details</h2>
            <div className="fields">
              <div className="wide"><label htmlFor="name">Name</label><input id="name" {...field("name")} required autoComplete="name" autoCapitalize="words" maxLength={80} />{error("name")}</div>
              <div>
                <label htmlFor="email">Email</label>
                <input id="email" {...field("email")} type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} list="email-endings" maxLength={120} placeholder="name@example.com" />
                <datalist id="email-endings">{emailSuggestions(draft.email).map((e) => <option key={e} value={e} />)}</datalist>
                {error("email")}
              </div>
              <div>
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone" name="phone" type="tel" required value={draft.phone} autoComplete="tel" inputMode="tel" maxLength={22} placeholder="07700 900123"
                  pattern="0[\d ]{9,13}|\+[\d ]{8,18}" {...invalid("phone")}
                  onChange={(e) => {
                    const { value, selectionStart } = e.target;
                    change({ phone: selectionStart === null || selectionStart >= value.length ? formatPhone(value) : value });
                  }}
                  onBlur={() => setDraft({ phone: formatPhone(getDraft().phone) })}
                />
                {error("phone")}
              </div>
              <div className="wide">
                <label htmlFor="registration">Registration or VIN <small>optional</small></label>
                <input
                  id="registration" name="registration" value={registration} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={17}
                  onChange={(e) => change({ registration: e.target.value.toUpperCase() })}
                  onBlur={() => isRegistration(registration) && setDraft({ registration: formatRegistration(registration) })}
                />
              </div>
            </div>
          </section>

          <section className="panel" aria-labelledby="delivery-h">
            <h2 id="delivery-h">Delivery</h2>
            <div className="fields">
              <div>
                <PostcodeField
                  value={draft.postcode} onChange={(postcode) => postcode !== draft.postcode && change({ postcode })}
                  onFound={({ town, roads }) => {
                    const now = getDraft();
                    const found = { town, address: roads[0] ?? "" };
                    if (!now.town || now.town === filled.current.town) change({ town: found.town });
                    if (!now.address || now.address === filled.current.address) change({ address: found.address });
                    filled.current = found;
                    setRoads(roads);
                  }}
                />
                {error("postcode")}
              </div>
              <div><label htmlFor="house">House number or name</label><input id="house" {...field("house")} required autoComplete="off" maxLength={60} />{error("house")}</div>
              <div>
                <label htmlFor="address">Road</label>
                <input id="address" {...field("address")} required autoComplete="off" list="roads" maxLength={120} />
                <datalist id="roads">{roads.map((r) => <option key={r} value={r} />)}</datalist>
                {error("address")}
              </div>
              <div><label htmlFor="town">Town or city</label><input id="town" {...field("town")} required autoComplete="address-level2" maxLength={60} />{error("town")}</div>
              <p className="wide muted small">{roads.length > 1 ? "This postcode covers more than one road, so check yours. " : ""}Road names © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors.</p>
              <div className="wide"><label htmlFor="notes">Notes <small>optional</small></label><textarea id="notes" {...field("notes")} rows={2} maxLength={500} /></div>
            </div>
          </section>

          <section className="panel" aria-labelledby="payment-h">
            <h2 id="payment-h">Payment method</h2>
            <p className="muted">You pay nothing now. We confirm the fit and the price first, then send the payment details.</p>
            <div className="pay" role="radiogroup" aria-labelledby="payment-h" {...invalid("payment")}>
              {SHOP.payments.map(({ name, note }) => (
                <label key={name}>
                  <input type="radio" name="payment" required value={name} checked={draft.payment === name} onChange={() => change({ payment: name })} />
                  <span><b>{name}</b>{note}</span>
                </label>
              ))}
            </div>
            {error("payment")}
          </section>
        </div>

        <section className="panel summary" aria-labelledby="summary-h">
          <h2 id="summary-h">Your order</h2>
          <Plate />
          {misfits > 0 && <p className="warn">{misfits === 1 ? "One part is" : `${misfits} parts are`} not listed for this car.</p>}
          <ul className="order-lines">{lines.map(({ product, quantity }) => <li key={product.slug}>{quantity} x {product.name}</li>)}</ul>
          <OrderTotals basket={basket} />
          <p className="small muted">
            By sending your order you agree to our <Link href="/terms">terms</Link>. You can cancel within 14 days of receiving your parts, see <Link href="/returns">returns</Link>. We use your details only for this order, see our <Link href="/privacy">privacy notice</Link>.
          </p>
          <button type="submit" className="btn plate-btn big">{sent ? "Open WhatsApp again" : "Send order"}</button>
          <p className="small" role="status">
            {sent ? "WhatsApp is open with your order. Press send there to finish." : wrong.length ? "Some answers are missing. Check the fields in red." : "Opens WhatsApp with your order ready to send."}
          </p>
        </section>
      </form>
    </>
  );
}
