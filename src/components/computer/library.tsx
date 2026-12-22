"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { NavLink } from "../nav-link";
import { ArrowRight, buttonClass } from "../ui";
import { pageFonts } from "./draw";
import { createLibraryScreen, type LibraryScreen } from "./library-screen";
import type { Site } from "./sites";
import { playSound } from "./sound";

const steps: Record<string, number | undefined> = {
  ArrowDown: 1,
  ArrowRight: 1,
  PageDown: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
  PageUp: -1,
};

const twoDigits = (n: number) => String(n).padStart(2, "0");

/**
 * All our sites on one big old monitor, over the whole page. Scroll, drag or use the arrow keys to go
 * through them, and pick one (`onPick`).
 */
export function Library({
  sites,
  open,
  start,
  picking,
  onClose,
  onPick,
}: {
  sites: Site[];
  open: boolean;
  /** The site it opens at. */
  start: number;
  /** What picking a site does, for the hint at the bottom. */
  picking: string;
  onClose: () => void;
  onPick: (index: number) => void;
}) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<LibraryScreen>(null);
  /** The site at the top of the screen, which the case study button and the Enter key go with. */
  const [current, setCurrent] = useState(start);

  useEffect(() => {
    const dialog = dialogRef.current;
    const list = listRef.current;
    const frame = frameRef.current;
    if (!open || !dialog || !list || !frame) return;

    dialog.showModal();
    list.focus({ preventScroll: true });
    const screen = createLibraryScreen({
      frame,
      sites,
      fonts: pageFonts(),
      start,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onCurrent: setCurrent,
    });
    screenRef.current = screen;
    // React listens to the wheel passively, which wouldn't let us keep the page from scrolling along.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // zooming
      e.preventDefault();
      screen.scroll(e.deltaMode ? e.deltaY * 30 : e.deltaY);
    };
    dialog.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      dialog.removeEventListener("wheel", onWheel);
      screen.close();
      screenRef.current = null;
      dialog.close();
    };
  }, [open, start, sites]);

  const pick = (index: number) => {
    playSound("enter");
    onPick(index);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const onList = e.target === listRef.current;
    const step = steps[e.key];
    if (step) screenRef.current?.step(step);
    else if (onList && (e.key === "Enter" || e.key === " ")) {
      if (!e.repeat) pick(current);
    } else return;
    e.preventDefault();
  };

  const site = sites[current] ?? sites[0];
  return (
    <dialog
      ref={dialogRef}
      aria-label="Library of our work"
      className="library"
      onClose={(e) => !e.currentTarget.open && onClose()}
      onKeyDown={onKeyDown}
    >
      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label={`Our work. ${picking}.`}
        aria-activedescendant={`${id}-${current}`}
        className="library-list"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          screenRef.current?.grab(e.clientY);
        }}
        onPointerMove={(e) => screenRef.current?.drag(e.clientY)}
        onPointerUp={() => {
          const index = screenRef.current?.drop();
          if (index !== undefined) pick(index);
        }}
        onPointerCancel={() => screenRef.current?.drop()}
      >
        <div ref={frameRef} aria-hidden="true" className="size-full [&>canvas]:block [&>canvas]:size-full" />
        <div className="sr-only">
          {sites.map((s, i) => (
            <div key={s.slug} id={`${id}-${i}`} role="option" aria-selected={i === current}>
              {s.name}, {s.kind}, {s.year}
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/85 to-transparent pt-3.5 pb-10 text-[14px] font-medium text-line-strong">
        <div className="site-wrap flex items-center justify-between gap-3">
          <p>
            Library · <span className="tabular-nums">{twoDigits(current + 1)}</span> / {twoDigits(sites.length)}
          </p>
          <div className="pointer-events-auto flex gap-2.5">
            <NavLink href={`/work/${site.slug}`} className={buttonClass("light", "", "sm")}>
              <span>
                Case study<span className="sr-only">: {site.name}</span>
              </span>
              <ArrowRight />
            </NavLink>
            <button type="button" className={buttonClass("light", "", "sm")} onClick={onClose}>
              <span>
                Close<span className="pointer-coarse:hidden"> · Esc</span>
              </span>
            </button>
          </div>
        </div>
      </div>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-4 pt-10 pb-4 text-center text-[13px] text-cream-muted">
        <span className="pointer-coarse:hidden">Scroll, drag or use the arrow keys</span>
        <span className="hidden pointer-coarse:inline">Drag to browse</span> · {picking}
      </p>
    </dialog>
  );
}
