"use client";

import { CarFront, House, LayoutGrid, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { basketCount } from "@/lib/basket";
import { basketStore, vehicleStore } from "@/lib/store";
import { openCarDialog } from "./plate";

export function TabBar() {
  const path = usePathname();
  const count = basketCount(basketStore.use());
  const hasCar = vehicleStore.use() !== null;
  const tab = (href: string) => ({ href, "aria-current": path === href ? ("page" as const) : undefined });

  return (
    <nav className="tabbar" aria-label="Main">
      <Link {...tab("/")}><House />Home</Link>
      <Link {...tab("/categories")}><LayoutGrid />Categories</Link>
      {hasCar ? (
        <Link {...tab("/my-car")} className="tab-car"><span><CarFront /></span>My car</Link>
      ) : (
        <button type="button" className="tab-car" onClick={openCarDialog}><span><CarFront /></span>Add car</button>
      )}
      <Link {...tab("/search")}><Search />Search</Link>
      <Link {...tab("/basket")}>
        <span className="ico"><ShoppingBag />{count > 0 && <i className="count">{count}</i>}</span>Basket
      </Link>
    </nav>
  );
}
