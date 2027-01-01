/*
 * What the designs in this folder are drawn with. A design is one picture that moves, and it runs in two places:
 * behind the words on the full-size page, and on the homepage computer's screen. So it knows nothing about
 * either. It's told how big it is, where the name can go, and where somebody's hand is.
 */
import { roundedRect as roundRect, type Pen } from "@/lib/canvas";
import { clamp, smooth } from "@/lib/ease";
import type { FaceId } from "../faces";
import { fit } from "../fit";
import type { Dye } from "../paint";
import type { LettersId } from "../tune";

export { roundRect, type Pen };
export type Box = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };

export type Room = {
  /** The size of the picture. */
  w: number;
  h: number;
  /** The part between the menu and the words, from side to side. The name goes in here. */
  free: Box;
  /** Where the sentence and the buttons are. */
  words: Box;
  /** Higher than it is wide, as on a phone. */
  narrow: boolean;
  /** How many real pixels go into one of these, for what's drawn ahead of time (see sheet). */
  scale: number;
  /** How much of its best a design can give: 1, or less on a device that can't keep up. */
  effort: number;
};

export type Beat = {
  /** Seconds since the design came up. */
  now: number;
  /** Seconds since the last beat. */
  dt: number;
  /** The mouse or a finger, or a slow stroll across the picture while there isn't one, and its speed a second. */
  hand: Point & { vx: number; vy: number; here: boolean; down: boolean };
};

export type Scene = {
  /** Lays everything out for a new size. */
  fit(room: Room): void;
  /** Moves everything on. */
  step(beat: Beat): void;
  draw(pen: Pen): void;
  /** Somebody clicked or tapped here. */
  tap?(x: number, y: number): void;
  /** Somebody pressed the design's own button. Returns what it says next, if that changes. */
  play?(): string | void;
  /** Somebody pressed a letter or a number on their keyboard. */
  key?(pressed: string): void;
  /** For a picture that keeps still: whether there's more to come before it can be taken, like a name that's half mowed. */
  busy?(): boolean;
  /** It's about to be taken. Returns where the hand goes, if what it's holding would be in front of the name otherwise. */
  rest?(): Point | undefined;
};

export type MakeScene = (props: {
  name: string;
  /** What `pen.font` should be for the design's own letters, or for another face it asked for. */
  font: (size: number, face?: FaceId) => string;
  /** The letters somebody picked instead of the design's own, for a name that isn't made with a font. */
  letters: () => LettersId | undefined;
}) => Scene;

/* ---------- numbers ---------- */

export const TAU = Math.PI * 2;
export const lerp = (from: number, to: number, share: number) => from + (to - from) * share;

/** Numbers from 0 to 1 that look random but are the same every time, for the same seed. */
export function dice(seed: string | number) {
  let state = 2166136261;
  for (const letter of String(seed)) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
  const roll = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(roll, {
    between: (from: number, to: number) => from + (to - from) * roll(),
    one: <T>(list: readonly T[]): T => list[Math.floor(roll() * list.length)],
  });
}

/** Something on a spring: set `to`, and it swings there. */
export class Spring {
  speed = 0;
  to: number;
  constructor(
    public at = 0,
    private stiffness = 120,
    private drag = 11,
  ) {
    this.to = at;
  }
  step(dt: number) {
    this.speed += ((this.to - this.at) * this.stiffness - this.speed * this.drag) * dt;
    return (this.at += this.speed * dt);
  }
}

/* ---------- color ---------- */

/** What the colors of the design that's being drawn right now change into, if somebody painted it over (see paint.ts). */
let worn: Dye | undefined;

/** Runs a piece of a design in the colors it's wearing. */
export function wearing<T>(dye: Dye | undefined, work: () => T): T {
  const before = worn;
  worn = dye;
  try {
    return work();
  } finally {
    worn = before;
  }
}

/** Draws something that keeps its own colors whatever the rest is painted: a face, a dog, a pizza. */
export const natural = <T>(work: () => T): T => (worn ? wearing(worn.natural, work) : work());

/**
 * A color the way it's worn now, for what doesn't go through a pen's fillStyle or strokeStyle. Something that was drawn
 * without much color can have some more of it under a coat of paint.
 */
