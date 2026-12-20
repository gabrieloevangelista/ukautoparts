import Link from "next/link";
import { Fragment } from "react";

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      {items.map((i) => (
        <Fragment key={i.name}>
          <span aria-hidden>/</span>
          {i.href ? <Link href={i.href}>{i.name}</Link> : <span aria-current="page">{i.name}</span>}
        </Fragment>
      ))}
    </nav>
  );
}
