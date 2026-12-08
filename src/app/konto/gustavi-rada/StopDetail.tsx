"use client";

import Link from "next/link";
import { useActionState, useState, useTransition, type ReactNode } from "react";
import { QrCode } from "@/components/QrCode";
import { DONATION_PLACES } from "@/lib/donations";
import { DOUBLE_POINTS_STOP } from "@/lib/points";
import { STOPS } from "@/lib/rail";
import { formatDate, type PerkView } from "@/lib/rail-account";
import { choosePrizeAction, redeemPerkAction, type PerkActionState } from "./actions";
import "./tasu/prize.css";
import "./StopDetail.css";

const HOT_DRINK = 50;
const APP_MONTH = 150;
const PARCEL_MACHINE = 350;

type StopDetailProps = {
  /** The stop to show. */
  stopAt: number;
  /** The member's points on this lap. */
  points: number;
  /** The member's open perk for this stop, if there is one. */
  perk?: PerkView;
  /** The perk's code as a QR code (stop 50), drawn on the server. */
  qrSvg?: string | null;
  /** Demo slider (#101): `points` is a preview, so a stop reached only there has no perk yet. */
  preview?: boolean;
};

/** The stop chosen on the rail: its texts, and the action that fits it once it is reached. */
export function StopDetail({ stopAt, points, perk, qrSvg, preview = false }: StopDetailProps) {
  const stop = STOPS.find((candidate) => candidate.at === stopAt);
  if (!stop) return null;

  const reached = stop.at <= points;
  const left = stop.at - points;

  return (
    <section className="stop-detail" aria-labelledby="stop-detail-title">
      <div className="stop-detail__head">
        <span className="stop-detail__at">Peatus {stop.at} p</span>
        <span className={`stop-detail__badge${reached ? " stop-detail__badge--open" : ""}`}>
          {reached ? "Avatud" : `Veel ${left} p`}
        </span>
      </div>
      <h2 id="stop-detail-title">{stop.title}</h2>
      <p>{stop.description}</p>
      <dl className="stop-detail__facts">
        <div><dt>Kehtib</dt><dd>{stop.valid}</dd></div>
        <div><dt>Kus</dt><dd>{stop.where}</dd></div>
        <div><dt>Kuidas</dt><dd>{stop.how}</dd></div>
      </dl>
      {reached && preview && !perk ? (
        // Demo slider (#101).
        <p className="stop-detail__note">Eelvaade: selle peatuse hüve avaneb, kui sul on päriselt {stop.at} punkti.</p>
      ) : reached ? (
        <Action stopAt={stop.at} type={stop.type} perk={perk} qrSvg={qrSvg} />
      ) : (
        <p className="stop-detail__note">
          Sul on {points} punkti. Veel {left} punkti ehk umbes {left} € oste ja see hüve on sinu.
        </p>
      )}
    </section>
  );
}

function Action({ stopAt, type, perk, qrSvg }: { stopAt: number; type: string; perk?: PerkView; qrSvg?: string | null }) {
  if (!perk) {
    return <p className="stop-detail__note">Selle peatuse hüve on kasutatud või aegunud. Uue ringi peatusel avaneb see uuesti.</p>;
  }

  if (type === "prize_choice") {
    if (perk.choosing && perk.chooseBy) return <PrizeChoice perk={perk} />;
    return (
      <p className="stop-detail__note">
        {perk.choice === "gift_card" || perk.choice === null ? (
          <>Sinu 5 € kinkekaart on <Link className="textlink" href="/konto/kinkekaardid">kinkekaartide all</Link>.</>
        ) : (
          "Valik on tehtud. Aitäh!"
        )}
      </p>
    );
  }

  if (stopAt === PARCEL_MACHINE) {
    return (
      <>
        <p className="stop-detail__note">
          Tasuta pakiautomaat rakendub sinu järgmisel e-poe tellimusel alates 15 € automaatselt.
        </p>
        <DemoRedeem perk={perk} />
      </>
    );
  }

  if (stopAt === DOUBLE_POINTS_STOP) return <Activate perk={perk} />;

  // Stop 50 shows the QR code at the till, stop 150 the code to type into the app.
  return (
    <>
      <CodeToggle
        show={stopAt === HOT_DRINK ? "Näita QR-koodi" : "Näita äpi koodi"}
        code={perk.code}
        qrSvg={stopAt === HOT_DRINK ? qrSvg : null}
        hint={stopAt === APP_MONTH ? "Sisesta kood äpis." : "Näita koodi kassas."}
        validUntil={formatDate(perk.expiresAt)}
      />
      <DemoRedeem perk={perk} />
    </>
  );
}

