"use client";

import { type FormEvent, useId, useState } from "react";
import { SHOP } from "@/data/shop";
import { vehicleLabel } from "@/lib/catalogue";
import { CONTACT_TOPICS, contactText } from "@/lib/contact";
import { vehicleStore } from "@/lib/store";

/** A short form that opens WhatsApp with the message ready to send. Nothing is stored on this site. */
export function ContactForm() {
  const id = useId();
  const vehicle = vehicleStore.use();
  const [name, setName] = useState("");
  const [car, setCar] = useState<string | null>(null);
  const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState("");
  const shownCar = car ?? (vehicle ? vehicleLabel(vehicle) : "");

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = contactText({ name, car: shownCar, topic, message });
    window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <form onSubmit={send}>
      <div className="fields">
        <div>
          <label htmlFor={`${id}-name`}>Your name</label>
          <input id={`${id}-name`} name="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" />
        </div>
        <div>
          <label htmlFor={`${id}-topic`}>What is it about?</label>
          <select id={`${id}-topic`} name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} autoComplete="off">
            {CONTACT_TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="wide">
          <label htmlFor={`${id}-car`}>Your car <small>optional</small></label>
          <input id={`${id}-car`} name="car" value={shownCar} onChange={(e) => setCar(e.target.value)} maxLength={80} autoComplete="off" placeholder="For example: BMW 3 Series F30, N20" />
        </div>
        <div className="wide">
          <label htmlFor={`${id}-message`}>Your message</label>
          <textarea id={`${id}-message`} name="message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} maxLength={800} autoComplete="off" />
        </div>
      </div>
      <button type="submit" className="btn plate-btn big contact-send">Send on WhatsApp</button>
      <p className="small muted">This opens WhatsApp with your message ready to send. We do not keep what you type here.</p>
    </form>
  );
}
