import { makeCanvas, type Pen } from "@/lib/canvas";
import type { Book } from "./books";
import { drawPattern } from "./patterns";

/*
 * Paints the books' cloth covers: a pattern pressed into the cloth in foil, and on the front a panel with a
 * picture of the website set into it, and the title. Everything is painted twice: in color, and as a
 * "surface" picture that tells the light what it falls on. Its red is the height of the cloth, its green
 * how dull it is, and its blue how much it shines like metal.
 */

/** A cover, in the units it's drawn in: thousandths of a page's width. The spine is on the left of the front. */
export const COVER = { width: 1030, height: 1310, spine: 150 };

export type Skin = { color: HTMLCanvasElement; surface: HTMLCanvasElement };

/** Where the picture goes on the front. */
const PLATE = { x: 151, y: 226, width: 768, height: 480 };
const PANEL = { x: 113, y: 188, width: 844, height: 934 };

const FOIL = "rgb(96 96 190)";

/** A small square of woven cloth, light and dark thread by thread. It repeats. */
function weave(light: string, dark: string, strength: number) {
  const threads = 48;
  const size = 3;
  const [canvas, pen] = makeCanvas(threads * size, threads * size);
  // The same cloth every time: a simple, repeatable random number.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const warp = Array.from({ length: threads }, () => 0.6 + random() * 0.4);
  const weft = Array.from({ length: threads }, () => 0.6 + random() * 0.4);
  for (let y = 0; y < threads; y++) {
    for (let x = 0; x < threads; x++) {
      const over = (x + y) % 2 === 0;
      pen.globalAlpha = strength * (over ? warp[x] : weft[y]) * (0.7 + random() * 0.3);
      pen.fillStyle = over ? light : dark;
      pen.fillRect(x * size, y * size, size, size);
    }
  }
  return canvas;
}

/** Bare cloth, in color and as a surface. */
function cloth(width: number, height: number, scale: number, color: string): [Skin, Pen, Pen] {
  const [colorCanvas, colorPen] = makeCanvas(width * scale, height * scale);
  const [surfaceCanvas, surfacePen] = makeCanvas(width * scale, height * scale);
  for (const [pen, base, light, dark, strength] of [
    [colorPen, color, "#fff", "#000", 0.13],
    [surfacePen, "rgb(128 232 0)", "rgb(255 232 0)", "rgb(0 232 0)", 0.75],
  ] as const) {
    pen.scale(scale, scale);
    pen.fillStyle = base;
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = pen.createPattern(weave(light, dark, strength), "repeat")!;
    pen.fillRect(0, 0, width, height);
  }
  return [{ color: colorCanvas, surface: surfaceCanvas }, colorPen, surfacePen];
}

/** Draws a piece of artwork once, then presses it into the cloth in foil. */
function press(
  [skin, colorPen, surfacePen]: [Skin, Pen, Pen],
  foil: string,
  draw: (pen: Pen, width: number, height: number) => void,
) {
  const { width, height } = skin.color;
  const scale = colorPen.getTransform().a;
  const [stamp, pen] = makeCanvas(width, height);
  pen.scale(scale, scale);
  pen.fillStyle = pen.strokeStyle = "#000";
  pen.save();
  draw(pen, width / scale, height / scale);
  pen.restore();
  for (const [target, ink] of [
    [colorPen, foil],
    [surfacePen, FOIL],
  ] as const) {
    pen.globalCompositeOperation = "source-in";
    pen.fillStyle = ink;
    pen.fillRect(0, 0, width / scale, height / scale);
    target.drawImage(stamp, 0, 0, width / scale, height / scale);
  }
}

/** Sets a title in two lines, as even as they can be, in the largest letters that fit. */
export function setTitle(pen: Pen, title: string, font: (size: number) => string, width: number, largest: number) {
  const words = title.split(" ");
  const breaks = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  pen.font = font(100);
  const longest = (lines: string[]) => Math.max(...lines.map((line) => pen.measureText(line).width));
  const lines = breaks.sort((a, b) => longest(a) - longest(b))[0] ?? [title];
  const size = Math.min(largest, (width / longest(lines)) * 100);
  pen.font = font(size);
  return { lines, size };
}

