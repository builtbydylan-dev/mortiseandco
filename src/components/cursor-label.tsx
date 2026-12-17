"use client";

import { useEffect, useRef } from "react";

/**
 * A round label ("View") that follows the pointer over anything marked `data-cursor="View"`,
 * such as project screenshots. Only with a mouse, and only when motion is welcome.
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const query = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!el || !query.matches) return;

    // Where the pointer is, and where the label is (it eases after the pointer).
    let px = -200;
    let py = -200;
    let lx = px;
    let ly = py;
    let frame = 0;
    let label: string | null = null;

    const draw = () => {
      lx += (px - lx) * 0.22;
      ly += (py - ly) * 0.22;
      el.style.translate = `${lx.toFixed(1)}px ${ly.toFixed(1)}px`;
      frame = Math.abs(px - lx) + Math.abs(py - ly) > 0.3 ? requestAnimationFrame(draw) : 0;
    };

    /** Show the label for whatever is under the pointer now. */
    const check = (target: Element | null) => {
      const next = target?.closest("[data-cursor]")?.getAttribute("data-cursor") ?? null;
      if (next === label) return;
      if (next && !label) {
        // Appear right at the pointer instead of sliding in from where it was last.
        lx = px;
        ly = py;
        el.style.translate = `${lx}px ${ly}px`;
      }
      label = next;
      if (next) el.textContent = next;
      el.toggleAttribute("data-show", !!next);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      check(e.target as Element);
      if (!frame) frame = requestAnimationFrame(draw);
    };
    // Content can move under a still pointer (the pinned work gallery slides sideways as you scroll).
    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame || px < 0) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        check(document.elementFromPoint(px, py));
      });
    };
    const onLeave = () => check(null);

    document.documentElement.setAttribute("data-cursor-label", "");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      document.documentElement.removeAttribute("data-cursor-label");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="cursor-label" />;
}
