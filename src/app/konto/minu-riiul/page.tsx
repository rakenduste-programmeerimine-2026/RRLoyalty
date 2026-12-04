import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/AccountShell";
import { EmptyState } from "@/components/EmptyState";
import { shopPath } from "@/components/shop-links";

export const metadata: Metadata = { title: "Minu riiul · Minu konto" };

/** A placeholder from the client's final prototype (#95): e-books are outside this prototype. */
export default function BookshelfPage() {
  return (
    <AccountShell current="Minu riiul">
      <h1>Minu riiul</h1>
      <EmptyState
        gustav
        title="Siin on sinu e-raamatud"
        action={<Link className="btn btn--ghost btn--small" href={shopPath("e-raamatud")}>Vaata e-raamatuid</Link>}
      >
        E-raamatud, mille ostad, jõuavad siia.
      </EmptyState>
    </AccountShell>
  );
}
