"use client";

import { getEngine, getModel, productsForVehicle, vehicleLabel } from "@/lib/catalogue";
import { vehicleStore } from "@/lib/store";
import { openCarDialog } from "./plate";
import { ProductList } from "./product-list";

export function MyCar() {
  const vehicle = vehicleStore.use();
  if (!vehicle)
    return (
      <div className="panel empty">
        <h1>No car saved yet</h1>
        <p>Choose your make, model and engine to see the parts listed for it.</p>
        <button type="button" className="btn plate-btn" onClick={openCarDialog}>Choose your car</button>
      </div>
    );
  const model = getModel(vehicle.model)!;
  const issues = [...(getEngine(vehicle.engine ?? "")?.issues ?? []), ...model.issues];
  return (
    <>
      <header className="page-h with-action"><h1>Parts for your {vehicleLabel(vehicle)}</h1><button type="button" className="btn outline" onClick={openCarDialog}>Change car</button></header>
      {issues.length > 0 && <section className="panel"><h2>Worth checking on this car</h2><ul className="issues">{issues.map((i) => <li key={i}>{i}</li>)}</ul></section>}
      <section className="panel block"><ProductList key={model.id} products={productsForVehicle(vehicle)} showMakes={false} showMine={false} /></section>
    </>
  );
}