export const dyed = (color: string, painted = color) => worn?.(worn.paints ? painted : color) ?? color;

/** Has a pen change every color it's given into the one that's worn. */
export function dip(pen: Pen) {
  if (Object.hasOwn(pen, "fillStyle")) return pen;
  for (const style of ["fillStyle", "strokeStyle"] as const) {
    const own = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, style)!;
    Object.defineProperty(pen, style, {
      get: () => own.get!.call(pen),
      set: (color) => own.set!.call(pen, typeof color === "string" ? dyed(color) : color),
    });
  }
  return pen;
}

/* ---------- drawing ---------- */

const paths = new Map<string, Path2D>();

/** A shape written the way SVG does. */
export function shape(d: string) {
  let path = paths.get(d);
  if (!path) paths.set(d, (path = new Path2D(d)));
  return path;
}

export function fill(pen: Pen, color: string | CanvasGradient | CanvasPattern, d: string | Path2D) {
  pen.fillStyle = color;
  pen.fill(typeof d === "string" ? shape(d) : d);
}

export function disc(pen: Pen, x: number, y: number, r: number, color?: string | CanvasGradient | CanvasPattern) {
  pen.beginPath();
  pen.arc(x, y, Math.max(0, r), 0, TAU);
  if (!color) return;
  pen.fillStyle = color;
  pen.fill();
}

type Placing = {
  turn?: number;
  size?: number;
  /** How much it's stretched sideways, if that's different. */ wide?: number;
};

/** Draws something moved, turned and scaled. */
export function put(
  pen: Pen,
  x: number,
  y: number,
  draw: () => void,
  { turn = 0, size = 1, wide = size }: Placing = {},
) {
  pen.save();
  pen.translate(x, y);
  if (turn) pen.rotate(turn);
  if (size !== 1 || wide !== 1) pen.scale(wide, size);
  draw();
  pen.restore();
}

/** A gradient from evenly spaced colors, or from [place, color] pairs. */
export function blend(gradient: CanvasGradient, stops: (string | [number, string])[]) {
  stops.forEach((stop, i) => {
    const [at, color] = typeof stop === "string" ? [i / (stops.length - 1), stop] : stop;
    gradient.addColorStop(at, dyed(color));
  });
  return gradient;
}

/** A see-through sheet to draw on ahead of time. Its pen uses the same units as the picture. */
export function sheet(w: number, h: number, scale = 1): [HTMLCanvasElement, Pen] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(w * scale));
  canvas.height = Math.max(1, Math.ceil(h * scale));
  const pen = canvas.getContext("2d")!;
  if (worn) dip(pen);
  pen.scale(scale, scale);
  return [canvas, pen];
}

/** A sheet that covers only this part of the picture. What's laid down on every beat shouldn't be any bigger. */
export function patch(part: Box, scale: number) {
  const [x, y] = [part.x, part.y].map((n) => Math.floor(n * scale) / scale);
  const [w, h] = [part.x + part.w - x, part.y + part.h - y].map((n) => Math.ceil(n * scale) / scale);
  const [canvas, pen] = sheet(w, h, scale);
  pen.translate(-x, -y);
  return { pen, lay: (on: Pen) => on.drawImage(canvas, x, y, w, h) };
}
export type Patch = ReturnType<typeof patch>;

/** A soft, small copy of a picture: `small` of its size, and blurred by `radius` of the copy's pixels. */
export function soften(picture: HTMLCanvasElement, small: number, radius: number) {
  const [copy, pen] = sheet(picture.width * small, picture.height * small);
  pen.imageSmoothingQuality = "high";
  // Halving it a few times keeps the thin parts that one big step would skip.
  let from: HTMLCanvasElement = picture;
  while (from.width > copy.width * 2.2) {
    const [half, halfPen] = sheet(from.width / 2, from.height / 2);
    halfPen.imageSmoothingQuality = "high";
    halfPen.drawImage(from, 0, 0, half.width, half.height);
    from = half;
  }
  pen.drawImage(from, 0, 0, copy.width, copy.height);
  if (radius < 1) return copy;
  const image = pen.getImageData(0, 0, copy.width, copy.height);
  for (let pass = 0; pass < 3; pass++) {
    smear(image.data, copy.width, copy.height, 4, copy.width * 4, radius);
    smear(image.data, copy.height, copy.width, copy.width * 4, 4, radius);
  }
  pen.putImageData(image, 0, 0);
  return copy;
}

