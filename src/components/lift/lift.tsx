"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Mark } from "../marks";
import { Dial } from "./dial";
import { floors, guess, type Place } from "./floors";
import styles from "./lift.module.css";
import { createRide, type Ride } from "./ride";
import sky from "./sky.webp";

type Go = (place: Place, e: { preventDefault: () => void }) => void;

/** A link to a page that the lift goes to. The dial points to it while you're on it. */
function Stop({
  place,
  go,
  point,
  lit,
  children,
}: {
  place: Place;
  go: Go;
  point: (href?: string) => void;
  lit?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={place.href}
      data-lit={lit ? "" : undefined}
      onNavigate={(e) => go(place, e)}
      onPointerEnter={() => point(place.href)}
      onPointerLeave={() => point()}
      onFocus={() => point(place.href)}
      onBlur={() => point()}
    >
      {children}
    </Link>
  );
}

/**
 * The 404 page: a lift that has stopped at a floor that isn't built yet. Its buttons are links to the pages
 * there are, and picking one takes you down to it (see ride.ts). Without 3D, the lift is drawn by the styles,
 * and the buttons are plain links.
 */
export function Lift() {
  const stageRef = useRef<HTMLDivElement>(null);
  const rideRef = useRef<Ride>(undefined);
  const router = useRouter();
  const title = useId();
  const [live, setLive] = useState(false);
  /** The page they most likely wanted, going by the address. */
  const [meant, setMeant] = useState<Place>();
  /** The floor they're pointing at, and the one they've picked. */
  const [near, setNear] = useState<string>();
  const [picked, setPicked] = useState<Place>();

  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    setMeant(guess(window.location.pathname));
    rideRef.current ??= createRide({ root, sky: sky.src, onLive: setLive });
    const ride = rideRef.current;
    ride.start();
    return () => {
      ride.stop();
      setPicked(undefined);
      setNear(undefined);
    };
  }, []);

  /** Sets off for a page. Without 3D, or on a second click, the link just opens it. */
  const go: Go = (place, e) => {
    if (!rideRef.current?.go(() => router.push(place.href))) return;
    e.preventDefault();
    setPicked(place);
  };

  const to = picked?.href ?? near;
  const at = floors.findIndex(({ href }) => href === to || (href !== "/" && to?.startsWith(`${href}/`)));
  const lit = picked?.href ?? meant?.href;

  return (
    <main id="main" className={styles.lift}>
      <div ref={stageRef} className={styles.stage} data-live={live ? "" : undefined}>
        <div aria-hidden="true" className={styles.cabin}>
          <div data-place="ceiling" className={styles.ceiling} />
          <div className={styles.wall} />
          <div className={styles.floor} />
          <div className={styles.frame} />
          <div className={styles.doorway}>
            <span className={styles.leaf} />
            <span className={styles.leaf} />
          </div>
        </div>
        <canvas aria-hidden="true" className={styles.canvas} />
        <div data-place="fixtures" className={styles.fixtures}>
          <div data-place="door" className={styles.door}>
            <div className={styles.words}>
              <h1>
                <span className="sr-only">Page not found. </span>
                This floor isn’t{" "}
                <Mark kind="underline" trigger="load" delay={2400} className="text-rose">
                  built.
                </Mark>
              </h1>
              <p>
                There’s no page at this address.{" "}
                <span role="status">
                  {meant ? (
                    <>
                      Did you mean{" "}
                      <Stop place={meant} go={go} point={setNear}>
                        {meant.name}
                      </Stop>
                      ?
                    </>
                  ) : (
                    "Pick a floor and we’ll take you there."
                  )}
                </span>
              </p>
            </div>
            <p aria-hidden="true" className={styles.arrived}>
              {picked?.name}
            </p>
          </div>
          <Dial at={at < 0 ? undefined : at} />
          <nav aria-labelledby={title} className={styles.side}>
            <div className={styles.plate}>
              <p id={title}>Pick a floor</p>
              <ul>
                {floors.map(({ floor, ...place }) => (
                  <li key={floor}>
                    <Stop place={place} go={go} point={setNear} lit={place.href === lit}>
                      <span aria-hidden="true">{floor}</span>
                      {place.name}
                    </Stop>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </div>
    </main>
  );
}
