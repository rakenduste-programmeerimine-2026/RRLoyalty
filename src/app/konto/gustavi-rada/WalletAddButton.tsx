"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import "@/components/Toast.css";

const WALLET_PAGE = "/konto/wallet-kaart";
/** Long enough to read the message before the Wallet-kaart page opens. */
const WAIT_MS = 1500;

/**
 * "Lisa kaart Walletisse" (#100). Simulated, as everywhere in the prototype
 * (docs/program-rules.md): it shows the message, then opens the club card.
 */
export function WalletAddButton() {
  const router = useRouter();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => router.push(WALLET_PAGE), WAIT_MS);
    return () => clearTimeout(timer);
  }, [added, router]);

  return (
    <>
      <button type="button" className="btn btn--ghost btn--auto" disabled={added} onClick={() => setAdded(true)}>
        Lisa kaart Walletisse
      </button>
      {added && (
        <div className="toast" role="status">
          <span>Kaart lisatud walletisse</span>
        </div>
      )}
    </>
  );
}
