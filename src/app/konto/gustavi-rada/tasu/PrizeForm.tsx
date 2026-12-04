"use client";

import { useActionState, useState } from "react";
import { DONATION_PLACES } from "@/lib/donations";
import { choosePrizeAction, type PerkActionState } from "../actions";
import "./prize.css";

type PrizeFormProps = {
  perkId: number;
  /** The stop reached: 100, 200, 300 or 400. */
  stop: number;
  /** "dd.mm.yyyy hh:mm", the last moment to choose. */
  chooseBy: string;
};

export function PrizeForm({ perkId, stop, chooseBy }: PrizeFormProps) {
  const [state, action, pending] = useActionState<PerkActionState, FormData>(
    choosePrizeAction.bind(null, perkId),
    undefined,
  );
  // The donation places show only once the donation is picked, as in the client's prototype.
  const [prize, setPrize] = useState<"gift_card" | "donation">("gift_card");

  return (
    <form className="prize" action={action}>
      <h1>Vali oma {stop} punkti tasu</h1>
      <p className="muted small">Aega valida kuni {chooseBy}</p>
      <fieldset disabled={pending}>
        <legend className="visually-hidden">Tasu</legend>
        <label className="choice">
          <input
            type="radio"
            name="prize"
            value="gift_card"
            checked={prize === "gift_card"}
            onChange={() => setPrize("gift_card")}
          />
          <span><b>5 € kinkekaart</b>Kehtib 60 päeva valikust, ostul alates 20 €.</span>
        </label>
        <label className="choice">
          <input
            type="radio"
            name="prize"
            value="donation"
            checked={prize === "donation"}
            onChange={() => setPrize("donation")}
          />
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
      <p className="muted small">Kui sa 3 päeva jooksul ei vali, saad kinkekaardi automaatselt.</p>
      <div className="screen__foot">
        {state?.error && <p className="form-error" role="alert">{state.error}</p>}
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Salvestan…" : "Kinnita valik"}
        </button>
      </div>
    </form>
  );
}