/** One pass of a blur along every row (or column) of a picture, with the see-through parts weighing nothing. */
function smear(data: Uint8ClampedArray, length: number, rows: number, step: number, next: number, radius: number) {
  const r = Math.round(radius);
  const line = new Float32Array(length * 4);
  for (let row = 0; row < rows; row++) {
    const start = row * next;
    for (let i = 0; i < length; i++) {
      const at = start + i * step;
      const alpha = data[at + 3];
      line[i * 4] = data[at] * alpha;
      line[i * 4 + 1] = data[at + 1] * alpha;
      line[i * 4 + 2] = data[at + 2] * alpha;
      line[i * 4 + 3] = alpha;
    }
    const sum = [0, 0, 0, 0];
    const add = (i: number, sign: number) => {
      const at = clamp(i, 0, length - 1) * 4;
      for (let c = 0; c < 4; c++) sum[c] += line[at + c] * sign;
    };
    for (let i = -r; i <= r; i++) add(i, 1);
    for (let i = 0; i < length; i++) {
      const at = start + i * step;
      const alpha = sum[3] || 1;
      data[at] = sum[0] / alpha;
      data[at + 1] = sum[1] / alpha;
      data[at + 2] = sum[2] / alpha;
      data[at + 3] = sum[3] / (r * 2 + 1);
      add(i + r + 1, 1);
      add(i - r, -1);
    }
  }
}

/* ---------- lettering ---------- */

export type Line = { text: string; /** Its left end and its baseline. */ x: number; y: number; w: number };

/** A name set in a box: what `pen.font` was, and where each line goes. */
export type Lettering = {
  size: number;
  font: string;
  lines: Line[];
  /** Around the ink itself. */
  box: Box;
};

type Setting = {
  font: (size: number) => string;
  box: Box;
  /** The most lines to use, and the room from one to the next in ems. */
  lines?: number;
  leading?: number;
  /** The largest the letters get, in pixels. Keeps a short name from shouting. */
  largest?: number;
  align?: "left" | "center";
  /** Where the lines sit in the box: 0 at the top, 1 at the bottom. */
  sit?: number;
};

/** Sets a name as large as it goes in a box. */
export function set(
  pen: Pen,
  name: string,
  { font, box, lines: most = 3, leading = 1, largest = Infinity, align = "center", sit = 0.5 }: Setting,
): Lettering {
  pen.font = font(100);
  const widthOf = (text: string) => pen.measureText(text).width / 100;
  const { lines: texts } = fit(name, { leading, lines: most, tallest: largest / box.h }, box.w / box.h, widthOf);
  const sizes = texts.map((text) => pen.measureText(text));
  // From the top of the first line's ink to the bottom of the last one's, in ems.
  const up = Math.max(0.3, sizes[0].actualBoundingBoxAscent / 100);
  const down = Math.max(0, sizes[sizes.length - 1].actualBoundingBoxDescent / 100);
  const high = up + (texts.length - 1) * leading + down;
  const wide = Math.max(...sizes.map((it) => it.width / 100));
  // Never smaller than this, not even while the page is still finding its shape and the box has no height.
  const size = Math.max(9, Math.min(box.w / wide, box.h / high, largest));
  const top = box.y + (box.h - high * size) * sit;
  const lines = texts.map((text, i) => {
    const w = (sizes[i].width / 100) * size;
    return {
      text,
      w,
      x: box.x + (align === "left" ? 0 : (box.w - w) / 2),
      y: top + (up + i * leading) * size,
    };
  });
  const left = Math.min(...lines.map((line) => line.x));
  return { size, font: font(size), lines, box: { x: left, y: top, w: wide * size, h: high * size } };
}

