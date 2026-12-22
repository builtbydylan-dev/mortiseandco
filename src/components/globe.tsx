"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useComputer } from "./computer/provider";
import { playSound } from "./computer/sound";
import { LogoMark } from "./ui";

/** Every fifth card is one of these instead of a site. The same facts are in the text around the globe. */
const brandCards = (price: string): ReactNode[] => [
  <span key="name" className="absolute inset-0 flex items-center justify-center gap-[5cqw] bg-[#4a2f1f]">
    <LogoMark tone="dark" className="size-[25cqw]" />
    <span className="font-serif text-[13.5cqw] leading-[1.05] font-medium text-cream">
      Mortise
      <br />
      <em className="font-normal text-brass-light">&amp; Co.</em>
    </span>
  </span>,
  <span key="price" className="absolute inset-0 flex flex-col items-center justify-center bg-honey text-walnut">
    <span className="font-serif text-[30cqw] leading-none tracking-[-0.03em]">{price}</span>
    <span className="mt-[2cqw] text-[6cqw] leading-none font-medium">one-page websites</span>
  </span>,
  <span key="tagline" className="absolute inset-0 grid place-items-center bg-rose font-serif text-[18cqw] text-cream italic">
    Built right.
  </span>,
  <span
    key="place"
    className="absolute inset-0 flex flex-col items-center justify-center bg-cream font-serif text-[12.5cqw] leading-[1.15] text-walnut shadow-[inset_0_0_0_2.5cqw_var(--color-cream),inset_0_0_0_3.2cqw_var(--color-line-strong)]"
  >
    Northeast Ohio
    <span className="text-brass-deep italic">&amp; remote</span>
  </span>,
];

const CARDS = 20;
const isBrandCard = (i: number) => i % 5 === 2;
const DEGREE = Math.PI / 180;

/** The cards are spread evenly over the globe, on a spiral from top to bottom. */
const places = Array.from({ length: CARDS }, (_, i) => ({
  lat: Math.asin(1 - ((i + 0.5) / CARDS) * 2) / DEGREE,
  lon: (i * 137.508) % 360,
}));

/** The angle between two cards, seen from the middle of the globe. */
function apart(a: (typeof places)[number], b: (typeof places)[number]) {
  const [latA, latB, turn] = [a.lat * DEGREE, b.lat * DEGREE, (a.lon - b.lon) * DEGREE];
  const cos = Math.sin(latA) * Math.sin(latB) + Math.cos(latA) * Math.cos(latB) * Math.cos(turn);
  return Math.acos(Math.min(1, cos)) / DEGREE;
}

/**
 * Which site goes on each card (undefined for brand cards). Every site is on the globe several times,
 * so each card gets the one whose other copies are farthest away.
 */
function deal(count: number) {
  const cards: (number | undefined)[] = [];
  const used = new Array<number>(count).fill(0);
  places.forEach((place, i) => {
    if (isBrandCard(i)) return cards.push(undefined);
    let pick = 0;
    let best = -Infinity;
    for (let s = 0; s < count; s++) {
      const nearest = Math.min(180, ...cards.flatMap((site, j) => (site === s ? apart(place, places[j]) : [])));
      const score = nearest - used[s] * 8; // and none of them much more often than the rest
      if (score > best + 0.01) [pick, best] = [s, score];
    }
    used[pick]++;
    cards.push(pick);
  });
  return cards;
}

/** How the globe leans, which way it faces at first, how far it turns by itself every 1/60 s, and how far it
 * turns per pixel of dragging. All in degrees. */
const LEAN = -12;
const START = -20;
const IDLE = 0.12;
const PULL = 0.35;

/**
 * A globe of cards: our sites, with a few brand cards between them. Drag to spin it, or pick a site to
 * open it in the library.
 */
