import type { Metadata } from "next";
import { MyCar } from "@/components/my-car";

export const metadata: Metadata = { title: "My car" };

export default function MyCarPage() {
  return <div className="wrap page"><MyCar /></div>;
}
