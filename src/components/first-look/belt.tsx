"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import styles from "./belt.module.css";
import type { KindId } from "./kinds";
import { createBelt, PITCH, ROUND } from "./roll";
import { Round } from "./round";
import { sampleKinds, samples } from "./samples";

const LABEL = "Or try one that we made up";

/**
 * A round thing for every kind of place, rolling by on a shelf. Picking one is a quick way to see what a website
 * for a place like that could look like, before typing a name.
 */
export function Belt({
  ready,
  playing,
  picked,
  onPick,
}: {
  /** The page has settled, so it's time to load the picture of them. */
  ready: boolean;
  playing: boolean;
  picked?: KindId;
  onPick: (kind: KindId) => void;
}) {
  const shelf = useRef<HTMLDivElement>(null);
  const belt = useRef<ReturnType<typeof createBelt>>(null);
  /** The one that the arrow keys are on, and the one under the mouse. */
  const [active, setActive] = useState<KindId>(sampleKinds[0]);
  const [pointed, setPointed] = useState<KindId>();
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    belt.current = createBelt(shelf.current!);
    return () => belt.current?.stop();
  }, []);

  useEffect(() => belt.current?.play(playing), [playing]);
  useEffect(() => belt.current?.rest(focused || !!picked), [focused, picked]);
  useEffect(() => {
    if (picked) belt.current?.bring(sampleKinds.indexOf(picked));
  }, [picked]);

  const go = (i: number) => {
    const next = (i + sampleKinds.length) % sampleKinds.length;
    setActive(sampleKinds[next]);
    belt.current?.bring(next);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const at = sampleKinds.indexOf(active);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Enter" || e.key === " ") onPick(active);
    else return;
    e.preventDefault(); // everywhere else, some of these are the computer's keys (see hero.tsx)
  };

  const told = pointed ?? (focused ? active : picked);
  return (
    <div
      className={styles.belt}
      data-ready={ready ? "" : undefined}
      style={{ "--round": `${ROUND}px` } as CSSProperties}
    >
      <p aria-hidden="true">{told ? samples[told].name : LABEL}</p>
      <div
        ref={shelf}
        className={styles.shelf}
        role="listbox"
        tabIndex={ready ? 0 : -1}
        aria-label={LABEL}
        aria-orientation="horizontal"
        aria-activedescendant={`belt-${active}`}
        onMouseDown={(e) => e.preventDefault()} // it's for the keyboard: after a click, the arrow keys are the computer's
        onKeyDown={onKeyDown}
        onFocus={() => {
          setFocused(true);
          setActive(picked ?? sampleKinds[belt.current?.nearest ?? 0]);
        }}
        onBlur={() => setFocused(false)}
      >
        {sampleKinds.map((kind, i) => (
          <div
            key={kind}
            id={`belt-${kind}`}
            role="option"
            aria-selected={kind === picked}
            aria-label={`${samples[kind].short}: ${samples[kind].name}`}
            data-active={kind === active ? "" : undefined}
            style={{ transform: `translateX(${i * PITCH}px)` }}
            onClick={() => {
              setActive(kind);
              onPick(kind);
            }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(kind)}
            onPointerLeave={() => setPointed(undefined)}
          >
            <Round kind={kind} />
          </div>
        ))}
      </div>
    </div>
  );
}
