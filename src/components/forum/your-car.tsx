"use client";

import Link from "next/link";
import { getMake, getModel } from "@/lib/catalogue";
import { vehicleStore } from "@/lib/store";

/** Shortcut to the section for the car saved in this browser. Shows nothing when there is none. */
export function YourCar() {
  const model = getModel(vehicleStore.use()?.model ?? "");
  if (!model) return null;
  return <Link href={`/forum/${model.id}`} className="btn dark">Go to your {getMake(model.make)?.name} {model.name} {model.chassis}</Link>;
}
