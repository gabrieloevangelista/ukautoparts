"use client";

import { type FormEvent, useId, useState } from "react";
import { PLATE_LOOKUP } from "@/data/shop";
import { vehicleLabel } from "@/lib/catalogue";
import { cleanRegistration, formatRegistration } from "@/lib/registration";
import { vehicleStore } from "@/lib/store";
import { dialog, resetLookup, useLookup } from "@/lib/use-lookup";

export const openCarDialog = () => {
  resetLookup();
  dialog()?.showModal();
};

/** Blue side band of a UK plate, with the Union Flag. */
function PlateBand() {
  return (
    <span className="plate-band" aria-hidden>
      <svg viewBox="0 0 60 40">
        <path fill="#012169" d="M0 0h60v40H0z" />
        <path stroke="#fff" strokeWidth="8" d="m0 0 60 40M60 0 0 40" />
        <path stroke="#c8102e" strokeWidth="3.5" d="m0 0 60 40M60 0 0 40" />
        <path stroke="#fff" strokeWidth="13" d="M30 0v40M0 20h60" />
        <path stroke="#c8102e" strokeWidth="8" d="M30 0v40M0 20h60" />
      </svg>
      UK
    </span>
  );
}

/** The saved car as a rear number plate. Opens the car dialog. */
export function Plate({ className = "" }: { className?: string }) {
  const vehicle = vehicleStore.use();
  const label = vehicle ? vehicleLabel(vehicle) : "Add your car";
  const shown = vehicle?.registration ? formatRegistration(vehicle.registration) : vehicle ? vehicleLabel({ ...vehicle, engine: undefined }) : label;
  // With the lookup off there is no "Add your car" plate. A car chosen by hand still shows so it can be changed.
  if (!vehicle && !PLATE_LOOKUP) return null;
  return (
    <button type="button" className={`plate ${className}`} onClick={openCarDialog} title={vehicle ? label : undefined} aria-label={vehicle ? `Your car: ${label}. Change car` : label}>
      <PlateBand />
      <span className="plate-text">{shown}</span>
    </button>
  );
}

/** Number-plate field: type the registration and the shop filters itself. */
export function PlateField() {
  const id = useId();
  const { run, loading } = useLookup();
  const [value, setValue] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!loading) void run(value);
  };
  if (!PLATE_LOOKUP) return null;
  return (
    <form className="plate-form" onSubmit={submit}>
      <label htmlFor={id}>Enter your registration</label>
      <div>
        <span className="plate plate-field">
          <PlateBand />
          <input
            id={id} value={value} placeholder="AB12 CDE" required autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={9}
            onChange={(e) => setValue(e.target.value.toUpperCase())}
            onBlur={() => setValue((v) => (cleanRegistration(v) ? formatRegistration(v) : ""))}
          />
        </span>
        <button type="submit" className="btn" aria-disabled={loading}>{loading ? "Looking up" : "Find parts"}</button>
      </div>
    </form>
  );
}
