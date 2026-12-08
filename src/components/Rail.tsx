"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { WalkingGustav } from "@/components/WalkingGustav";
import { WALK_DELAY_MS, walkMs } from "@/lib/gustav-walk";
import { RAIL_END, STOPS, bubbleText, railPosition, stopState, type Stop } from "@/lib/rail";
import "./Rail.css";

const STOP_STYLE = { open: "stop--open", next: "stop--next", locked: "" };

/** Below this width the rail runs top to bottom (Rail.css). */
const PHONE = "(max-width: 760px)";
/** On a phone the rail is this long, from Start to the last stop (Rail.css). */
const PHONE_LENGTH = 512;
const PHONE_TOP = 32;
/** How long sitting down takes once he arrives (the .is-settling styles). */
const SETTLE_MS = 1100;

/** A place on the rail from 0 to 1, for the CSS in Rail.css. */
const fraction = (points: number) => railPosition(points) / 100;

type Phase = "start" | "walking" | "settling" | "sitting";

type RailProps = {
  /** The member's points on this lap. */
  points: number;
  /** The lap number, from 1. */
  lap?: number;
  /** The chosen stop's points. */
  selected: number;
  onSelect: (stopAt: number) => void;
};

/**
 * "Sinu teekond": Gustav on the rail, and the stops to choose from. When the page
 * opens he walks from Start to the member's points and sits down; he walks again
 * whenever the points change. It runs left to right on a wide screen and top to
 * bottom on a phone.
 */
export function Rail({ points, lap = 1, selected, onSelect }: RailProps) {
  const reduceMotion = useReducedMotion();
  const { phase, facingRight, markerRef, railRef } = useWalk(fraction(points), reduceMotion);
  // With "reduce motion" on he is never animated: he sits at his place from the start.
  const shown: Phase = reduceMotion ? "sitting" : phase;
  const seated = shown === "settling" || shown === "sitting";
  const bubble = bubbleText(points);
  const pos = fraction(points);

  return (
    <section className="rail-card" aria-labelledby="rail-title">
      <div className="rail-card__head">
        <h2 id="rail-title">Sinu teekond</h2>
        <p className="muted">
          Ring {lap} · {RAIL_END} punkti järel algab teekond otsast. Vali peatus, et näha hüve.
        </p>
        <p className="rail-card__note" aria-live="polite">{seated ? bubble : ""}</p>
      </div>
      <div className="rail-scroll">
        <div
          className="rail"
          ref={railRef}
          role="group"
          aria-label={`Gustavi teekond: ${points} punkti`}
          style={{ "--pos": pos } as CSSProperties}
        >
          <div className="rail__line" />
          <div className="rail__fill" />
          <span className="rail__start" />
          <span className="rail__start-label">Start</span>
          <div
            className={`rail__bubble${seated ? "" : " is-hidden"}${pos > 0.6 ? " rail__bubble--left" : ""}`}
            aria-hidden="true"
          >
            {bubble}
          </div>
          <div
            ref={markerRef}
            className={`rail__gustav is-${shown}${facingRight ? " is-right" : ""}`}
            style={{ "--walk": reduceMotion ? pos : 0 } as CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG that changes places with the walker */}
            <img className="rail__sit" src="/assets/gustav-5.svg" width={245} height={176} alt="Gustav istub sinu kohal teekonnal" />
            <div className="rail__walk">
              <WalkingGustav />
            </div>
          </div>
          <ol className="rail__stops">
            {STOPS.map((stop) => (
              <RailStop key={stop.at} stop={stop} points={points} selected={stop.at === selected} onSelect={onSelect} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function RailStop({ stop, points, selected, onSelect }: {
  stop: Stop;
  points: number;
  selected: boolean;
  onSelect: (stopAt: number) => void;
}) {
  const state = stopState(stop, points);
  return (
    <li className={`stop ${STOP_STYLE[state]}${selected ? " stop--selected" : ""}`} style={{ "--at": fraction(stop.at) } as CSSProperties}>
      <button type="button" aria-pressed={selected} onClick={() => onSelect(stop.at)}>
        <span className="stop__dot">
          {stop.at}
          <span className="visually-hidden"> p</span>
        </span>
        <span className="stop__text">
          <span className="stop__label">{stop.label}</span>
          <span className="stop__state">
            {state === "open" && "✓ Avatud"}
            {state === "next" && `veel ${stop.at - points} p`}
          </span>
        </span>
      </button>
    </li>
  );
}

/** Follows the "reduce motion" setting, and is false on the server. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * Walks Gustav to `target` (0–1 along the rail) at a steady pace: after a short
 * wait when the page opens, at once when the points change later. A new target
 * mid-walk turns him from where he is. His place is the --walk variable on the
 * marker, set here rather than through React so the walk is not reset by a render.
 */
function useWalk(target: number, reduceMotion: boolean) {
  const markerRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const firstWalk = useRef(true);
  const [phase, setPhase] = useState<Phase>("start");
  const [facingRight, setFacingRight] = useState(false);

  useEffect(() => {
    const marker = markerRef.current;
    const rail = railRef.current;
    if (!marker || !rail || reduceMotion) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    let frame = 0;

    const start = setTimeout(() => {
      const phone = window.matchMedia(PHONE).matches;
      const length = phone ? PHONE_LENGTH : rail.clientWidth;
      const style = getComputedStyle(marker);
      // Where he is now, even mid-walk.
      const from = phone
        ? (parseFloat(style.top) - PHONE_TOP) / PHONE_LENGTH
        : parseFloat(style.left) / length;
      const distance = (target - from) * length;

      if (Math.abs(distance) < 2) {
        marker.style.setProperty("--walk", String(target));
        setPhase("sitting");
        return;
      }

      const ms = walkMs(distance);
      marker.style.transitionDuration = "0ms";
      marker.style.setProperty("--walk", String(from));
      void marker.offsetWidth; // Apply the start before the walk, so it transitions from there.
      marker.style.transitionDuration = `${ms}ms`;
      marker.style.setProperty("--walk", String(target));
      setFacingRight(!phone && distance > 0);
      setPhase("walking");
      follow(rail, marker, (id) => (frame = id));

      timers.push(
        setTimeout(() => {
          cancelAnimationFrame(frame);
          setPhase("settling");
          timers.push(setTimeout(() => setPhase("sitting"), SETTLE_MS));
        }, ms),
      );
    }, firstWalk.current ? WALK_DELAY_MS : 0);
    firstWalk.current = false;

    return () => {
      clearTimeout(start);
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
    };
  }, [target, reduceMotion]);

  return { phase, facingRight, markerRef, railRef };
}

/** While he walks on a screen where the rail scrolls sideways, keep him in the middle of it. */
function follow(rail: HTMLElement, marker: HTMLElement, setFrame: (id: number) => void) {
  const scroller = rail.parentElement;
  if (!scroller || scroller.scrollWidth <= scroller.clientWidth + 4) return;
  const step = () => {
    const box = marker.getBoundingClientRect();
    const view = scroller.getBoundingClientRect();
    const middle = box.left + box.width / 2 - view.left + scroller.scrollLeft;
    scroller.scrollLeft = Math.max(0, middle - scroller.clientWidth / 2);
    setFrame(requestAnimationFrame(step));
  };
  setFrame(requestAnimationFrame(step));
}
