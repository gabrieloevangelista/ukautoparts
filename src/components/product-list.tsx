"use client";

import { useState } from "react";
import type { MakeId, Product } from "@/data/types";
import { MAKES } from "@/data/vehicles";
import { fits, vehicleLabel } from "@/lib/catalogue";
import { vehicleStore } from "@/lib/store";
import { openCarDialog } from "./plate";
import { ProductCard } from "./product-card";

/** Grid with a make filter and a "fits my car" switch. */
export function ProductList({ products, showMakes = true, showMine = true }: { products: Product[]; showMakes?: boolean; showMine?: boolean }) {
  const vehicle = vehicleStore.use();
  const [make, setMake] = useState<MakeId | "all">("all");
  const [mine, setMine] = useState(false);
  const onlyMine = mine && vehicle !== null;
  const shown = products.filter((p) => (make === "all" || p.makes.includes(make)) && (!onlyMine || fits(p, vehicle!) !== "no"));
  const makes = MAKES.filter((m) => products.some((p) => p.makes.includes(m.id)));

  return (
    <>
      <div className="filters">
        {showMakes && makes.length > 1 && (
          <div className="chips" role="group" aria-label="Filter by make">
            <button type="button" aria-pressed={make === "all"} onClick={() => setMake("all")}>All makes</button>
            {makes.map((m) => <button key={m.id} type="button" aria-pressed={make === m.id} onClick={() => setMake(m.id)}>{m.name}</button>)}
          </div>
        )}
        {showMine && <label className="switch">
          <input type="checkbox" checked={onlyMine} onChange={(e) => (vehicle ? setMine(e.target.checked) : openCarDialog())} />
          {vehicle ? `Only parts for my ${vehicleLabel(vehicle)}` : "Only parts for my car"}
        </label>}
      </div>
      <p className="result" aria-live="polite">{shown.length} {shown.length === 1 ? "part" : "parts"}</p>
      {shown.length ? (
        <div className="grid">{shown.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      ) : (
        <div className="empty">
          <p>No parts here match those filters.</p>
          <button type="button" className="btn outline" onClick={() => { setMake("all"); setMine(false); }}>Clear filters</button>
        </div>
      )}
    </>
  );
}
