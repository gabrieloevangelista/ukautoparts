"use client";

import { House, LayoutGrid, Mail, MessagesSquare, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { basketCount } from "@/lib/basket";
import { basketStore } from "@/lib/store";

/** The car picker lives in the header plate, so the middle button is the basket. */
export function TabBar() {
  const path = usePathname();
  const count = basketCount(basketStore.use());
  const tab = (href: string, active = path === href) => ({ href, "aria-current": active ? ("page" as const) : undefined });

  return (
    <nav className="tabbar" aria-label="Main">
      <Link {...tab("/")}><House />Home</Link>
      <Link {...tab("/categories")}><LayoutGrid />Categories</Link>
      <Link {...tab("/basket")} className="tab-main" aria-label={count > 0 ? `Basket, ${count} items` : "Basket"}>
        <span><span className="ico"><ShoppingBag />{count > 0 && <i className="count">{count}</i>}</span></span>Basket
      </Link>
      <Link {...tab("/forum", path.startsWith("/forum"))}><MessagesSquare />Forum</Link>
      <Link {...tab("/contact")}><Mail />Contact</Link>
    </nav>
  );
}
