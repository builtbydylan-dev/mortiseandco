"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { NavLink } from "../nav-link";
import { ArrowRight, buttonClass } from "../ui";
import { fontNames } from "@/lib/canvas";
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
 * through them. Picking one opens the live website in a new tab, so the library is still here afterwards.
 *
 * What you see is drawn on a canvas. What you click is a real link lying over it, always to the site
 * under the mouse or the finger. The keyboard and screen readers get a list with a link for every site.
 */
export function Library({
  sites,
  open,
  start,
  onClose,
}: {
  sites: Site[];
  open: boolean;
  /** The site it opens at. */
  start: number;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<LibraryScreen>(null);
  const draggedRef = useRef(false);
  /** The site at the top of the screen, which the case study button and the Enter key go with. */
  const [current, setCurrent] = useState(start);
  /** The site under the mouse or the finger. */
  const [aimed, setAimed] = useState(start);

  useEffect(() => {
    const dialog = dialogRef.current;
    const list = listRef.current;
    const frame = frameRef.current;
    if (!open || !dialog || !list || !frame) return;

    const links = list.querySelectorAll("a");
    dialog.showModal();
    const screen = createLibraryScreen({
      frame,
      sites,
      fonts: fontNames(),
      start,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onCurrent: (index) => {
        setCurrent(index);
        // The keyboard's place goes along, so Enter always opens the site at the top.
        if (list.contains(document.activeElement)) links[index].focus({ preventScroll: true });
      },
      onAim: setAimed,
    });
    screenRef.current = screen;
    links[start].focus({ preventScroll: true });
    screen.keyboard(links[start].matches(":focus-visible"));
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

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = steps[e.key];
    if (step) screenRef.current?.step(step);
    else if (e.key !== "Enter" || !e.repeat) return; // holding Enter down opens a site once, not over and over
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
      <ul ref={listRef} aria-label="Our work" className="sr-only">
        {sites.map((s, i) => (
          <li key={s.slug}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              tabIndex={i === current ? 0 : -1}
              onFocus={(e) => {
                screenRef.current?.keyboard(e.currentTarget.matches(":focus-visible"));
                screenRef.current?.show(i);
              }}
              onBlur={() => screenRef.current?.keyboard(false)}
              onClick={() => playSound("enter")}
            >
              {s.name}, {s.kind}, {s.year} (opens in a new tab)
            </a>
          </li>
        ))}
      </ul>
      <a
        href={sites[aimed].url}
        target="_blank"
        rel="noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        draggable={false}
        className="library-screen"
        onMouseDown={(e) => e.preventDefault()} // the keyboard keeps its place
        onPointerDown={(e) => {
          screenRef.current?.point(e.clientX, e.clientY);
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          screenRef.current?.grab(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => screenRef.current?.point(e.clientX, e.clientY)}
        onPointerUp={() => {
          draggedRef.current = screenRef.current?.drop() ?? false;
        }}
        onPointerCancel={() => screenRef.current?.drop()}
        onPointerLeave={() => screenRef.current?.leave()}
        onClick={(e) => {
          if (draggedRef.current) e.preventDefault();
          else playSound("enter");
        }}
      >
        <div ref={frameRef} className="size-full [&>canvas]:block [&>canvas]:size-full" />
      </a>

      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/85 to-transparent pt-3.5 pb-10 text-[14px] font-medium text-line-strong">
        <div className="site-wrap flex items-center justify-between gap-3 whitespace-nowrap">
          <p>
            <span className="max-[359px]:hidden">Library · </span>
            <span className="tabular-nums">{twoDigits(current + 1)}</span> / {twoDigits(sites.length)}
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
        <span className="pointer-coarse:hidden">Scroll, drag or use the arrow keys · Click a site to visit it</span>
        <span className="hidden pointer-coarse:inline">Drag to browse · Tap a site to visit it</span>
      </p>
    </dialog>
  );
}
