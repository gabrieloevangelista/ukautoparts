"use client";

import { Check } from "lucide-react";
import type { Model } from "@/data/types";
import { vehicleStore } from "@/lib/store";

export function UseCarButton({ model }: { model: Model }) {
  const current = vehicleStore.use()?.model === model.id;
  return (
    <button
      type="button" className="btn plate-btn" disabled={current}
      onClick={() => vehicleStore.write({ make: model.make, model: model.id, engine: model.engines.length === 1 ? model.engines[0] : undefined })}
    >
      {current ? <><Check />This is your car</> : "This is my car"}
    </button>
  );
}
