"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { designs } from "./designs";
import type { KindId } from "./kinds";
import { perform, type Performance } from "./scenes/perform";
import type { Tune } from "./tune";
import styles from "./look.module.css";

/** The moving picture behind the top of a design, and the button that goes with it. */
export function useScene(kind: KindId, name: string, tune: Tune) {
  const top = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<Performance>(undefined);
  const worn = useRef(tune);
  const [up, setUp] = useState(false);
  const [toy, setToy] = useState(designs[kind].toy);

  const start = useEffectEvent(async (signal: AbortSignal) => {
    worn.current = tune;
    const started = await perform(canvas.current!, top.current!, {
      design: designs[kind],
      name,
      tune,
      signal,
      say: setToy,
    });
    if (!started) return;
    show.current?.stop();
    show.current = started;
    if (worn.current !== tune) started.tune(worn.current); // it was set again in the meantime
    setToy(designs[kind].toy);
    setUp(true);
  });

  useEffect(() => {
    const over = new AbortController();
    // Somebody may still be typing the name.
    const timer = setTimeout(() => void start(over.signal), show.current ? 250 : 0);
    return () => {
      clearTimeout(timer);
      over.abort();
    };
  }, [kind, name]);

  // The same picture goes on in other colors. Somebody may still be sliding.
  useEffect(() => {
    if (worn.current === tune) return;
    const timer = setTimeout(() => {
      worn.current = tune;
      show.current?.tune(tune);
    }, 70);
    return () => clearTimeout(timer);
  }, [tune]);

  useEffect(
    () => () => {
      show.current?.stop();
      show.current = undefined;
    },
    [],
  );

  return {
    top,
    toy,
    /** Does what the design does: pours, blooms, comes apart. */
    play: () => show.current?.play(),
    picture: <canvas ref={canvas} aria-hidden="true" className={styles.scene} data-up={up ? "" : undefined} />,
  };
}
