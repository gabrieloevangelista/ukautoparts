import Link from "next/link";
import { MAKES } from "@/data/vehicles";
import { MakeLogo } from "./make-logo";

export function MakeTiles() {
  return (
    <div className="makes">
      {MAKES.map((m) => (
        <Link key={m.id} href={`/brands/${m.id}`}>
          <MakeLogo make={m.id} />
          <div><strong>{m.name}</strong><span>{m.summary}</span></div>
        </Link>
      ))}
    </div>
  );
}
