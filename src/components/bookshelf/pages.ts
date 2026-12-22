import { fontNames, loadFonts, makeCanvas, roundedRect, type Pen } from "@/lib/canvas";
import type { Book, Page } from "./books";
import { setTitle } from "./covers";
import { drawPattern } from "./patterns";

/*
 * Prints the pages inside the books. A page is 1,000 wide and 1,250 tall, so two side by side have the
 * shape of a website's screenshot (16:10).
 */

export const PAGE = { width: 1000, height: 1250 };

export type PageFonts = { serif: string; sans: string; hand: string };

/** The website's own fonts, once they've loaded. */
export async function pageFonts(): Promise<PageFonts> {
  const fonts = fontNames();
  await loadFonts([
    `400 20px ${fonts.serif}`,
    `italic 400 20px ${fonts.serif}`,
    `500 20px ${fonts.sans}`,
    `600 20px ${fonts.hand}`,
  ]);
  return fonts;
}

const PAPER = "#fbf5ea";
const INK = "#1f1813";
const MUTED = "#66574a";
const LINE = "#d5c7b1";
const BRASS = "#a97c34";

const LEFT = 96;
const RIGHT = PAGE.width - 96;
const WIDTH = RIGHT - LEFT;

/** Breaks text into lines that fit, in the pen's font. */
function wrap(pen: Pen, text: string, width: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const last = lines.length - 1;
    const longer = lines[last] ? `${lines[last]} ${word}` : word;
    if (lines[last] && pen.measureText(longer).width > width) lines.push(word);
    else lines[last] = longer;
  }
  return lines;
}

/** Writes text from `y` (its first baseline) and returns the baseline after the last line. */
function write(pen: Pen, text: string, y: number, leading: number, width = WIDTH, x = LEFT) {
  for (const line of wrap(pen, text, width)) {
    pen.fillText(line, x, y);
    y += leading;
  }
  return y;
}

function rule(pen: Pen, y: number, color = LINE, weight = 2) {
  pen.fillStyle = color;
  pen.fillRect(LEFT, y, WIDTH, weight);
}

/** The line and small heading every page of text starts with, like the sections of this website. */
function heading(pen: Pen, fonts: PageFonts, label: string) {
  rule(pen, 104, INK, 3);
  pen.font = `500 37px ${fonts.sans}`;
  pen.fillStyle = MUTED;
  pen.fillText(label, LEFT, 164);
}

/** Rows with a line under each. A row with two parts has the second one on the right. */
function rows(pen: Pen, fonts: PageFonts, items: readonly (string | readonly [string, string])[], y: number) {
  for (const item of items) {
    const [text, aside] = typeof item === "string" ? [item, ""] : item;
    pen.font = `400 43px ${fonts.sans}`;
    pen.fillStyle = BRASS;
    pen.fillRect(LEFT, y + 52, 30, 3);
    pen.fillStyle = INK;
    const asideWidth = aside ? pen.measureText(aside).width + 40 : 0;
    if (aside) {
      pen.font = `600 43px ${fonts.sans}`;
      pen.fillText(aside, RIGHT - pen.measureText(aside).width, y + 68);
      pen.font = `400 43px ${fonts.sans}`;
    }
    y = write(pen, text, y + 68, 54, WIDTH - 58 - asideWidth, LEFT + 58) - 54 + 34;
    rule(pen, y);
  }
  return y;
}

/** Our name, the way the website writes it. */
function signature(pen: Pen, fonts: PageFonts, y: number) {
  pen.font = `400 60px ${fonts.serif}`;
  let x = LEFT;
  for (const [text, font, color] of [
    ["Mortise ", `400 60px ${fonts.serif}`, INK],
    ["&", `italic 400 60px ${fonts.serif}`, BRASS],
    [" Co.", `400 60px ${fonts.serif}`, INK],
  ]) {
    pen.font = font;
    pen.fillStyle = color;
    pen.fillText(text, x, y);
    x += pen.measureText(text).width;
  }
}

/** A phone, a little under full height, with a picture on its screen or nothing yet. */
function phone(pen: Pen, picture: CanvasImageSource | undefined) {
  const [w, h] = [452, 904];
  const [x, y] = [(PAGE.width - w) / 2, (PAGE.height - h) / 2];
  pen.save();
  pen.shadowColor = "rgb(20 10 4 / 0.45)";
  pen.shadowBlur = 60;
  pen.shadowOffsetY = 26;
  pen.fillStyle = "#17110d";
  roundedRect(pen, x - 17, y - 17, w + 34, h + 34, 74);
  pen.fill();
  pen.restore();
  pen.save();
  roundedRect(pen, x, y, w, h, 58);
  pen.clip();
  pen.fillStyle = PAPER;
  pen.fillRect(x, y, w, h);
  if (picture) pen.drawImage(picture, x, y, w, h);
  pen.restore();
}

