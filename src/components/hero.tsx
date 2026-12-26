"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { PLATE_LOOKUP } from "@/data/shop";
import { openCarDialog, PlateField } from "./plate";

const SLIDES = [
  { title: "Parts that fit the car you drive", text: "Pick your car once and we show only the parts that fit it.", cta: "", href: "", image: "disco" },
  { title: "Rattle on a cold start?", text: "Timing chain kits with guides and tensioner, before the chain jumps.", cta: "See timing chain kits", href: "/search?q=timing+chain+kit", image: "corrente" },
  { title: "Losing coolant?", text: "Water pumps, thermostat housings and pipes for the known leak points.", cta: "See cooling parts", href: "/category/cooling", image: "termostato" },
  // Off while only BMW is on sale: none of these air springs fit a BMW we list.
  // { title: "One corner low by morning?", text: "Air springs for Range Rover, Cayenne, Panamera, GLE and Rolls-Royce.", cta: "See air springs", href: "/search?q=air+spring", image: "bolsa" },
];

export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    if (el) (el.children[(i + SLIDES.length) % SLIDES.length] as HTMLElement).scrollIntoView({ block: "nearest", inline: "start" });
  };
  return (
    <section className="wrap hero" aria-label="Highlights">
      <div
        className="slider" ref={track} tabIndex={0} role="group" aria-label="Scrollable highlights"
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {SLIDES.map((s, i) => (
          <div className={`slide s${i}`} key={s.title} inert={i !== active}>
            <div className="slide-copy">
              {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
              {s.text && <p>{s.text}</p>}
              {i === 0
                ? (PLATE_LOOKUP ? <PlateField /> : <button type="button" className="btn plate-btn big" onClick={openCarDialog}>Choose your car</button>)
                : <Link href={s.href} className="btn plate-btn big">{s.cta}</Link>}
            </div>
            <Image src={`/pecas/${s.image}.webp`} alt="" width={900} height={900} sizes="(max-width: 720px) 60vw, 560px" priority={i === 0} />
          </div>
        ))}
      </div>
      <button type="button" className="sl-arrow prev" onClick={() => go(active - 1)} aria-label="Previous highlight"><ChevronLeft /></button>
      <button type="button" className="sl-arrow next" onClick={() => go(active + 1)} aria-label="Next highlight"><ChevronRight /></button>
      <div className="dots">
        {SLIDES.map((s, i) => <button key={s.title} type="button" onClick={() => go(i)} aria-label={`Show: ${s.title}`} aria-current={i === active} />)}
      </div>
    </section>
  );
}
