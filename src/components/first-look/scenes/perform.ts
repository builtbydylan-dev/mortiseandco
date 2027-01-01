import { smooth } from "@/lib/ease";
import { createPace } from "@/lib/pace";
import type { Design } from "../designs";
import type { Tune } from "../tune";
import { cast, createHand, roomFor } from "./actor";
import type { Box, Room } from "./kit";
import { airier, createFrame, createNight, moods } from "./mood";

/** The most pixels to draw. More than this and a design stops being smooth before it gets any sharper. */
const ENOUGH = 3.2e6;

export type Performance = {
  /** Presses the design's own button. */
  play(): void;
  /** Goes on the way somebody set it. */
  tune(tune: Tune): void;
  stop(): void;
};

type Props = {
  design: Design;
  name: string;
  tune: Tune;
  /** Calls it off. */
  signal: AbortSignal;
  /** The design's own button says something else from now on. */
  say: (label: string) => void;
};

/**
 * Runs a design at the top of a page (`top`), behind its menu and its words. Resolves to nothing if it was called
 * off before it could start.
 */
export async function perform(
  canvas: HTMLCanvasElement,
  top: HTMLElement,
  { design, name, tune, signal, say }: Props,
): Promise<Performance | undefined> {
  const scene = await cast(design, name, tune);
  if (signal.aborted) return;

  const pen = canvas.getContext("2d")!;
  /** Visitors who prefer less motion get a picture that only changes when they touch it. */
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tooSlow = createPace();
  let sharpness = 2;
  /** Phones have plenty of dots and less to work them out with. */
  let effort = window.matchMedia("(pointer: coarse)").matches ? 0.75 : 1;
  let mood = moods[tune.energy];
  const night = createNight();
  let dark = tune.dark ? 1 : 0;
  /** Where the website's menu ends. */
  let under = 0;
  let room = measure();
  const hand = createHand(room);
  const frame = createFrame(canvas);
  /** The picture as it was before somebody changed it, while it makes way for the new one. */
  let before: HTMLCanvasElement | undefined;
  let gone = 1;
  /** How long nothing has happened. */
  let quiet = 0;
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
    under = menu.y + menu.h;
    const scale = Math.min(window.devicePixelRatio || 1, sharpness, Math.sqrt(ENOUGH / (w * h)));
    const all = roomFor(w, h, under, part("words"), scale, effort);
    return airier(all, mood, design.words === "left" && !all.narrow ? "left" : "middle");
  }

  function fit(next: Room) {
    if (!next.w || !next.h) return; // it's on a page that's put away for now
    room = next;
    canvas.width = Math.round(room.w * room.scale);
    canvas.height = Math.round(room.h * room.scale);
    night.fit(room, under);
    scene.fit(room);
    if (still) settle();
    else paint();
  }

  function refit() {
    const next = measure();
    if (next.w !== room.w || next.h !== room.h || next.scale !== room.scale) fit(next);
  }

  /* ---------- time ---------- */

  const move = (dt: number) => {
    // Every design arrives at its own speed, and then goes as fast as somebody set it.
    const settled = still ? 0 : smooth((hand.beat.now - 2) / 2);
    scene.step(hand.move(dt, room, 1 + (mood.pace - 1) * settled));
  };

  function paint() {
    pen.setTransform(room.scale, 0, 0, room.scale, 0, 0);
    scene.draw(pen);
    night.draw(pen, room, dark, still ? undefined : hand.beat.hand);
    if (!before) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1 - gone;
    pen.drawImage(before, 0, 0, canvas.width, canvas.height);
    pen.globalAlpha = 1;
  }

  /** Lets everything come to rest and draws that. */
  function settle() {
    hand.rest(scene.rest?.());
    for (let i = 0, calm = 0; i < 300 || (calm < 90 && i < 1500); i++) {
      move(1 / 60);
      calm = scene.busy?.() ? 0 : calm + 1;
    }
    frame.settle(mood, room);
    paint();
  }

  function play() {
    const next = scene.play?.();
    if (next) say(next);
    quiet = 0;
    if (still) settle();
    else if (mood.lean) frame.push();
  }

  function tick(now: number) {
    request = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (dt <= 0) return;
    if (tooSlow(now) && room.scale > 0.7) {
      sharpness = room.scale * 0.75;
      effort *= 0.75;
      refit();
    }
    move(dt);
    frame.move(dt, mood, hand.beat.hand, room);
    dark += ((wanted.dark ? 1 : 0) - dark) * Math.min(1, dt * 7);
    if (before && (gone += dt * 3.4) >= 1) before = undefined;
    quiet = hand.beat.hand.here || scene.busy?.() ? 0 : quiet + dt;
    if (quiet > mood.patience) play();
    paint();
  }

  /* ---------- hands ---------- */

  const at = (e: PointerEvent) => {
    const { left, top: up } = top.getBoundingClientRect();
    return frame.inside(e.clientX - left, e.clientY - up, room);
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
      else if (mood.lean) frame.push();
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

  /* ---------- on the desk ---------- */

  let wanted = tune;
  async function dress(next: Tune) {
    wanted = next;
    await scene.dress(next); // its letters may have to be fetched
    if (wanted !== next || signal.aborted) return;
    if (!still) {
      before = document.createElement("canvas");
      [before.width, before.height] = [canvas.width, canvas.height];
      before.getContext("2d")!.drawImage(canvas, 0, 0);
      gone = 0;
    }
    mood = moods[next.energy];
    if (still) dark = next.dark ? 1 : 0;
    quiet = 0;
    fit(measure());
  }

  /* ---------- on and off ---------- */

  frame.settle(mood, room);
  fit(room);
  const size = new ResizeObserver(refit);
  size.observe(top);
  const inView = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request);
    if (!entry.isIntersecting || still) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  });
  inView.observe(top);

  return {
    play,
    tune: dress,
    stop() {
      cancelAnimationFrame(request);
      size.disconnect();
      inView.disconnect();
      for (const [type, listener] of Object.entries(events)) top.removeEventListener(type, listener as EventListener);
      window.removeEventListener("keydown", onKey);
    },
  };
}