type Fonts = { serif: string; sans: string; hand: string };

/** The front: the pattern all over, and the panel with the picture and the title. */
export function paintFront(book: Book, picture: CanvasImageSource | undefined, fonts: Fonts, scale: number): Skin {
  const { cloth: color, foil, pattern } = book.look;
  const sheet = cloth(COVER.width, COVER.height, scale, color);
  press(sheet, foil, (pen, width, height) => {
    drawPattern(pen, pattern, width, height);
    // The panel is bare cloth inside a double line.
    pen.globalCompositeOperation = "destination-out";
    pen.fillRect(PANEL.x - 22, PANEL.y - 22, PANEL.width + 44, PANEL.height + 44);
    pen.fillRect(0, 0, 74, height); // the hinge
    pen.globalCompositeOperation = "source-over";
    pen.lineWidth = 5;
    pen.strokeRect(PANEL.x - 11, PANEL.y - 11, PANEL.width + 22, PANEL.height + 22);

    const left = PLATE.x;
    const { lines, size } = setTitle(pen, book.name, (s) => `400 ${s}px ${fonts.serif}`, PLATE.width, 158);
    pen.textBaseline = "alphabetic";
    let y = PLATE.y + PLATE.height + 50 + size * 0.7;
    for (const line of lines) {
      pen.fillText(line, left - size * 0.04, y);
      y += size * 0.92;
    }
    pen.font = `500 32px ${fonts.sans}`;
    pen.fillText(book.kind.split(" · ")[0], left, PANEL.y + PANEL.height - 38);
  });

  // The picture sits a little lower than the cloth around it, with a soft edge.
  const [, colorPen, surfacePen] = sheet;
  surfacePen.save();
  surfacePen.shadowColor = "rgb(20 200 0)";
  surfacePen.shadowBlur = 8 * scale;
  surfacePen.fillStyle = "rgb(20 140 0)";
  surfacePen.fillRect(PLATE.x, PLATE.y, PLATE.width, PLATE.height);
  surfacePen.restore();
  colorPen.save();
  colorPen.shadowColor = "rgb(0 0 0 / 0.5)";
  colorPen.shadowBlur = 7 * scale;
  colorPen.fillStyle = "#efe6d8";
  colorPen.fillRect(PLATE.x, PLATE.y, PLATE.width, PLATE.height);
  colorPen.restore();
  if (picture) {
    colorPen.drawImage(picture, PLATE.x, PLATE.y, PLATE.width, PLATE.height);
  } else {
    colorPen.save();
    colorPen.translate(PLATE.x + PLATE.width / 2, PLATE.y + PLATE.height / 2);
    colorPen.rotate(-0.05);
    colorPen.font = `600 82px ${fonts.hand}`;
    colorPen.fillStyle = "#6b4a33";
    colorPen.textAlign = "center";
    colorPen.textBaseline = "middle";
    colorPen.fillText("your website goes here", 0, 0);
    colorPen.restore();
  }
  return sheet[0];
}

/** The back: the pattern from edge to edge. */
export function paintBack(book: Book, scale: number): Skin {
  const sheet = cloth(COVER.width, COVER.height, scale, book.look.cloth);
  press(sheet, book.look.foil, (pen, width, height) => {
    drawPattern(pen, book.look.pattern, width, height);
    pen.globalCompositeOperation = "destination-out";
    pen.fillRect(width - 74, 0, 74, height); // the hinge
  });
  return sheet[0];
}

/** The spine, with the title running down it. */
export function paintSpine(book: Book, fonts: Fonts, scale: number): Skin {
  const sheet = cloth(COVER.spine, COVER.height, scale, book.look.cloth);
  press(sheet, book.look.foil, (pen, width, height) => {
    pen.fillRect(0, 70, width, 5);
    pen.fillRect(0, height - 75, width, 5);
    pen.translate(width / 2, 118);
    pen.rotate(Math.PI / 2);
    pen.textBaseline = "middle";
    pen.font = `400 88px ${fonts.serif}`;
    pen.fillText(book.name, 0, 4);
  });
  return sheet[0];
}
