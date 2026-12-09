"use client";

import { useActionState, useState, useTransition } from "react";
import { donateGiftCardAction, redeemPerkAction, type PerkActionState } from "@/app/konto/gustavi-rada/actions";
import "@/app/konto/gustavi-rada/tasu/prize.css";
import { DONATION_PLACES } from "@/lib/donations";
import { QrCode } from "./QrCode";

type GiftCardPerkProps = {
  /** The perk the card came from: "Märgi kasutatuks" spends it on the server (#14). */
  perkId: number;
  code: string;
  validUntil: string;
  qrSvg: string;
  used: boolean;
  expired: boolean;
  /** A card from a prize stop that can still be used can be given to a donation place instead. */
  canDonate: boolean;
};

export function GiftCardPerk({ perkId, code, validUntil, qrSvg, used, expired, canDonate }: GiftCardPerkProps) {
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();

  function markUsed() {
    setError(undefined);
    startSaving(async () => {
      const result = await redeemPerkAction(perkId);
      // On success the page reloads from the server and shows the used card.
      if (result?.error) setError(result.error);
      setConfirming(false);
    });
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // No clipboard access (an old browser or a blocked permission): the code is on screen to type.
    }
  }

  if (used || expired) {
    return (
      <>
        <h1>{used ? "Kinkekaart on kasutatud" : "Kinkekaart on aegunud"}</h1>
        <p className="code code--used">{code}</p>
        <p className="muted small">Seda kinkekaarti ei saa enam kasutada.</p>
      </>
    );
  }

  return (
    <>
      <h1>5 € kinkekaart on sinu!</h1>
      <QrCode svg={qrSvg} code={code} />
      <div className="gift-card-code">
        <span className="code">{code}</span>
        <button type="button" className="copy-btn" aria-label="Kopeeri kood" onClick={copyCode}>
          {copied ? "Kopeeritud" : "Kopeeri"}
        </button>
      </div>
      <p className="muted small">
        Kehtib kuni {validUntil} · ostul alates 20 € · kaupluses näita QR-koodi.
      </p>
      {canDonate && <DonateOption perkId={perkId} />}
      {error && <p className="form-error" role="alert">{error}</p>}
      {confirming ? (
        <div className="confirm" role="group" aria-label="Kinnita kasutamine">
          <span className="small">Märkida kinkekaart kasutatuks?</span>
          <button type="button" className="textlink" disabled={saving} onClick={markUsed}>
            {saving ? "Salvestan…" : "Jah"}
          </button>
          <button type="button" className="textlink" disabled={saving} onClick={() => setConfirming(false)}>Tühista</button>
        </div>
      ) : (
        <button type="button" className="textlink" onClick={() => setConfirming(true)}>
          Märgi kasutatuks (demo)
        </button>
      )}
    </>
  );
}

/** "Anneta 5 €": the card's 5 € goes to one of the 3 donation places instead. */
function DonateOption({ perkId }: { perkId: number }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<PerkActionState, FormData>(
    donateGiftCardAction.bind(null, perkId),
    undefined,
  );

  if (!open) {
    return (
      <button type="button" className="btn btn--ghost btn--small btn--auto" onClick={() => setOpen(true)}>
        Anneta 5 €
      </button>
    );
  }

  return (
    <form className="donate-card" action={action}>
      <fieldset disabled={pending}>
        <legend>Kuhu annetad? Kinkekaart asendub annetusega.</legend>
        {DONATION_PLACES.map((place, index) => (
          <label className="choice" key={place.id}>
            <input type="radio" name="place" value={place.id} defaultChecked={index === 0} />
            <span><b>{place.name}</b>{place.description}</span>
          </label>
        ))}
      </fieldset>
      {state?.error && <p className="form-error" role="alert">{state.error}</p>}
      <div className="donate-card__actions">
        <button type="submit" className="btn btn--small btn--auto" disabled={pending}>
          {pending ? "Salvestan…" : "Kinnita annetus"}
        </button>
        <button type="button" className="textlink" disabled={pending} onClick={() => setOpen(false)}>Tühista</button>
      </div>
    </form>
  );
}
