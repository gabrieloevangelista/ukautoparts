import { CarFront, Droplets, Fan, type LucideIcon, PackageOpen, ThermometerSnowflake } from "lucide-react";
import type { CategoryId } from "@/data/types";

const LUCIDE: Partial<Record<CategoryId, LucideIcon>> = {
  cooling: ThermometerSnowflake,
  "oil-and-filters": Droplets,
  "service-kits": PackageOpen,
  "turbo-and-intake": Fan,
  "body-and-interior": CarFront,
};

/** Car parts Lucide does not have, drawn on its 24 px grid. */
const DRAWN: Partial<Record<CategoryId, string>> = {
  engine: "M9 5h6M12 5v3M6 8h9l2.5 3H21v7h-3.5L15 20H9l-3-2.5zM3 10.5v6M3 13.5h3",
  "ignition-and-fuel": "M12 2v3M10 5h4v4h-4zM8 9h8v4H8zM10 13v6h4v-6M10 16h4M12 19v1M12 22.5h3.5V19",
  "gearbox-and-drivetrain": "M5 7v10M12 7v10M19 7v5H5M7 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M14 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M21 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0M14 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  "suspension-and-steering": "M8 2h8M12 2v3M7 5h10L7 9h10L7 13h10L7 17h10M12 17v5M8 22h8",
  brakes: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M12 5.8v.01M17.4 8.9v.01M17.4 15.1v.01M12 18.2v.01M6.6 15.1v.01M6.6 8.9v.01",
  electrical: "M3 8h18v12H3zM6 8V5h3v3M15 8V5h3v3M6.5 14h4M13.5 14h4M15.5 12v4",
};

export function CategoryIcon({ id }: { id: CategoryId }) {
  const Icon = LUCIDE[id];
  if (Icon) return <Icon aria-hidden />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={DRAWN[id]} /></svg>
  );
}
