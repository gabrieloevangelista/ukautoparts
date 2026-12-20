import { MessageSquare, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Stats } from "@/lib/forum/types";

/** One line in a list of discussions: what it is about, who or what it concerns, and how many people joined in. */
export function ThreadRow({ href, title, meta, stats, hidden }: { href: string; title: string; meta: ReactNode; stats: Stats; hidden?: boolean }) {
  return (
    <li>
      <Link href={href} className="fm-row-link">
        <span className="fm-row-main">
          <strong>{title}</strong>
          <span className="fm-meta">{meta}{hidden && <i className="fm-tag red">Hidden</i>}</span>
        </span>
        <span className="fm-nums">
          <span title="People with the same problem"><Users aria-hidden />{stats.same}<span className="sr"> with the same problem</span></span>
          <span title="Comments"><MessageSquare aria-hidden />{stats.comments}<span className="sr"> comments</span></span>
        </span>
      </Link>
    </li>
  );
}

export const ShopTag = ({ children = "Shop" }: { children?: ReactNode }) => <i className="fm-tag">{children}</i>;

export function Avatar({ name, shop }: { name: string; shop: boolean }) {
  return <span className={shop ? "fm-avatar shop" : "fm-avatar"} aria-hidden>{name.slice(0, 1).toUpperCase()}</span>;
}