/** "Näita QR-koodi" / "Peida kood". */
function CodeToggle({ show, code, qrSvg, hint, validUntil }: {
  show: string;
  code: string | null;
  qrSvg?: string | null;
  hint: string;
  validUntil: string;
}) {
  const [open, setOpen] = useState(false);
  if (!code) return null;
  return (
    <div className="stop-detail__code">
      <button type="button" className="btn btn--small btn--auto" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Peida kood" : show}
      </button>
      {open && (
        <div className="stop-detail__reveal">
          {qrSvg && <QrCode svg={qrSvg} code={code} />}
          <p className="code">{code}</p>
          <p className="muted small">{hint} Kehtib kuni {validUntil}.</p>
        </div>
      )}
    </div>
  );
}

/** The 3 days to choose at a prize stop: gift card or donation, as on the /tasu page. */
function PrizeChoice({ perk }: { perk: PerkView }) {
  const [state, action, pending] = useActionState<PerkActionState, FormData>(
    choosePrizeAction.bind(null, perk.id),
    undefined,
  );
  const [prize, setPrize] = useState<"gift_card" | "donation">("gift_card");

  return (
    <form className="stop-detail__prize" action={action}>
      {perk.chooseBy && <p className="muted small">Aega valida kuni {formatDate(perk.chooseBy)}. Muidu saad 5 € kinkekaardi.</p>}
      <fieldset disabled={pending}>
        <legend className="visually-hidden">Tasu</legend>
        <label className="choice">
          <input type="radio" name="prize" value="gift_card" checked={prize === "gift_card"} onChange={() => setPrize("gift_card")} />
          <span><b>5 € kinkekaart</b>Kehtib 60 päeva valikust, ostul alates 20 €.</span>
        </label>
        <label className="choice">
          <input type="radio" name="prize" value="donation" checked={prize === "donation"} onChange={() => setPrize("donation")} />
          <span><b>Anneta 5 €</b>Vali kolme annetuskoha vahel.</span>
        </label>
        {prize === "donation" && (
          <fieldset className="places">
            <legend>Kuhu annetad?</legend>
            {DONATION_PLACES.map((place, index) => (
              <label className="choice" key={place.id}>
                <input type="radio" name="place" value={place.id} defaultChecked={index === 0} />
                <span><b>{place.name}</b>{place.description}</span>
              </label>
            ))}
          </fieldset>
        )}
      </fieldset>
      {state?.error && <p className="form-error" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn--small btn--auto" disabled={pending}>
        {pending ? "Salvestan…" : "Kinnita valik"}
      </button>
    </form>
  );
}

/** Spending goes through the server: a perk can be spent once, and the page then reloads without it. */
function useRedeem(perkId: number) {
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();
  const redeem = (after?: () => void) => {
    setError(undefined);
    startSaving(async () => {
      const result = await redeemPerkAction(perkId);
      if (result?.error) setError(result.error);
      else after?.();
    });
  };
  return { error, saving, redeem };
}

/** Stop 250: activating spends the perk, and purchases in the next 24 hours earn double. */
function Activate({ perk }: { perk: PerkView }) {
  const { error, saving, redeem } = useRedeem(perk.id);
  return (
    <div className="stop-detail__code">
      <button type="button" className="btn btn--small btn--auto" disabled={saving} onClick={() => redeem()}>
        {saving ? "Aktiveerin…" : "Aktiveeri topeltpunktide päev"}
      </button>
      <p className="muted small">Aktiveeri enne {formatDate(perk.expiresAt)}. Kehtib 24 tundi alates aktiveerimisest.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}

/** The demo-only "Märgi kasutatuks": there is no till or staff scanner (docs/program-rules.md). */
function DemoRedeem({ perk }: { perk: PerkView }): ReactNode {
  const { error, saving, redeem } = useRedeem(perk.id);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="stop-detail__demo">
      {error && <p className="form-error" role="alert">{error}</p>}
      {confirming ? (
        <div role="group" aria-label="Kinnita kasutamine">
          <span className="small">Märkida hüve kasutatuks? </span>
          <button type="button" className="textlink" disabled={saving} onClick={() => redeem(() => setConfirming(false))}>
            {saving ? "Salvestan…" : "Jah"}
          </button>{" "}
          <button type="button" className="textlink" disabled={saving} onClick={() => setConfirming(false)}>Tühista</button>
        </div>
      ) : (
        <button type="button" className="textlink" onClick={() => setConfirming(true)}>Märgi kasutatuks (demo)</button>
      )}
    </div>
  );
}
