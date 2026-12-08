/** Matches rail_stops.type in the database. */
export type StopType = "direct" | "prize_choice" | "code_once";
/** A stop and its texts, word for word from the client's final prototype. */
export type Stop = {
  at: number;
  type: StopType;
  /** Short name under the stop on the rail. */
  label: string;
  /** Heading of the stop's panel, and "Hüve" in the "Kõik peatused" table. */
  title: string;
  description: string;
  /** "Kehtib" in the panel, "Kehtivus" in the table. */
  valid: string;
  /** "Kus". */
  where: string;
  /** "Kuidas". */
  how: string;
};
export type StopState = "open" | "next" | "locked";

export const RAIL_END = 400;

/** The four prize stops share their texts; only 400 has its own description. */
const PRIZE_TEXTS = {
  type: "prize_choice",
  label: "Kinkekaart või annetus",
  title: "5 € kinkekaart või 5 € annetus",
  description: "Hoia 5 € endale või anneta see ühele kolmest annetuskohast.",
  valid: "Vali 3 päeva jooksul · kinkekaart 60 päeva",
  where: "E-pood, kauplused, Literaat",
  how: "Valik e-kirjas või siin",
} as const;

export const STOPS: Stop[] = [
  {
    at: 50,
    type: "direct",
    label: "Tasuta kuum jook",
    title: "Tasuta kuum jook",
    description: "Kohv, tee või kakao – Gustav teeb välja.",
    valid: "60 päeva",
    where: "Literaat ja kauplused: Võru, Jõhvi, Kuressaare, Mustika",
    how: "QR-kood kassas",
  },
  { at: 100, ...PRIZE_TEXTS },
  {
    at: 150,
    type: "code_once",
    label: "Äpp 1 kuu 5 €",
    title: "Rahva Raamatu äpp: 1 kuu 5 € eest",
    description: "Kuula ja loe äpis terve kuu soodsamalt.",
    valid: "30 päeva",
    where: "Rahva Raamatu äpp",
    how: "Kood sisestatakse äpis",
  },
  { at: 200, ...PRIZE_TEXTS },
  {
    at: 250,
    type: "direct",
    label: "Topeltpunktide päev",
    title: "Topeltpunktide päev",
    description: "Vali ise päev, mil iga euro toob kaks punkti.",
    valid: "Aktiveeri 30 päeva jooksul · kehtib 24 h",
    where: "Kõik kanalid",
    how: "Aktiveeri siin või äpis",
  },
  { at: 300, ...PRIZE_TEXTS },
  {
    at: 350,
    type: "direct",
    label: "Tasuta pakiautomaat",
    title: "Tasuta kohaletoimetamine pakiautomaati",
    description: "Järgmine e-poe tellimus alates 15 € jõuab pakiautomaati tasuta.",
    valid: "[KEHTIVUS] · ostul alates 15 €",
    where: "E-pood",
    how: "Rakendub ostukorvis automaatselt",
  },
  {
    at: 400,
    ...PRIZE_TEXTS,
    description: "Ring on läbitud! Vali oma tasu – seejärel algab teekond otsast.",
  },
];

export function nextStop(points: number, stops: Stop[] = STOPS): Stop | undefined {
  return stops.find((stop) => stop.at > points);
}

export function stopState(stop: Stop, points: number, stops: Stop[] = STOPS): StopState {
  if (stop.at <= points) return "open";
  return stop === nextStop(points, stops) ? "next" : "locked";
}

export function pointsToNext(points: number, stops: Stop[] = STOPS): number {
  const next = nextStop(points, stops);
  return next ? next.at - points : 0;
}

/** Gustav's place on the rail as a percentage, clamped so he never leaves it. */
export function railPosition(points: number): number {
  return (Math.min(Math.max(points, 0), RAIL_END) / RAIL_END) * 100;
}

/** The stop chosen when the page opens: the last one reached, or the first stop when none is. */
export function defaultStop(points: number, stops: Stop[] = STOPS): number {
  return (stops.filter((stop) => stop.at <= points).at(-1) ?? stops[0]).at;
}

/** Gustav's speech bubble once he has sat down. */
export function bubbleText(points: number, stops: Stop[] = STOPS): string {
  return nextStop(points, stops)
    ? `Veel ${pointsToNext(points, stops)} p järgmise peatuseni!`
    : "Ring läbitud! Teekond algab otsast.";
}
