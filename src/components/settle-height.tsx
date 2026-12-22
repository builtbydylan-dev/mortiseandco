import { flushSync } from "react-dom";
import { canDraw } from "@/lib/can-draw";

/*
 * Sections with 3D in them stay in the window while the page scrolls, so they're several screens tall.
 * Without 3D they are only as tall as what's in them. Both parts here keep that from moving the page around.
 * `data-flat` on the section says there's no 3D.
 */

/**
 * Whether there's 3D is settled once the page is running, unless the page won't start at its top (a link to a
 * section, a reload): then this does it before anything is drawn, or the browser would scroll to where things
 * were. Goes first in the section, which needs suppressHydrationWarning.
 */
export function SettleHeight() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"} // it only runs in the page's HTML
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

const script = `(function (section, canDraw) {
  var visit = performance.getEntriesByType("navigation")[0];
  if ((location.hash || (visit && visit.type !== "navigate")) && !canDraw()) section.setAttribute("data-flat", "");
})(document.currentScript.parentElement, ${canDraw})`;

/**
 * Runs `makeFlat` (which sets data-flat) and keeps what the visitor is looking at where it is: the next
 * section once it's on the screen, the stage until then.
 */
export function flatten(stage: HTMLElement, makeFlat: () => void) {
  const section = stage.parentElement as HTMLElement;
  const height = section.offsetHeight;
  const next = section.nextElementSibling;
  const seen = next && next.getBoundingClientRect().top < window.innerHeight ? next : stage;
  const before = seen.getBoundingClientRect().top;
  flushSync(makeFlat);
  if (section.offsetHeight === height) return;
  window.scrollBy({ top: seen.getBoundingClientRect().top - before, behavior: "instant" });
  // They were on their way to a section, by a link: carry on from here.
  if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
}
