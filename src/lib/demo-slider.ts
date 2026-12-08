// The demo points slider on Gustavi teekond (#101). Display only: it changes
// what the page shows, never the member's points in the database.
//
// Switched on here in the code for the client demo on 2026-12-09 (aruorg's
// choice: no one in the team can set an environment variable in Vercel).
// After the demo, delete this file, DemoSlider.tsx and DemoSlider.css, and the
// lines in konto/gustavi-rada/page.tsx and StopDetail.tsx marked "demo slider".

import { RAIL_END } from "./rail";

export const DEMO_SLIDER_ON = true;

/** The ?p= value as preview points from 0 to 400, or null when it is missing or anything else. */
export function demoPoints(value: string | string[] | undefined): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined || !/^\d{1,3}$/.test(raw)) return null;
  const points = Number(raw);
  return points <= RAIL_END ? points : null;
}
