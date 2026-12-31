"use client";

import { useEffect, useRef, useState } from "react";
import { designs } from "./designs";
import type { KindId } from "./kinds";
import { perform, type Performance } from "./scenes/perform";
import styles from "./look.module.css";

/** The moving picture behind the top of a design, and the button that goes with it. */
export function useScene(kind: KindId, name: string) {
  const top = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<Performance>(undefined);
  const [up, setUp] = useState(false);
  const [toy, setToy] = useState(designs[kind].toy);

  useEffect(() => {
    const [stage, picture] = [top.current, canvas.current];
    if (!stage || !picture) return;
    const over = new AbortController();
    // Somebody may still be typing the name.
    const timer = setTimeout(
      async () => {
        const started = await perform(picture, stage, designs[kind], name, over.signal);
        if (!started) return;
        show.current?.stop();
        show.current = started;
        setToy(designs[kind].toy);
        setUp(true);
      },
      show.current ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      over.abort();
    };
  }, [kind, name]);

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
    play: () => {
      const next = show.current?.play();
      if (next) setToy(next);
    },
    picture: <canvas ref={canvas} aria-hidden="true" className={styles.scene} data-up={up ? "" : undefined} />,
  };
}
