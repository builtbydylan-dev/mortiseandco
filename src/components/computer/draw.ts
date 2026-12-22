/* Helpers for drawing on a 2D canvas: the computer's screen, keys and stickers, and the library. */

export type Pen = CanvasRenderingContext2D;

export function makeCanvas(width: number, height: number): [HTMLCanvasElement, Pen] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")!];
}

export type Fonts = { serif: string; mono: string };

/** Our fonts, by the names canvas text needs: next/font makes the names up and keeps them in CSS variables. */
export function pageFonts(): Fonts {
  const css = getComputedStyle(document.documentElement);
  const family = (variable: string, fallback: string) =>
    [css.getPropertyValue(variable).split(",")[0].trim(), fallback].filter(Boolean).join(", ");
  return {
    serif: family("--font-fraunces", "Georgia, serif"),
    mono: family("--font-geist-mono", "Menlo, monospace"),
  };
}

/** Waits for the fonts, but not for long: on a slow connection the fallbacks will do. */
export async function fontsLoaded({ serif, mono }: Fonts) {
  const wanted = [`400 20px ${serif}`, `italic 400 20px ${serif}`, `500 20px ${mono}`];
  await Promise.race([
    Promise.allSettled(wanted.map((font) => document.fonts.load(font))),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);
}

/** Lets the browser catch up (scroll, respond to a tap) before the next bit of heavy work. */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Loads a picture and decodes it off the main thread. Rejects if it can't be loaded. */
export async function loadPicture(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return picture;
}

/** Starts a rounded rectangle path (square corners in browsers without roundRect). */
export function roundedRect(pen: Pen, x: number, y: number, w: number, h: number, r: number) {
  pen.beginPath();
  if ("roundRect" in pen) pen.roundRect(x, y, w, h, r);
  else (pen as Pen).rect(x, y, w, h);
}

/** Text centered on a point. */
export function centeredText(pen: Pen, text: string, x: number, y: number, font: string, color: string) {
  pen.font = font;
  pen.fillStyle = color;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText(text, x, y);
}

/** The app icon: the mark on a walnut tile. */
export function drawIcon(pen: Pen, x: number, y: number, size: number) {
  pen.save();
  pen.translate(x, y);
  pen.scale(size / 64, size / 64);
  pen.fillStyle = "#4a2f1f";
  roundedRect(pen, 0, 0, 64, 64, 14);
  pen.fill();
  pen.fillStyle = "#f5efe4";
  pen.fill(new Path2D("M13 13H33V25H27V39H33V51H13Z"));
  pen.fillStyle = "#c99a4a";
  pen.fill(new Path2D("M38 19H53V45H38V38H30V26H38Z"));
  pen.restore();
}
