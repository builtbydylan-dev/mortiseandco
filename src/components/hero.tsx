"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { site } from "@/content/site";
import { canDraw } from "./computer/can-draw";
import type { Key } from "./computer/model";
import { useComputer } from "./computer/provider";
import { playSound } from "./computer/sound";
import { createStage } from "./computer/stage";
import { buttonClass, RiseWords } from "./ui";

/** Keys on a real keyboard, and the ones on the computer that they press. */
const keyboard: Record<string, Key | undefined> = { ArrowLeft: "left", ArrowRight: "right", Enter: "enter" };

/** Where a key press already means something else. */
const typing = "input, textarea, select, dialog, [contenteditable]";
const clickable = `a, button, summary, ${typing}`;

/**
 * Without 3D the hero is only one screen tall. That is settled once the page is running, unless the page
 * won't start at its top (a link to a section, a reload): then this does it before anything is drawn, or
 * the browser would scroll to where things were.
 */
const settleHeight = `(function (hero, canDraw) {
  var visit = performance.getEntriesByType("navigation")[0];
  if ((location.hash || (visit && visit.type !== "navigate")) && !canDraw()) hero.setAttribute("data-flat", "");
})(document.currentScript.parentElement, ${canDraw})`;

/**
 * The top of the homepage: a computer that flips through our work. It turns to the front as you scroll,
 * then the page moves in through its screen (see computer/stage.ts). It starts as a still picture, and
 * stays one where there's no 3D.
 */
export function Hero({
  price,
  children,
}: {
  /** The lowest price, for the sticker and the ticker, e.g. "$200". */
  price: string;
  /** The still picture of the computer. */
  children: ReactNode;
}) {
  const { sites, stageRef, openLibrary, flat, setFlat } = useComputer();
  const rootRef = useRef<HTMLDivElement>(null);
  /** The 3D is up, and has taken over from the still picture. */
  const [live, setLive] = useState(false);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!stageRef.current) {
      const ticker = [site.name, site.tagline.replace(/\.$/, ""), site.serviceArea, `one-page sites for ${price}`];
      stageRef.current = createStage({
        root,
        sites,
        price,
        ticker: ticker.map((text) => `${text.toLowerCase()}  ·  `).join(""),
        onLive: setLive,
      });
    }
    const stage = stageRef.current;
    stage.start();
    void stage.load().then((loaded) => {
      if (loaded) return;
      // The hero gets shorter. If the visitor has already scrolled, what they're looking at stays where it is:
      // the next section once it's on the screen, the computer until then.
      const hero = root.parentElement as HTMLElement;
      const height = hero.offsetHeight;
      const next = hero.nextElementSibling;
      const seen = next && next.getBoundingClientRect().top < window.innerHeight ? next : root;
      const before = seen.getBoundingClientRect().top;
      flushSync(() => setFlat(true));
      if (hero.offsetHeight === height) return;
      window.scrollBy({ top: seen.getBoundingClientRect().top - before, behavior: "instant" });
      // They were on their way to a section, by a link: carry on from here.
      if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    });
    return () => stage.stop();
  }, [sites, price, stageRef, setFlat]);

  /** Presses one of the computer's keys: ← and → flip through the sites, Enter opens the library. */
  const press = (key: Key) => {
    playSound(key);
    stageRef.current?.press(key, () => openLibrary());
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = keyboard[e.key];
      if (!key || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest(key === "enter" ? clickable : typing)) return;
      const stage = stageRef.current;
      if (!stage?.inReach) return;
      e.preventDefault();
      playSound(key);
      stage.press(key, () => openLibrary());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openLibrary, stageRef]);

  /** A first nudge into the computer. Where the page doesn't move through it, this is a plain link. */
  const explore = (e: MouseEvent) => {
    const root = rootRef.current;
    if (!root?.parentElement || root.parentElement.offsetHeight <= root.offsetHeight) return;
    e.preventDefault();
    window.scrollBy({ top: window.innerHeight * 1.1, behavior: "smooth" });
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="hero"
      data-flat={flat ? "" : undefined}
      suppressHydrationWarning // settleHeight may have set data-flat already
    >
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"} // it only runs in the page's HTML
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: settleHeight }}
      />
      <div ref={rootRef} tabIndex={-1} className="hero-stage" data-live={live ? "" : undefined}>
        <div data-part="picture" className="hero-picture">
          {children}
        </div>
        <canvas
          data-part="computer"
          aria-hidden="true"
          className="hero-canvas"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            e.currentTarget.style.cursor = stageRef.current?.keyAt(e.clientX, e.clientY) ? "pointer" : "";
          }}
          onClick={(e) => {
            const key = stageRef.current?.keyAt(e.clientX, e.clientY);
            if (key) press(key);
          }}
        />
        <canvas data-part="squares" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        <div className="site-wrap pointer-events-none absolute inset-0">
          <div className="relative h-full">
            <p data-part="label" className="hero-side left-0">
              Small businesses, churches &amp; startups
            </p>
            <p data-part="label" className="hero-side right-0 text-right">
              Northeast&nbsp;Ohio &amp;&nbsp;remote
            </p>
            <h1 id="hero-title" data-part="label" className="hero-title display">
              <RiseWords
                text={"Solid websites, built\u00a0right."}
                mark={{ word: "Solid", kind: "underline" }}
                accent={{ word: "built\u00a0right.", className: "italic" }}
              />
            </h1>
            <p data-part="label" className="hero-hint">
              <kbd>←</kbd> <kbd>→</kbd> flip through our work · <kbd>Enter</kbd> opens the library
            </p>
            <div className="hero-actions">
              <a
                data-part="label"
                href="#what-we-do"
                onClick={explore}
                className={buttonClass("light", "pointer-events-auto")}
              >
                Scroll to explore
                <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3">
                  <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </a>
              <button
                data-part="play"
                type="button"
                className="hero-play pointer-events-auto"
                aria-label={playing ? "Pause the computer" : "Play the computer"}
                title={playing ? "Pause the computer" : "Play the computer"}
                onClick={() => {
                  setPlaying(!playing);
                  stageRef.current?.setPlaying(!playing);
                }}
              >
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-4">
                  <path d={playing ? "M4 3h3v10H4zM9 3h3v10H9z" : "M5 2.8v10.4L13.2 8z"} />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
