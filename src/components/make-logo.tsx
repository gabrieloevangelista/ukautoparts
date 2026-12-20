import type { MakeId } from "@/data/types";

/** Single-colour make logo that takes the text colour. Files come from Simple Icons (CC0). */
export function MakeLogo({ make }: { make: MakeId }) {
  return <span className={`logo logo-${make}`} style={{ maskImage: `url(/logos/${make}.svg)` }} aria-hidden />;
}