/** A website in pencil, before there is one: half of it on each page. */
function sketch(pen: Pen, fonts: PageFonts, half: 0 | 1) {
  pen.fillStyle = "#d9cbb3";
  for (let y = 25; y < PAGE.height; y += 50) for (let x = 25; x < PAGE.width; x += 50) pen.fillRect(x - 2, y - 2, 4, 4);

  pen.save();
  pen.translate(-half * PAGE.width, 0);
  pen.strokeStyle = "#6b5a4a";
  pen.fillStyle = "#6b5a4a";
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = 6;
  // Every line is drawn twice, not quite in the same place, as a pencil would.
  let seed = 11;
  const wobble = (by: number) => (((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1) * by;
  const box = (x: number, y: number, w: number, h: number) => {
    for (let pass = 0; pass < 2; pass++) {
      const corner = (cx: number, cy: number) => [cx + wobble(5), cy + wobble(5)] as const;
      pen.globalAlpha = pass ? 0.45 : 0.9;
      pen.beginPath();
      pen.moveTo(...corner(x, y));
      for (const [cx, cy] of [
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
        [x, y],
      ]) {
        pen.lineTo(...corner(cx, cy));
      }
      pen.stroke();
    }
    pen.globalAlpha = 1;
  };
  const line = (x: number, y: number, w: number) => {
    pen.globalAlpha = 0.8;
    pen.beginPath();
    pen.moveTo(x, y + wobble(4));
    pen.quadraticCurveTo(x + w / 2, y + wobble(7), x + w, y + wobble(4));
    pen.stroke();
    pen.globalAlpha = 1;
  };
  const note = (text: string, x: number, y: number, size = 78, tilt = -0.03) => {
    pen.save();
    pen.translate(x, y);
    pen.rotate(tilt);
    pen.font = `600 ${size}px ${fonts.hand}`;
    pen.fillStyle = "#7a4a1e";
    pen.fillText(text, 0, 0);
    pen.restore();
  };

  box(130, 120, 1740, 1010);
  line(130, 246, 1740);
  note("your logo", 176, 214, 62);
  for (const x of [1160, 1330, 1500]) line(x, 188, 110);
  box(1660, 152, 160, 66);
  note("what you do,", 196, 430, 124);
  note("in a few plain words", 196, 556, 124);
  line(200, 650, 520);
  line(200, 706, 430);
  box(200, 770, 330, 108);
  note("get in touch", 238, 842, 64, -0.02);
  box(1090, 330, 690, 560);
  pen.beginPath();
  pen.moveTo(1110, 860);
  pen.lineTo(1330, 590);
  pen.lineTo(1470, 740);
  pen.lineTo(1580, 640);
  pen.lineTo(1760, 860);
  pen.moveTo(1650, 460);
  pen.arc(1600, 460, 50, 0, Math.PI * 2);
  pen.stroke();
  note("a good photo", 1180, 446, 76);
  for (const x of [200, 480, 760]) box(x, 964, 210, 110);
  for (const x of [1090, 1330, 1570]) box(x, 964, 210, 110);
  pen.restore();
}

/** Prints one page. `side` is where it is in the open book; `picture` is the screenshot on it, if there is one. */
export function printPage(
  page: Page,
  side: "left" | "right",
  book: Book,
  fonts: PageFonts,
  scale: number,
  picture?: CanvasImageSource,
) {
  const [canvas, pen] = makeCanvas(PAGE.width * scale, PAGE.height * scale);
  pen.scale(scale, scale);
  pen.fillStyle = PAPER;
  pen.fillRect(0, 0, PAGE.width, PAGE.height);
  pen.textBaseline = "alphabetic";

  switch (page.kind) {
    case "endpaper":
      pen.fillStyle = "#f4e8d3";
      pen.fillRect(0, 0, PAGE.width, PAGE.height);
      pen.fillStyle = pen.strokeStyle = book.look.cloth;
      drawPattern(pen, book.look.pattern, PAGE.width, PAGE.height);
      // The rings are cut out of each other, so there is nothing behind them.
      pen.globalCompositeOperation = "destination-over";
      pen.fillStyle = "#f4e8d3";
      pen.fillRect(0, 0, PAGE.width, PAGE.height);
      break;

    case "title": {
      const { lines, size } = setTitle(pen, page.title, (s) => `400 ${s}px ${fonts.serif}`, WIDTH, 168);
      pen.fillStyle = INK;
      let y = 150 + size * 0.72;
      for (const line of lines) {
        pen.fillText(line, LEFT - size * 0.04, y);
        y += size * 0.95;
      }
      pen.fillStyle = book.look.cloth;
      pen.fillRect(LEFT, y - size * 0.95 + 74, 96, 10);
      pen.font = `400 44px ${fonts.sans}`;
      pen.fillStyle = MUTED;
      write(pen, page.sub, y - size * 0.95 + 160, 58);
      if (page.line) {
        // A line to write a name on.
        pen.fillStyle = INK;
        pen.fillRect(LEFT, 720, WIDTH, 3);
        pen.save();
        pen.translate(LEFT + 14, 700);
        pen.rotate(-0.025);
        pen.font = `600 92px ${fonts.hand}`;
        pen.fillStyle = "#7a4a1e";
        pen.fillText(page.line, 0, 0);
        pen.restore();
      }
      pen.font = `400 38px ${fonts.sans}`;
      pen.fillStyle = MUTED;
      pen.fillText("Designed and built by", LEFT, 1062);
      signature(pen, fonts, 1136);
      if (page.year) {
        pen.font = `400 38px ${fonts.sans}`;
        pen.fillStyle = MUTED;
        pen.fillText(String(page.year), RIGHT - pen.measureText(String(page.year)).width, 1136);
      }
      break;
    }

    case "words": {
      heading(pen, fonts, page.label);
      pen.fillStyle = INK;
      let size = 96;
      let lines: string[];
      do {
        size -= 4;
        pen.font = `400 ${size}px ${fonts.serif}`;
        lines = wrap(pen, page.text, WIDTH);
      } while (lines.length * size * 1.14 > 780 && size > 40);
      write(pen, page.text, 262 + size * 0.75, size * 1.14);
      break;
    }

    case "list":
      heading(pen, fonts, page.label);
      rows(pen, fonts, page.items, 232);
      break;

    case "picture":
      if (picture) pen.drawImage(picture, -page.half * PAGE.width, 0, PAGE.width * 2, PAGE.height);
      break;

    case "sketch":
      sketch(pen, fonts, page.half);
      break;

    case "phone": {
      // The cloth's color, a little deeper, so the page stands out from the cover around it.
      pen.fillStyle = book.look.cloth;
      pen.fillRect(0, 0, PAGE.width, PAGE.height);
      pen.fillStyle = "rgb(20 8 0 / 0.2)";
      pen.fillRect(0, 0, PAGE.width, PAGE.height);
      const [pattern, ink] = makeCanvas(canvas.width, canvas.height);
      ink.scale(scale, scale);
      ink.fillStyle = ink.strokeStyle = book.look.foil;
      drawPattern(ink, book.look.pattern, PAGE.width, PAGE.height);
      pen.globalAlpha = 0.16;
      pen.drawImage(pattern, 0, 0, PAGE.width, PAGE.height);
      pen.globalAlpha = 1;
      phone(pen, picture);
      break;
    }

    case "now": {
      heading(pen, fonts, page.label);
      pen.font = `400 100px ${fonts.serif}`;
      const size = Math.min(100, (WIDTH / pen.measureText(page.address).width) * 100);
      pen.font = `400 ${size}px ${fonts.serif}`;
      pen.fillStyle = INK;
      pen.fillText(page.address, LEFT - size * 0.03, NOW.y + size * 0.72);
      pen.fillStyle = BRASS;
      pen.fillRect(LEFT, NOW.y + size * 0.72 + 22, pen.measureText(page.address).width, 4);
      let y = NOW.y + size * 0.72 + 90;
      if (page.items.length) {
        rule(pen, y);
        y = rows(pen, fonts, page.items, y);
      } else if (book.url) {
        // Nothing to list: a handwritten nudge, with an arrow up to the address.
        pen.save();
        pen.fillStyle = pen.strokeStyle = "#7a4a1e";
        pen.lineWidth = 6;
        pen.lineCap = pen.lineJoin = "round";
        pen.stroke(
          new Path2D(
            `M${LEFT + 190} ${y + 118} C ${LEFT + 120} ${y + 104}, ${LEFT + 84} ${y + 70}, ${LEFT + 78} ${y + 6}`,
          ),
        );
        pen.stroke(new Path2D(`M${LEFT + 48} ${y + 38} L ${LEFT + 77} ${y + 2} L ${LEFT + 112} ${y + 34}`));
        pen.translate(LEFT + 216, y + 146);
        pen.rotate(-0.03);
        pen.font = `600 84px ${fonts.hand}`;
        pen.fillText("go and have a look", 0, 0);
        pen.restore();
      }
      pen.font = `400 38px ${fonts.sans}`;
      pen.fillStyle = MUTED;
      const last = wrap(pen, page.foot, WIDTH).length;
      write(pen, page.foot, 1150 - (last - 1) * 52, 52);
      break;
    }
  }

  // The shade where the page goes down into the fold.
  pen.globalCompositeOperation = "source-over";
  const [fold, away] = side === "left" ? [PAGE.width, -1] : [0, 1];
  const shade = pen.createLinearGradient(fold, 0, fold + away * 130, 0);
  shade.addColorStop(0, "rgb(58 32 12 / 0.3)");
  shade.addColorStop(0.35, "rgb(58 32 12 / 0.1)");
  shade.addColorStop(1, "rgb(58 32 12 / 0)");
  pen.fillStyle = shade;
  pen.fillRect(0, 0, PAGE.width, PAGE.height);
  return canvas;
}

/** Where the address is on the last page (from the top), which is a link. */
export const NOW = { y: 236, height: 130 };
