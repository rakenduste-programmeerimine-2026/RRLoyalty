"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { addToWalletAction } from "@/app/konto/kinkekaardid/actions";
import { Icon } from "./Icon";
import "./Toast.css";

/**
 * "Lisa walletisse" on a gift card. Simulated, as in the prototype (docs/program-rules.md): no real
 * wallet pass, but the card is saved and then shows in Wallet-kaart, where the button leads.
 */
export function AddToWalletButton({ giftCardId, added }: { giftCardId: number; added: boolean }) {
  const [notice, setNotice] = useState<string>();
  const [error, setError] = useState(false);
  const [saving, startSaving] = useTransition();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(undefined), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  function add() {
    startSaving(async () => {
      const result = await addToWalletAction(giftCardId);
      setError(Boolean(result.error));
      setNotice(result.error ?? "Kinkekaart lisatud walletisse");
    });
  }

  return (
    <>
      {added ? (
        <Link className="btn" href="/konto/wallet-kaart">Vaata walletis</Link>
      ) : (
        <button type="button" className="btn" disabled={saving} onClick={add}>
          {saving ? "Lisan…" : "Lisa walletisse"}
        </button>
      )}
      {notice && (
        <div className="toast" role={error ? "alert" : "status"}>
          <span>{notice}</span>
          <button type="button" className="toast__close" aria-label="Sulge teade" onClick={() => setNotice(undefined)}>
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </>
  );
}
