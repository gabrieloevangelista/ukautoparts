"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Category } from "@/data/types";

/** The category shortcuts on the home page: one line that scrolls, with arrows when there is more to see. */
export function ShortcutRail({ categories }: { categories: Category[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    // The observer reports the size as soon as it starts watching, and again whenever it changes.
    const watch = new ResizeObserver(() => setOverflows(el.scrollWidth > el.clientWidth + 1));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const move = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8 });

  return (
    <div className="panel shortcuts-panel">
      <div className="rail-w shortcuts-w">
        <div className="shortcuts" ref={rail}>
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.id}`}>
              <span><Image src={`/pecas/${c.image}.webp`} alt="" width={160} height={160} sizes="96px" /></span>
              {c.name}
            </Link>
          ))}
        </div>
        {overflows && (
          <>
            <button type="button" className="rail-btn l" onClick={() => move(-1)} aria-label="Categories: back"><ChevronLeft /></button>
            <button type="button" className="rail-btn r" onClick={() => move(1)} aria-label="Categories: forward"><ChevronRight /></button>
          </>
        )}
      </div>
    </div>
  );
}
