import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/AccountShell";
import { EmptyState } from "@/components/EmptyState";
import { shopPath } from "@/components/shop-links";

export const metadata: Metadata = { title: "Soovinimekiri · Minu konto" };

/** A placeholder from the client's final prototype (#95): favourites are outside this prototype. */
export default function WishlistPage() {
  return (
    <AccountShell current="Soovinimekiri">
      <h1>Soovinimekiri</h1>
      <EmptyState
        gustav
        title="Siin on sinu lemmikud"
        action={<Link className="btn btn--ghost btn--small" href={shopPath("raamatud")}>Vaata raamatuid</Link>}
      >
        Lemmikuks märgitud tooted jõuavad siia.
      </EmptyState>
    </AccountShell>
  );
}