/** Writes out a lettering, filled or as outlines. */
export function write(pen: Pen, { font, lines }: Lettering, how: "fill" | "stroke" = "fill", dx = 0, dy = 0) {
  pen.font = font;
  pen.textAlign = "left";
  pen.textBaseline = "alphabetic";
  for (const { text, x, y } of lines) {
    if (how === "fill") pen.fillText(text, x + dx, y + dy);
    else pen.strokeText(text, x + dx, y + dy);
  }
}

/** The part of the picture that the letters are in, and `more` of their size on every side. */
export const around = ({ box, size }: Lettering, more: number): Box => ({
  x: box.x - size * more,
  y: box.y - size * more,
  w: box.w + size * more * 2,
  h: box.h + size * more * 2,
});

/** For letters filled with a moving picture. They're `color` wherever the picture has nothing. */
export function filled(letters: Lettering, scale: number, color = "#000") {
  const area = around(letters, 0.08);
  const [plain, mix] = [patch(area, scale), patch(area, scale)];
  plain.pen.fillStyle = color;
  write(plain.pen, letters);
  return (pen: Pen, draw: (pen: Pen) => void) => {
    mix.pen.globalCompositeOperation = "copy";
    plain.lay(mix.pen);
    mix.pen.globalCompositeOperation = "source-atop";
    draw(mix.pen);
    mix.lay(pen);
  };
}
export type Filled = ReturnType<typeof filled>;

export type Letter = Line & {
  /** Which line it's on, and its place in the whole name. */
  line: number;
  at: number;
};

/** Every letter by itself (without the spaces), for names whose letters come apart. */
export function letters(pen: Pen, { font, lines }: Lettering): Letter[] {
  pen.font = font;
  const all: Letter[] = [];
  lines.forEach(({ text, x, y }, line) => {
    let before = "";
    for (const text_ of split(text)) {
      const start = pen.measureText(before).width;
      before += text_;
      const w = pen.measureText(before).width - start;
      if (text_.trim()) all.push({ text: text_, x: x + start, y, w, line, at: all.length });
    }
  });
  return all;
}

/** Letters as people count them, so an accent stays on its letter. Scripts that join up stay in one piece. */
export function split(text: string) {
  if (/[\u0590-\u109f\u1780-\u18af]/.test(text)) return text.split(/(\s+)/);
  return "Segmenter" in Intl ? [...new Intl.Segmenter().segment(text)].map((it) => it.segment) : [...text];
}

