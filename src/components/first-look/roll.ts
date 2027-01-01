import { clamp } from "@/lib/ease";

/*
 * Moves the round things along their shelf (see belt.tsx). They come in on the right and go out on the left, and
 * roll as far as they go, so each one stands upright right in the middle. A hand can push them along, and one
 * that's asked for comes into view.
 */

/** The size of a round thing and from one to the next, in pixels. */
export const ROUND = 44;
export const PITCH = 54;
/** Pixels a second, when nobody touches them. */
const PACE = 24;
/** The fastest that a push can send them off. */
const FASTEST = 1800;
/** How far a finger moves before it's a push and not a tap. */
const SLIP = 7;
/** The shelf fades out at its ends: how much of it isn't clearly in view. */
const ENDS = 40;

const wrap = (n: number, around: number) => ((n % around) + around) % around;

export function createBelt(root: HTMLElement) {
  const things = Array.from(root.children, (thing) => ({
    thing: thing as HTMLElement,
    round: thing.firstElementChild as HTMLElement,
    away: false,
  }));
  const total = things.length * PITCH;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = root.clientWidth;
  /** How far they have moved, how fast that goes, and where it should end, if somebody asked for one. */
  let at = -PITCH / 2;
  let speed = 0;
  let to: number | undefined;
  /** A hand has hold of them: where it took them, where they were, and whether it's pushing. */
  let held: { x: number; from: number; pushing: boolean } | undefined;
  /** When it last moved, and whether a click still has to come from a push that's over. */
  let moved = 0;
  let pushed = false;
  let hovered = false;
  let resting = false;
  let playing = true;
  let request = 0;
  let last = 0;

  const middle = () => (width - ROUND) / 2;
  /** Whether they're rolling by themselves. */
  const rolling = () => playing && !resting && !hovered && !still;

  function draw() {
    things.forEach((it, i) => {
      const x = wrap(i * PITCH - at + PITCH, total) - PITCH;
      const away = x > width;
      if (away && it.away) return;
      it.away = away;
      it.thing.style.transform = `translateX(${x.toFixed(2)}px)`;
      it.round.style.rotate = `${((x - middle()) / (ROUND / 2)).toFixed(3)}rad`;
    });
  }

  function frame(now: number) {
    request = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (to !== undefined) {
      at += (to - at) * (1 - Math.exp(-dt * 7));
      if (Math.abs(to - at) < 0.3) [at, to] = [to, undefined];
    } else if (!held) {
      const usual = rolling() ? PACE : 0;
      speed += (usual - speed) * (1 - Math.exp(-dt * (Math.abs(speed) > PACE * 2 ? 2.2 : 5)));
      at += speed * dt;
    }
    draw();
    if (held || to !== undefined || rolling() || Math.abs(speed) > 0.5) wake();
  }
  function wake() {
    if (request) return;
    last = Math.max(last, performance.now() - 50); // it may have been a while
    request = requestAnimationFrame(frame);
  }

  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button) return;
    held = { x: e.clientX, from: at, pushing: false };
    [to, speed, moved, pushed] = [undefined, 0, e.timeStamp, false];
  };
  const onMove = (e: PointerEvent) => {
    if (!held || !e.isPrimary) return;
    const far = e.clientX - held.x;
    if (!held.pushing) {
      if (Math.abs(far) < SLIP) return;
      held.pushing = true;
      root.setPointerCapture(e.pointerId);
    }
    const next = held.from - far;
    const dt = Math.max(1, e.timeStamp - moved) / 1000;
    speed += (clamp((next - at) / dt, -FASTEST, FASTEST) - speed) * 0.4;
    [at, moved] = [next, e.timeStamp];
    wake();
  };
  const onUp = (e: PointerEvent) => {
    if (!held || !e.isPrimary) return;
    pushed = held.pushing;
    if (e.timeStamp - moved > 90) speed = 0; // it stopped them first
    held = undefined;
    wake();
  };
  /** The click that comes after a push isn't meant for the one under the finger. */
  const onClick = (e: MouseEvent) => {
    if (pushed) e.stopPropagation();
    pushed = false;
  };
  const onEnter = (e: PointerEvent) => {
    hovered = e.pointerType === "mouse";
  };
  const onLeave = () => {
    hovered = false;
    wake();
  };
  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    to = undefined;
    at += e.deltaX;
    wake();
  };

  const seen = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) return wake();
    cancelAnimationFrame(request);
    request = 0;
  });
  const size = new ResizeObserver(() => {
    at += middle(); // whatever is in the middle stays there
    width = root.clientWidth;
    at -= middle();
    draw();
  });

  seen.observe(root);
  size.observe(root);
  const listening = new AbortController();
  const { signal } = listening;
  root.addEventListener("pointerdown", onDown, { signal });
  root.addEventListener("pointermove", onMove, { signal });
  root.addEventListener("pointerup", onUp, { signal });
  root.addEventListener("pointercancel", onUp, { signal });
  root.addEventListener("click", onClick, { signal, capture: true });
  root.addEventListener("pointerenter", onEnter, { signal });
  root.addEventListener("pointerleave", onLeave, { signal });
  root.addEventListener("wheel", onWheel, { signal, passive: false });

  return {
    /** Brings one into view, the short way around, unless it is already. */
    bring(i: number) {
      const x = wrap(i * PITCH - at - middle() + total / 2, total) - total / 2 + middle();
      to = at + x - clamp(x, ENDS, Math.max(ENDS, width - ROUND - ENDS));
      speed = 0;
      if (still) [at, to] = [to, undefined];
      draw();
      wake();
    },
    /** The one closest to the middle. */
    get nearest() {
      return wrap(Math.round((at + middle()) / PITCH), things.length);
    },
    /** Lets them roll by themselves, or keeps them where they are. */
    rest(on: boolean) {
      resting = on;
      wake();
    },
    play(on: boolean) {
      playing = on;
      wake();
    },
    stop() {
      cancelAnimationFrame(request);
      seen.disconnect();
      size.disconnect();
      listening.abort();
    },
  };
}
