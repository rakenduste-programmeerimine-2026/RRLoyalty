"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { RAIL_END } from "@/lib/rail";
import "./DemoSlider.css";

/** Wait this long after the last move before reloading, so dragging doesn't send a request per point. */
const SETTLE_MS = 250;

/**
 * "Demo: punktid N" (#101), as in the client's prototype. The number follows the
 * slider at once; the page then reloads with ?p=N and shows those points.
 * Nothing is saved. See src/lib/demo-slider.ts for how to remove it.
 */
export function DemoSlider({ points }: { points: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const id = useId();
  const [value, setValue] = useState(points);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function move(next: number) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => router.replace(`${pathname}?p=${next}`, { scroll: false }), SETTLE_MS);
  }

  return (
    <aside className="demo-slider" aria-label="Demo">
      <label htmlFor={id}>
        Demo: punktid <b>{value}</b>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={RAIL_END}
        step={1}
        value={value}
        onChange={(event) => move(Number(event.target.value))}
      />
      <span className="demo-slider__hint">Prototüüp – liiguta, et näha teekonda ja hüvesid.</span>
    </aside>
  );
}