/** A text for a design that gives every letter a place of its own. An apostrophe shares its letter's. */
export function tiles(text: string) {
  const all: string[] = [];
  for (const letter of split(text)) {
    const last = all.length - 1;
    if (last >= 0 && all[last].trim() && /^[.,'’!?:;]$/.test(letter)) all[last] += letter;
    else all.push(letter);
  }
  return all;
}

/** Where a lettering has ink, looked up on a grid `step` pixels wide. */
export function ink(lettering: Lettering, step: number) {
  const pad = lettering.size * 0.12;
  const [left, top] = [lettering.box.x - pad, lettering.box.y - pad];
  const [canvas, pen] = sheet(lettering.box.w + pad * 2, lettering.box.h + pad * 2, 1 / step);
  pen.translate(-left, -top);
  write(pen, lettering);
  const { data, width, height } = pen.getImageData(0, 0, canvas.width, canvas.height);
  const filled = (column: number, row: number) =>
    column >= 0 && row >= 0 && column < width && row < height && data[(row * width + column) * 4 + 3] > 110;
  return {
    has: (x: number, y: number) => filled(Math.floor((x - left) / step), Math.floor((y - top) / step)),
    /** The middle of every square with ink in it. */
    points() {
      const all: Point[] = [];
      for (let row = 0; row < height; row++)
        for (let column = 0; column < width; column++)
          if (filled(column, row)) all.push({ x: left + (column + 0.5) * step, y: top + (row + 0.5) * step });
      return all;
    },
    /** Every place where ink begins, going down: the tops of the letters, which things can land on. */
    tops() {
      const all: Point[] = [];
      for (let column = 0; column < width; column++)
        for (let row = 0; row < height; row++)
          if (filled(column, row) && !filled(column, row - 1))
            all.push({ x: left + (column + 0.5) * step, y: top + row * step });
      return all;
    },
  };
}

/** How far a letter's middle is above its baseline, in ems. */
export const MIDDLE = 0.36;

/** What a letter is drawn ahead of time with (see stamp). Its middle is at 0, 0. */
export type Press = {
  pen: Pen;
  /** The letter, filled or as an outline, moved over by dx and dy. */
  write: (how?: "fill" | "stroke", dx?: number, dy?: number) => void;
  /** Draws on a new see-through sheet instead, which `lay` puts on this one. */
  layer: (draw: (press: Press) => void) => HTMLCanvasElement;
  lay: (layer: HTMLCanvasElement, dx?: number, dy?: number) => void;
};

/** Draws a letter ahead of time, so it can hop and turn without being drawn again. Returns what puts it on the page. */
export function stamp(
  { text, w: wide }: Pick<Letter, "text" | "w">,
  { font, size }: Pick<Lettering, "font" | "size">,
  scale: number,
  draw: (press: Press) => void,
) {
  const [w, h] = [wide + size * 0.9, size * 1.9];
  const start = (): [HTMLCanvasElement, Press] => {
    const [canvas, pen] = sheet(w, h, scale);
    pen.translate(w / 2, h / 2);
    pen.font = font;
    pen.textBaseline = "alphabetic";
    pen.lineJoin = pen.lineCap = "round";
    const write: Press["write"] = (how = "fill", dx = 0, dy = 0) => {
      if (how === "fill") pen.fillText(text, dx - wide / 2, dy + size * MIDDLE);
      else pen.strokeText(text, dx - wide / 2, dy + size * MIDDLE);
    };
    const press: Press = {
      pen,
      write,
      layer(then) {
        const [layer, inner] = start();
        then(inner);
        return layer;
      },
      lay: (layer, dx = 0, dy = 0) => pen.drawImage(layer, dx - w / 2, dy - h / 2, w, h),
    };
    return [canvas, press];
  };
  const [canvas, press] = start();
  draw(press);
  return (to: Pen) => to.drawImage(canvas, -w / 2, -h / 2, w, h);
}

/** The light along the upper left edges of a shiny letter: `inset` from its edge, `wide` across. */
export function gloss({ layer, lay }: Press, inset: number, wide: number, color: string) {
  const inside = layer(({ pen, write }) => {
    pen.fillStyle = color;
    write();
    pen.globalCompositeOperation = "destination-out";
    pen.lineWidth = inset * 2;
    write("stroke");
  });
  lay(
    layer((press) => {
      press.lay(inside);
      press.pen.globalCompositeOperation = "destination-out";
      press.lay(inside, wide, wide * 1.15);
    }),
  );
}

/* ---------- things that go over a name ---------- */

/**
 * Where to put something down in a picture that keeps still: on a phone at the right above the words, and in a wide
 * window between the sentence and the buttons. If it's too tight for that, it's put away.
 */
export const aside = ({ w, free, words, narrow }: Room): Point =>
  narrow ? { x: w * 0.86, y: free.y + free.h } : { x: w * (w > 1100 ? 0.43 : 1.3), y: words.y + words.h * 0.4 };

/**
 * The way back and forth over a box for something `wide` across, like a mower: where it is after so many seconds
 * (of `each` a pass), and which way it's going. Nothing once it's done.
 */
export function sweep(box: Box, wide: number, each: number) {
  const passes = Math.max(1, Math.ceil(box.h / (wide * 0.94)));
  const past = wide * 0.7;
  return (seconds: number) => {
    const pass = Math.floor(seconds / each);
    if (seconds < 0 || pass >= passes) return;
    const along = smooth(seconds / each - pass);
    const way = pass % 2 ? -1 : 1;
    const x =
      way > 0 ? lerp(box.x - past, box.x + box.w + past, along) : lerp(box.x + box.w + past, box.x - past, along);
    const y =
      passes === 1 ? box.y + box.h / 2 : lerp(box.y + wide * 0.45, box.y + box.h - wide * 0.45, pass / (passes - 1));
    return { x, y, way };
  };
}
