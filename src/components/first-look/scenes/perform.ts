import { createPace } from "@/lib/pace";
import type { Design } from "../designs";
import { cast, createHand, roomFor } from "./actor";
import type { Box, Room } from "./kit";

/** The most pixels to draw. More than this and a design stops being smooth before it gets any sharper. */
const ENOUGH = 3.2e6;

export type Performance = {
  /** Presses the design's own button. Returns what it says next, if that changes. */
  play(): string | void;
  stop(): void;
};

/**
 * Runs a design at the top of a page (`top`), behind its menu and its words. Resolves to nothing if it was called
 * off before it could start.
 */
export async function perform(
  canvas: HTMLCanvasElement,
  top: HTMLElement,
  design: Design,
  name: string,
  signal: AbortSignal,
): Promise<Performance | undefined> {
  const scene = await cast(design, name);
  if (signal.aborted) return;

  const pen = canvas.getContext("2d")!;
  /** Visitors who prefer less motion get a picture that only changes when they touch it. */
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tooSlow = createPace();
  let sharpness = 2;
  /** Phones have plenty of dots and less to work them out with. */
  let effort = window.matchMedia("(pointer: coarse)").matches ? 0.75 : 1;
  let room = measure();
  const hand = createHand(room);
  let request = 0;
  let last = 0;

  /* ---------- size ---------- */

  function measure() {
    const [w, h] = [top.clientWidth, top.clientHeight];
    const around = top.getBoundingClientRect();
    const part = (which: string): Box => {
      const box = top.querySelector(`[data-part="${which}"]`)!.getBoundingClientRect();
      return { x: box.left - around.left, y: box.top - around.top, w: box.width, h: box.height };
    };
    const menu = part("menu");
    const scale = Math.min(window.devicePixelRatio || 1, sharpness, Math.sqrt(ENOUGH / (w * h)));
    return roomFor(w, h, menu.y + menu.h, part("words"), scale, effort);
  }

  function fit(next: Room) {
    if (!next.w || !next.h) return; // it's on a page that's put away for now
    room = next;
    canvas.width = Math.round(room.w * room.scale);
    canvas.height = Math.round(room.h * room.scale);
    scene.fit(room);
    if (still) settle();
    else paint();
  }

  function refit() {
    const next = measure();
    if (next.w !== room.w || next.h !== room.h || next.scale !== room.scale) fit(next);
  }

  /* ---------- time ---------- */

  const move = (dt: number) => scene.step(hand.move(dt, room));

  function paint() {
    pen.setTransform(room.scale, 0, 0, room.scale, 0, 0);
    scene.draw(pen);
  }

  /** Lets everything come to rest and draws that. */
  function settle() {
    hand.rest(scene.rest?.());
    for (let i = 0, calm = 0; i < 300 || (calm < 90 && i < 1500); i++) {
      move(1 / 60);
      calm = scene.busy?.() ? 0 : calm + 1;
    }
    paint();
  }

  function frame(now: number) {
    request = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (dt <= 0) return;
    if (tooSlow(now) && room.scale > 0.7) {
      sharpness = room.scale * 0.75;
      effort *= 0.75;
      refit();
    }
    move(dt);
    paint();
  }

  /* ---------- hands ---------- */

  const at = (e: PointerEvent) => {
    const { left, top: up } = top.getBoundingClientRect();
    return [e.clientX - left, e.clientY - up] as const;
  };
  const onButton = (e: PointerEvent) => e.target instanceof Element && e.target.closest("button, a");
  let pressed: readonly [x: number, y: number] | undefined;
  const leave = () => {
    pressed = undefined;
    hand.leave();
  };
  const events = {
    pointermove: (e: PointerEvent) => hand.follow(...at(e)),
    pointerdown: (e: PointerEvent) => {
      if (!e.isPrimary || onButton(e)) return;
      pressed = at(e);
      hand.follow(...pressed, e.pointerType !== "mouse");
      hand.beat.hand.down = true;
    },
    pointerup: (e: PointerEvent) => {
      if (!e.isPrimary) return;
      const [x, y] = at(e);
      const tapped = pressed && Math.hypot(x - pressed[0], y - pressed[1]) < 10;
      pressed = undefined;
      hand.beat.hand.down = false;
      if (e.pointerType !== "mouse") leave();
      if (!tapped) return;
      scene.tap?.(x, y);
      if (still) settle();
    },
    pointerleave: leave,
    pointercancel: leave,
  };
  for (const [type, listener] of Object.entries(events)) top.addEventListener(type, listener as EventListener);
  const onKey = (e: KeyboardEvent) => {
    const typing = e.target instanceof Element && e.target.closest("input, textarea, select, dialog");
    if (e.key.length !== 1 || e.key === " " || e.ctrlKey || e.metaKey || e.altKey || typing) return;
    scene.key?.(e.key);
    if (still) settle();
  };
  if (scene.key) window.addEventListener("keydown", onKey);

  /* ---------- on and off ---------- */

  fit(room);
  const size = new ResizeObserver(refit);
  size.observe(top);
  const inView = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request);
    if (!entry.isIntersecting || still) return;
    last = performance.now();
    request = requestAnimationFrame(frame);
  });
  inView.observe(top);

  return {
    play() {
      const next = scene.play?.();
      if (still) settle();
      return next;
    },
    stop() {
      cancelAnimationFrame(request);
      size.disconnect();
      inView.disconnect();
      for (const [type, listener] of Object.entries(events)) top.removeEventListener(type, listener as EventListener);
      window.removeEventListener("keydown", onKey);
    },
  };
}
