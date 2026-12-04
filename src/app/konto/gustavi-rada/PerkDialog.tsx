"use client";

import { useId, useRef, useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { HOT_DRINK_STOP } from "@/lib/perks";
import { redeemPerkAction } from "./actions";
import "./PerkDialog.css";

type PerkDialogProps = {
  perkId: number;
  stopAt: number | null;
  title: string;
  /** "dd.mm.yyyy" */
  validUntil: string;
  /** The hot drink, the app perk and the birthday card are shown as a code (docs/program-rules.md). */
  code: string | null;
};

/**
 * "Ava" on an open perk, and the sheet it opens. Spending goes through the
 * server (#14): a perk can be spent once, and the page then reloads without it.
 */
export function PerkDialog({ perkId, stopAt, title, validUntil, code }: PerkDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();

  function redeem() {
    setError(undefined);
    startSaving(async () => {
      const result = await redeemPerkAction(perkId);
      setConfirming(false);
      if (result?.error) setError(result.error);
    });
  }

  const close = () => dialog.current?.close();
  // The hot drink's code is shown at the till; the others are typed into the app.
  const codeHint = stopAt === HOT_DRINK_STOP ? "Näita koodi kassas. " : "Sisesta kood äpis. ";

  return (
    <>
      <button type="button" className="pill-btn" onClick={() => dialog.current?.showModal()}>Ava</button>
      <dialog ref={dialog} className="sheet" aria-labelledby={titleId}>
        <div className="sheet__head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="sheet__close" aria-label="Sulge" onClick={close}>
            <Icon name="close" size={18} />
          </button>
        </div>
        {code && <p className="code">{code}</p>}
        <p className="muted small">
          {code ? codeHint : "Näita seda kassas. "}Kehtib kuni {validUntil}.
        </p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {confirming ? (
          <div className="confirm" role="group" aria-label="Kinnita kasutamine">
            <span className="small">Märkida hüve kasutatuks?</span>
            <button type="button" className="textlink" disabled={saving} onClick={redeem}>
              {saving ? "Salvestan…" : "Jah"}
            </button>
            <button type="button" className="textlink" disabled={saving} onClick={() => setConfirming(false)}>Tühista</button>
          </div>
        ) : (
          <button type="button" className="textlink" onClick={() => setConfirming(true)}>
            Märgi kasutatuks (demo)
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={close}>Valmis</button>
      </dialog>
    </>
  );
}
