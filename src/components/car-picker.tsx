"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { PLATE_LOOKUP } from "@/data/shop";
import type { MakeId, Vehicle } from "@/data/types";
import { MAKES } from "@/data/vehicles";
import { getEngine, getMake, getModel, modelsOf, years } from "@/lib/catalogue";
import { formatRegistration, OTHER_ENGINE } from "@/lib/registration";
import { vehicleStore } from "@/lib/store";
import { resetLookup, useLookup } from "@/lib/use-lookup";
import { PlateField } from "./plate";

interface FormProps {
  initial: Partial<Vehicle> | null;
  layout: "bar" | "stack";
  registration?: string;
  onDone?: () => void;
}

function CarForm({ initial, layout, registration, onDone }: FormProps) {
  const router = useRouter();
  const [make, setMake] = useState<string>(initial?.make ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [engine, setEngine] = useState(initial?.engine ?? "");
  const engines = getModel(model)?.engines ?? [];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // The plate stays with the car only while the model is the same.
    const plate = registration || (model === initial?.model ? initial?.registration : undefined);
    vehicleStore.write({ make: make as MakeId, model, engine: engine || undefined, registration: plate });
    onDone?.();
    router.push("/my-car");
  };

  return (
    <form className={`car-form ${layout}`} onSubmit={submit}>
      <label>
        Make
        <select required value={make} onChange={(e) => { setMake(e.target.value); setModel(""); setEngine(""); }}>
          <option value="">Select make</option>
          {MAKES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </label>
      <label>
        Model
        <select required value={model} disabled={!make} onChange={(e) => { setModel(e.target.value); setEngine(""); }}>
          <option value="">Select model</option>
          {modelsOf(make).map((m) => <option key={m.id} value={m.id}>{m.name} {m.chassis} ({years(m)})</option>)}
        </select>
      </label>
      <label>
        Engine
        <select value={engine} disabled={!engines.length} onChange={(e) => setEngine(e.target.value)}>
          <option value="">{model && !engines.length ? "Not listed yet" : "Not sure"}</option>
          {engines.map((id) => <option key={id} value={id}>{getEngine(id)!.code}, {getEngine(id)!.spec}</option>)}
          {engines.length > 0 && <option value={OTHER_ENGINE}>Another engine</option>}
        </select>
      </label>
      <button className="btn dark" type="submit">Show parts</button>
    </form>
  );
}

const keyOf = (v: Partial<Vehicle> | null) => (v ? [v.make, v.model, v.engine, v.registration].join("/") : "none");

export function CarBar() {
  const vehicle = vehicleStore.use();
  return (
    <section className="wrap car-bar" aria-labelledby="car-bar-title">
      <div className="panel">
        <h2 id="car-bar-title">Or choose your car</h2>
        <CarForm key={keyOf(vehicle)} initial={vehicle} layout="bar" />
      </div>
    </section>
  );
}

export function CarDialog() {
  const vehicle = vehicleStore.use();
  const lookup = useLookup();
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  const { make, matches, message, registration } = lookup;
  const initial = registration ? (make ? { make } : null) : vehicle;

  return (
    <dialog id="car-dialog" ref={ref} className="sheet" aria-labelledby="car-dialog-title" onClose={resetLookup} onClick={(e) => e.target === ref.current && close()}>
      <div className="sheet-body">
        <header>
          <h2 id="car-dialog-title">{registration ? formatRegistration(registration) : "Your car"}</h2>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close"><X /></button>
        </header>
        <p role="status" className={message ? "notice" : undefined}>{message}</p>
        {make && matches.length > 0 && (
          <ul className="matches">
            {matches.map((m) => {
              const model = getModel(m.model)!;
              const engine = m.engine ? getEngine(m.engine) : undefined;
              return (
                <li key={m.model}>
                  <button type="button" onClick={() => lookup.choose(make, m, registration)}>
                    <strong>{getMake(make)!.name} {model.name} {model.chassis}</strong>
                    <span>{years(model)}{engine && `, ${engine.code} engine`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {!registration && <PlateField />}
        {!registration && PLATE_LOOKUP && <p className="or">or choose it yourself</p>}
        {!matches.length && <CarForm key={keyOf(initial)} initial={initial} layout="stack" registration={registration} onDone={close} />}
        {vehicle && !registration && <button type="button" className="link" onClick={() => { vehicleStore.write(null); close(); }}>Remove this car</button>}
      </div>
    </dialog>
  );
}
