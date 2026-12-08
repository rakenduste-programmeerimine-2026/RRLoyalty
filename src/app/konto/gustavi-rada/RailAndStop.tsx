"use client";

import { useState, type ReactNode } from "react";
import { Rail } from "@/components/Rail";
import { HOT_DRINK_STOP } from "@/lib/perks";
import { defaultStop } from "@/lib/rail";
import type { PerkView } from "@/lib/rail-account";
import { StopDetail } from "./StopDetail";

type RailAndStopProps = {
  points: number;
  lap: number;
  /** The member's open perks; the chosen stop's one goes to its panel. */
  perks: PerkView[];
  /** Stop 50's code as a QR code, drawn on the server. */
  hotDrinkQr: string | null;
  /** Demo slider (#101). */
  preview: boolean;
  /** Shown beside the stop panel ("Viimased punktid"). */
  children?: ReactNode;
};

/** The rail and the panel of the stop chosen on it. A change of points chooses the default stop again. */
export function RailAndStop({ points, lap, perks, hotDrinkQr, preview, children }: RailAndStopProps) {
  const [chosen, setChosen] = useState<{ stopAt: number; points: number } | null>(null);
  const selected = chosen && chosen.points === points ? chosen.stopAt : defaultStop(points);
  const perk = perks.find((candidate) => candidate.stopAt === selected);

  return (
    <>
      <Rail points={points} lap={lap} selected={selected} onSelect={(stopAt) => setChosen({ stopAt, points })} />
      <div className="rail-panels">
        <StopDetail
          key={selected}
          stopAt={selected}
          points={points}
          perk={perk}
          qrSvg={selected === HOT_DRINK_STOP ? hotDrinkQr : null}
          preview={preview}
        />
        {children}
      </div>
    </>
  );
}
