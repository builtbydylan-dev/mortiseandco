/** The change that's spreading over the page right now. */
let moving: ViewTransition | undefined;

/** Cuts short whatever is still spreading, and resolves once the page is ready for the next change. */
export async function settle() {
  moving?.skipTransition();
  await moving?.finished.catch(() => {});
}

/** Makes a change to the whole page that spreads from `from` in a circle, where the browser can do that. */
export async function spread(change: () => Promise<void>, from: Element) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  // If the page is still gliding to where it's going, it stops here. It would go on in the middle of the change.
  window.scrollTo({ top: scrollY, behavior: "instant" });
  const { left, top, width, height } = from.getBoundingClientRect();
  const [x, y] = [left + width / 2, top + height / 2];
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const page = document.documentElement;
  page.dataset.dressing = ""; // see globals.css
  moving = document.startViewTransition(change);
  const circle = moving.ready.then(
    () =>
      page.animate(
        { clipPath: [0, far].map((r) => `circle(${r}px at ${x}px ${y}px)`) },
        {
          duration: 800,
          easing: "cubic-bezier(0.5, 0, 0.15, 1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    () => undefined, // it was cut short before it began
  );
  await moving.finished.catch(() => {});
  (await circle)?.cancel();
  moving = undefined;
  delete page.dataset.dressing;
}
