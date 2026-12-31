import type { Point } from "./kit";

/*
 * Letters made of a single line, for things that can only bend: pipes. Every letter is 10 high, from 0 at the
 * top to 10 at its foot. There are only capitals.
 */

const GLYPHS: Record<string, [width: number, d: string]> = {
  A: [6.4, "M0 10V3.4A3.2 3.4 0 016.4 3.4V10M0 6.2H6.4"],
  B: [5.8, "M0 0V10M0 0H3.2A2.35 2.35 0 013.2 4.7H0M3.2 4.7A2.65 2.65 0 013.2 10H0"],
  C: [6, "M6 2.6A3 2.7 0 000 3V7A3 2.7 0 006 7.4"],
  D: [6, "M0 0V10M0 0H2.6A3.4 3.6 0 016 3.6V6.4A3.4 3.6 0 012.6 10H0"],
  E: [5, "M5 0H0V10H5M0 4.9H4.2"],
  F: [5, "M5 0H0V10M0 4.9H4.2"],
  G: [6.2, "M6 2.5A3 2.7 0 000 3V7A3.1 3 0 006.2 7V5.4H3.7"],
  H: [6, "M0 0V10M6 0V10M0 4.9H6"],
  I: [0, "M0 0V10"],
  J: [4.8, "M4.8 0V7.3A2.4 2.7 0 010 7.3"],
  K: [5.6, "M0 0V10M5.4 0L0 5.6M1.9 3.7L5.6 10"],
  L: [4.8, "M0 0V10H4.8"],
  M: [7.6, "M0 10V0L3.8 5.4L7.6 0V10"],
  N: [6, "M0 10V0L6 10V0"],
  O: [6.2, "M3.1 0A3.1 3.2 0 016.2 3.2V6.8A3.1 3.2 0 010 6.8V3.2A3.1 3.2 0 013.1 0Z"],
  P: [5.6, "M0 10V0H2.9A2.7 2.7 0 012.9 5.4H0"],
  Q: [6.4, "M3.1 0A3.1 3.2 0 016.2 3.2V6.8A3.1 3.2 0 010 6.8V3.2A3.1 3.2 0 013.1 0ZM3.9 7.3L6.4 10.2"],
  R: [5.8, "M0 10V0H3A2.7 2.7 0 013 5.4H0M2.8 5.4L5.8 10"],
  S: [5.8, "M5.6 2.3A2.7 2.3 0 000.2 2.5C0.2 5.9 5.8 4.1 5.8 7.5A2.9 2.5 0 010 7.6"],
  T: [6, "M0 0H6M3 0V10"],
  U: [6, "M0 0V6.8A3 3.2 0 006 6.8V0"],
  V: [6.4, "M0 0L3.2 10L6.4 0"],
  W: [9, "M0 0L2.2 10L4.5 2.6L6.8 10L9 0"],
  X: [6, "M0 0L6 10M6 0L0 10"],
  Y: [6.2, "M0 0L3.1 4.8L6.2 0M3.1 4.8V10"],
  Z: [5.8, "M0 0H5.8L0 10H5.8"],
  0: [5.8, "M2.9 0A2.9 3.2 0 015.8 3.2V6.8A2.9 3.2 0 010 6.8V3.2A2.9 3.2 0 012.9 0Z"],
  1: [2.2, "M0 1.7L2.2 0V10"],
  2: [5.6, "M0 2.7A2.8 2.7 0 015.6 2.7C5.6 5.4 0 7 0 10H5.6"],
  3: [5.6, "M0.2 1.9A2.6 2.3 0 012.8 0A2.4 2.35 0 012.8 4.7A2.7 2.65 0 012.8 10A2.8 2.4 0 010 7.9"],
  4: [5.8, "M4.5 10V0L0 6.9H5.8"],
  5: [5.6, "M5.2 0H0.7L0.3 4.6C1.6 3.6 5.6 3.4 5.6 6.8C5.6 10.6 0.8 10.9 0 8.2"],
  6: [5.8, "M5.3 1.7A2.8 2.4 0 000 3.4V7A2.9 3 0 005.8 7A2.9 2.7 0 000 6.6"],
  7: [5.6, "M0 0H5.6L1.8 10"],
  8: [5.8, "M2.9 4.7A2.5 2.35 0 012.9 0A2.5 2.35 0 012.9 4.7A2.9 2.65 0 002.9 10A2.9 2.65 0 002.9 4.7Z"],
  9: [5.8, "M0.5 8.3A2.8 2.4 0 005.8 6.6V3A2.9 3 0 000 3A2.9 2.7 0 005.8 3.4"],
  "&": [6.8, "M6.6 10L1.5 3.2A2 2 0 114.9 3C4.5 4.7 0 5.1 0 7.6A2.6 2.4 0 002.7 10C4.9 10 6.4 8.2 6.6 5.8"],
  "'": [0, "M0 0V1.8"],
  "’": [0, "M0 0V1.8"],
  ".": [0, "M0 9.9V10"],
  ",": [0.4, "M0.4 9.8L0 11.4"],
  "-": [3, "M0 5H3"],
  "–": [4, "M0 5H4"],
  "/": [3.6, "M0 10L3.6 0"],
  "+": [4.4, "M0 5H4.4M2.2 2.8V7.2"],
  "!": [0, "M0 0V6.6M0 9.9V10"],
};
/** Between two letters, and between two words. */
const [GAP, SPACE] = [3.7, 4.2];

export type Stroked = {
  /** Its line, or nothing for a letter that has to be written in an ordinary face. */
  d?: string;
  text: string;
  x: number;
  w: number;
};

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();

/** Lays out a line of letters. Its width runs from the middle of the first upright to the middle of the last. */
export function strokes(text: string) {
  const all: Stroked[] = [];
  let x = 0;
  for (const letter of plain(text)) {
    if (letter === " ") {
      x += SPACE;
      continue;
    }
    const [w, d] = GLYPHS[letter] ?? [6];
    all.push({ text: letter, d, x, w });
    x += w + GAP;
  }
  return { letters: all, width: Math.max(1, x - GAP) };
}

/** The lowest point of a letter's line, which a pipe from below can join. */
export function foot(d: string): Point {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute("d", d);
  const long = line.getTotalLength();
  let best = { x: 0, y: -1 };
  for (let i = 0; i <= 40; i++) {
    const { x, y } = line.getPointAtLength((long * i) / 40);
    if (y > best.y + 0.01) best = { x, y };
  }
  return best;
}
