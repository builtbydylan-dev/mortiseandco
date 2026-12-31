/* Helpers for drawing on a 2D canvas: the computer's screen, keys and stickers, the library, and the books. */

export type Pen = CanvasRenderingContext2D;

export function makeCanvas(width: number, height: number): [HTMLCanvasElement, Pen] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")!];
}

export type Fonts = { serif: string; sans: string; mono: string; hand: string };

/** Our fonts, by the names canvas text needs: next/font makes the names up and keeps them in CSS variables. */
export function fontNames(): Fonts {
  const css = getComputedStyle(document.documentElement);
  const family = (variable: string, fallback: string) =>
    [css.getPropertyValue(variable).split(",")[0].trim(), fallback].filter(Boolean).join(", ");
  return {
    serif: family("--font-fraunces", "Georgia, serif"),
    sans: family("--font-franklin", "Arial, sans-serif"),
    mono: family("--font-geist-mono", "Menlo, monospace"),
    hand: family("--font-caveat", "cursive"),
  };
}

/** Waits for fonts ("400 20px …"), but not for long: on a slow connection the fallbacks will do. */
export async function loadFonts(fonts: string[]) {
  await Promise.race([
    // Only the first family of each: the stand-ins after it may not exist here, and one that fails ends the wait.
    Promise.allSettled(fonts.map((font) => document.fonts.load(font.split(",")[0]))),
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
  // Something that bounces can be smaller than nothing for a moment, and a negative radius is an error.
  if ("roundRect" in pen) pen.roundRect(x, y, w, h, Math.max(0, r));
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
