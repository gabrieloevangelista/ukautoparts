"use client";

import { BadgeCheck, CircleHelp, CircleX } from "lucide-react";
import type { Product } from "@/data/types";
import { fits, vehicleLabel } from "@/lib/catalogue";
import { vehicleStore } from "@/lib/store";
import { openCarDialog } from "./plate";

export function FitBox({ product }: { product: Product }) {
  const vehicle = vehicleStore.use();
  const fit = vehicle && fits(product, vehicle);
  const car = vehicle ? vehicleLabel(vehicle) : "";
  const needsEngine = fit === "check" && product.engines.length > 0 && !vehicle?.engine;
  const [Icon, title, text, tone] =
    fit === "yes" ? [BadgeCheck, `Listed for your ${car}`, "Add your VIN to the order so we can confirm it.", "yes"]
    : fit === "no" ? [CircleX, `Not listed for your ${car}`, "Check the cars below or choose another one.", "no"]
    : needsEngine ? [CircleHelp, `Depends on the engine in your ${car}`, "Add the engine code to check the fit.", "check"]
    : fit === "check" ? [CircleHelp, `We match this part to your ${car}`, "Send your registration or VIN with the order.", "check"]
    : [CircleHelp, "Does it fit your car?", "Add your make, model and engine to check.", "ask"];
  return (
    <div className={`fit-box ${tone}`}>
      <Icon />
      <div><strong>{title}</strong><p>{text}</p></div>
      <button type="button" className="link" onClick={openCarDialog}>{vehicle ? "Change car" : "Choose car"}</button>
    </div>
  );
}
