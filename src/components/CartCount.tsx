"use client";

import Link from "next/link";
import { Icon } from "./Icon";
import { useCart } from "./useCart";

/** The bag in the header: the prototype's basket, with the count on it once something is in the bag. */
export function CartCount() {
  const { lines } = useCart();
  const count = lines?.reduce((sum, line) => sum + line.qty, 0) ?? 0;

  return (
    <Link className="site-user__icon" href="/ostukorv" aria-label={`Ostukorv (${count})`}>
      <Icon name="basket" size={24} />
      {count > 0 && <span className="site-user__badge">{count}</span>}
    </Link>
  );
}
