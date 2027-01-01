import { loadFonts } from "@/lib/canvas";
import type { Design } from "../designs";
import { fontOf } from "../faces";
import type { Beat, Box, Point, Room, Scene } from "./kit";

/* What a design needs wherever it runs: its code and letters, the room it has, and a hand to follow. */

/** Fetches a design and its letters, and gives it the name. */
export async function cast({ face, more = [], load }: Design, name: string): Promise<Scene> {
  const letters = [face, ...more].map((id) => fontOf(id, 100));
  const [{ default: make }] = await Promise.all([load(), loadFonts(letters)]);
  return make({ name, font: (size, id = face) => fontOf(id, size) });
}

/** The room in a picture of this size, with a menu that ends at `menu` and the sentence and buttons at `words`. */
export function roomFor(w: number, h: number, menu: number, words: Box, scale: number, effort = 1): Room {
  const side = w > 820 ? w * 0.044 : 20;
  const gap = Math.min(w, h) * 0.028;
  // Even in a window that has hardly any room, there has to be something to draw in.
  const free = { x: side, y: menu, w: Math.max(120, w - side * 2), h: Math.max(80, words.y - gap - menu) };
  return { w, h, free, words, scale, effort, narrow: w < h * 0.95 };
}

/** Seconds after the last touch before the hand goes for a stroll. */
const PATIENCE = 1.4;

/** Keeps the time, and the hand: it follows the mouse or a finger, and strolls over the name when there isn't one. */
export function createHand({ free }: Room) {
  const hand = { x: free.x + free.w / 2, y: free.y + free.h / 2, vx: 0, vy: 0, here: false, down: false };
  const beat: Beat = { now: 0, dt: 0, hand };
  const pointer = { x: 0, y: 0, here: false, left: -Infinity };
  let spot: Point | undefined;
  return {
    beat,
    /** The pointer is here. A finger lands without having crossed the picture, so then the hand jumps. */
    follow(x: number, y: number, jump = false) {
      Object.assign(pointer, { x, y, here: true });
      if (jump) Object.assign(hand, { x, y, vx: 0, vy: 0 });
    },
    leave() {
      if (pointer.here) pointer.left = beat.now;
      pointer.here = hand.down = false;
    },
    /** From now on it waits here instead of strolling. */
    rest(at?: Point) {
      spot = at;
    },
    /** Moves it all on by `dt` seconds. */
    move(dt: number, { free }: Room) {
      beat.dt = dt;
      beat.now += dt;
      hand.here = pointer.here || beat.now - pointer.left < PATIENCE;
      const t = beat.now * 0.62;
      const to = hand.here
        ? pointer
        : (spot ?? {
            x: free.x + free.w * (0.5 + 0.43 * Math.sin(t)),
            y: free.y + free.h * (0.5 + 0.4 * Math.sin(t * 1.7 + 0.6)),
          });
      const near = 1 - Math.exp(-dt * (hand.here ? 26 : 3));
      const [x, y] = [(to.x - hand.x) * near, (to.y - hand.y) * near];
      hand.x += x;
      hand.y += y;
      const calm = Math.min(1, dt * 18);
      hand.vx += (x / dt - hand.vx) * calm;
      hand.vy += (y / dt - hand.vy) * calm;
      return beat;
    },
  };
}
