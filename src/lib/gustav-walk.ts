/** How long Gustav waits at Start before he walks, when the page opens. */
export const WALK_DELAY_MS = 500;

/** His speed, which matches the stride of his legs. */
const PX_PER_SECOND = 60;
const MIN_MS = 900;
const MAX_MS = 7000;

/** How long a walk of `distancePx` takes: a steady pace, at least 0.9 s and at most 7 s. */
export function walkMs(distancePx: number): number {
  const ms = (Math.abs(distancePx) / PX_PER_SECOND) * 1000;
  return Math.round(Math.min(MAX_MS, Math.max(MIN_MS, ms)));
}
