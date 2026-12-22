"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flatten, SettleHeight } from "../settle-height";
import type { Shape } from "./plan";
import styles from "./rooms.module.css";
import { LENGTH, TAIL } from "./steps";
import { createWalk, type Walk } from "./walk";

/**
 * The top of the About page: a sunny front wall and three rooms behind it, with the page's words written on
 * their walls. Scrolling walks you through (see walk.ts), and the last door opens onto the rest of the page.
 * Without 3D the rooms are pictures, one above the other, with the same words. The rooms themselves (Room, in
 * room.tsx) are the children.
 */
export function Rooms({
  names,
  light,
  photo,
  children,
}: {
  /** What each stop is called in the floor plan, and its id. */
  names: { id: string; name: string }[];
  /** The pictures that hold the light (made by scripts/rooms-light.mjs), and the photo on the wall. */
  light: Record<Shape, string>;
  photo: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const walkRef = useRef<Walk>(undefined);
  const [live, setLive] = useState(false);
  const [flat, setFlat] = useState(false);
  const [stop, setStop] = useState(0);

  const { wide, tall } = light;
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    walkRef.current ??= createWalk({ root, light: { wide, tall }, photo, onLive: setLive, onStop: setStop });
    const walk = walkRef.current;
    walk.start();
    void walk.load().then((loaded) => {
      if (!loaded) flatten(root, () => setFlat(true));
    });
    return () => walk.stop();
  }, [wide, tall, photo]);

  return (
    <section
      aria-labelledby="page-title"
      className={styles.rooms}
      data-header="clear"
      data-flat={flat ? "" : undefined}
      suppressHydrationWarning // SettleHeight may have set data-flat already
      style={{ "--length": LENGTH, "--tail": TAIL } as CSSProperties}
    >
      <SettleHeight />
      <div ref={rootRef} className={styles.stage} data-live={live ? "" : undefined} data-at={stop}>
        <canvas aria-hidden="true" className={styles.canvas} />
        <div data-place="door" className={styles.door} />
        {children}
        <nav aria-label="Rooms" data-place="plan" className={styles.plan}>
          <ol>
            {names.map(({ id, name }, i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={i === stop ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    walkRef.current?.go(i);
                  }}
                >
                  {name}
                </a>
              </li>
            ))}
          </ol>
          <span aria-hidden="true" className={styles.you} />
        </nav>
      </div>
    </section>
  );
}