export function Globe({ price }: { /** For the price card, e.g. "$200". */ price: string }) {
  const { sites, openLibrary } = useComputer();
  const globeRef = useRef<HTMLDivElement>(null);
  const sphereRef = useRef<HTMLDivElement>(null);
  /** How far the pointer moved during the last press, so letting go of the globe doesn't pick a card. */
  const movedRef = useRef(0);

  useEffect(() => {
    const globe = globeRef.current;
    const sphere = sphereRef.current;
    if (!globe || !sphere) return;
    const idle = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : IDLE;

    const angle = { x: LEAN, y: START };
    const speed = { x: 0, y: idle };
    let hand: { x: number; y: number } | undefined;
    /** A card being brought round to the front, for the keyboard. */
    let goal: { x: number; y: number } | undefined;
    let visible = false;
    let request = 0;
    let last = 0;

    const turn = (now: number) => {
      request = 0;
      const t = Math.min(3, (now - last) / 16.7); // 1 on a 60 Hz display
      last = now;
      if (goal) {
        angle.x += (goal.x - angle.x) * 0.14 * t;
        angle.y += (goal.y - angle.y) * 0.14 * t;
      } else if (!hand) {
        angle.x += (speed.x + (LEAN - angle.x) * 0.01) * t;
        angle.y += speed.y * t;
        speed.x *= 0.94 ** t;
        speed.y += (idle - speed.y) * 0.02 * t;
      }
      sphere.style.transform = `rotateX(${angle.x.toFixed(3)}deg) rotateY(${angle.y.toFixed(3)}deg)`;
      const settling = goal
        ? Math.abs(goal.x - angle.x) + Math.abs(goal.y - angle.y) > 0.05
        : Math.abs(speed.x) + Math.abs(speed.y) > 0.01 || Math.abs(LEAN - angle.x) > 0.1;
      if (visible && settling) request = requestAnimationFrame(turn);
    };
    const wake = () => {
      if (!request) request = requestAnimationFrame(turn);
    };

    const onDown = (e: PointerEvent) => {
      movedRef.current = 0;
      if (e.button !== 0) return;
      hand = { x: e.clientX, y: e.clientY };
      goal = undefined;
      globe.setAttribute("data-held", "");
    };
    const onMove = (e: PointerEvent) => {
      if (!hand) return;
      const dx = e.clientX - hand.x;
      const dy = e.clientY - hand.y;
      hand = { x: e.clientX, y: e.clientY };
      movedRef.current += Math.abs(dx) + Math.abs(dy);
      speed.x = -dy * PULL;
      speed.y = dx * PULL;
      angle.x = Math.min(60, Math.max(-60, angle.x + speed.x));
      angle.y += speed.y;
      wake();
    };
    const onUp = () => {
      if (!hand) return;
      hand = undefined;
      globe.removeAttribute("data-held");
      wake();
    };
    // Tabbing to a card brings it round to the front, the short way.
    const onFocus = (e: FocusEvent) => {
      const card = e.target as HTMLElement;
      if (!card.matches(":focus-visible")) return;
      const { lat, lon } = places[Number(card.dataset.card)];
      const turns = Math.round((angle.y + lon) / 360) * 360;
      goal = { x: -lat, y: turns - lon };
      wake();
    };
    const onBlur = () => {
      goal = undefined;
      wake();
    };

    globe.addEventListener("pointerdown", onDown);
    globe.addEventListener("focusin", onFocus);
    globe.addEventListener("focusout", onBlur);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    inView.observe(globe);
    return () => {
      inView.disconnect();
      onUp();
      globe.removeEventListener("pointerdown", onDown);
      globe.removeEventListener("focusin", onFocus);
      globe.removeEventListener("focusout", onBlur);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      cancelAnimationFrame(request);
    };
  }, []);

  const brand = brandCards(price);
  const cards = deal(sites.length);
  // The keyboard and screen readers get one copy of each site: the one closest to the globe's middle.
  const middle = (i: number) => Math.abs(places[i].lat);
  const isMain = (i: number) => cards.every((site, j) => site !== cards[i] || middle(i) <= middle(j) + (j < i ? -0.01 : 0.01));

  return (
    <div ref={globeRef} className="globe">
      <div ref={sphereRef} className="globe-sphere" style={{ transform: `rotateX(${LEAN}deg) rotateY(${START}deg)` }}>
        {places.map(({ lat, lon }, i) => {
          const style = { "--lat": `${lat.toFixed(2)}deg`, "--lon": `${lon.toFixed(2)}deg` } as CSSProperties;
          const index = cards[i];
          if (index === undefined) {
            return (
              <div key={i} aria-hidden="true" className="globe-card" style={style}>
                {brand[(i - 2) / 5]}
              </div>
            );
          }
          const copy = !isMain(i);
          return (
            <button
              key={i}
              type="button"
              data-card={i}
              className="globe-card"
              style={style}
              tabIndex={copy ? -1 : undefined}
              aria-hidden={copy || undefined}
              aria-label={`Open ${sites[index].name} in the library`}
              onClick={() => {
                if (movedRef.current > 6) return;
                playSound("enter");
                openLibrary(index);
              }}
            >
              <Image
                src={sites[index].image}
                alt=""
                fill
                sizes="132px"
                draggable={false}
                className="object-cover object-top"
              />
            </button>
          );
        })}
      </div>
      <p className="absolute inset-x-0 -bottom-1.5 text-center font-mono text-[12px] leading-none font-medium text-muted">
        Drag to spin · Pick a site to open it
      </p>
    </div>
  );
}
