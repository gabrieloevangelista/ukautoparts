"use client";

import { MessagesSquare, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/data/products";
import { SHOP, SHOP_LABEL } from "@/data/shop";
import { basketCount } from "@/lib/basket";
import { basketStore } from "@/lib/store";
import { CategoryIcon } from "./category-icon";
import { Plate } from "./plate";
import { SearchBar } from "./search-bar";

export function Header() {
  const path = usePathname();
  const count = basketCount(basketStore.use());

  return (
    <header className="top">
      <div className="wrap top-in">
        <Link href="/" className="brand" aria-label={`${SHOP_LABEL}, home`}>
          {SHOP.logo ? <Image src={SHOP.logo} alt="" width={160} height={48} priority /> : SHOP_LABEL}
        </Link>
        <SearchBar />
        <Plate className="top-plate" />
        <Link href="/basket" className="basket-link">
          <span className="ico"><ShoppingBag />{count > 0 && <i className="count">{count}</i>}</span>
          <span>Basket</span>
        </Link>
      </div>
      <nav className="catbar" aria-label="Categories">
        <div className="wrap catbar-in">
          {CATEGORIES.map((c) => {
            const href = `/category/${c.id}`;
            return <Link key={c.id} href={href} aria-current={path === href ? "page" : undefined}><CategoryIcon id={c.id} />{c.name}</Link>;
          })}
          <Link href="/forum" aria-current={path.startsWith("/forum") ? "page" : undefined}><MessagesSquare aria-hidden />Forum</Link>
        </div>
      </nav>
    </header>
  );
}
