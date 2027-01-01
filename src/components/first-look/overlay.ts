import type { Design } from "./designs";
import { bodyFont } from "./fonts";
import type { Words } from "./kinds";
import { roundRect, sheet, type Box, type Pen } from "./scenes/kit";

/*
 * What the page puts over a design, drawn on a canvas for the homepage computer: the menu, the sentence and the
 * buttons. The sizes are the ones look.module.css comes to in a window as large as the computer's screen.
 */

const [MENU, LINE, BUTTON] = [18.56, 24.32, 19.2];
const SIDE = 56.32;
/** From the middle of a line of text down to the foot of its letters, in ems. */
const DROP = 0.35;

const font = (weight: number, size: number) => `${weight} ${size}px ${bodyFont}`;
export const overlayFonts = [font(600, 20), font(700, 20)];

/** Draws them. Also returns where the menu ends, and the box around the sentence and the buttons. */
export function drawOverlay(design: Design, words: Words, toy: string, w: number, h: number, scale: number) {
  const { "--ink": ink, "--menu": menuInk = ink, "--button": button, "--on-button": onButton } = design.colors;
  const [canvas, pen] = sheet(w, h, scale);

  // The menu
  const first = pill(pen, words.buttons[0], MENU, { weight: 600, line: 1.4 });
  const middle = 30.72 + first.tall / 2;
  let x = SIDE;
  pen.font = font(600, MENU);
  pen.fillStyle = menuInk;
  for (const label of words.nav) {
    pen.fillText(label, x, middle + MENU * DROP);
    x += pen.measureText(label).width + 38.4;
  }
  first.draw(w - SIDE - first.wide, middle, button, onButton);

  // The sentence, and the buttons after it or under it
  pen.font = font(600, LINE);
  const lines = balance(pen, words.line, LINE * 21);
  const tall = lines.length * LINE * 1.32;
  const pills = words.buttons.map((label) => pill(pen, label, BUTTON, { border: 2 }));
  pen.font = font(700, BUTTON);
  const toyWide = pen.measureText(toy).width;
  const does = pills[0].wide + BUTTON * 0.7 + pills[1].wide + BUTTON * 1.5 + toyWide;
  const { tall: doesTall } = pills[0];

  const beside = design.words === "row";
  const centered = design.words === "middle";
  const high = beside ? Math.max(tall, doesTall) : tall + 19.2 + doesTall;
  // A browser counts a balanced sentence as wide as it was before that.
  const sentence = Math.min(pen.measureText(words.line).width, LINE * 21);
  const wide = design.words === "left" ? Math.max(does, sentence) : w - SIDE * 2;
  const box: Box = { x: SIDE, y: h - 38.4 - high, w: wide, h: high + 38.4 };
  const lineAt = beside ? box.y + (high - tall) / 2 : box.y;
  pen.font = font(600, LINE);
  pen.fillStyle = ink;
  lines.forEach((line, i) => {
    const left = centered ? (w - pen.measureText(line).width) / 2 : SIDE;
    pen.fillText(line, left, lineAt + (i + 0.5) * LINE * 1.32 + LINE * DROP);
  });

  x = beside ? w - SIDE - does : centered ? (w - does) / 2 : SIDE;
  const across = beside ? box.y + high / 2 : box.y + high - doesTall / 2;
  pills[0].draw(x, across, button, onButton);
  x += pills[0].wide + BUTTON * 0.7;
  pills[1].draw(x, across, undefined, ink);
  x += pills[1].wide + BUTTON * 1.5;
  pen.font = font(700, BUTTON);
  pen.fillStyle = ink;
  pen.fillText(toy, x, across + 0.7 + BUTTON * DROP);
  pen.fillRect(x, across + 14.1, toyWide, 2.5);

  return { canvas, menu: middle * 2, box };
}

function pill(pen: Pen, label: string, size: number, { weight = 700, line = 1.2, border = 0 }) {
  pen.font = font(weight, size);
  const wide = pen.measureText(label).width + size * 2.6 + border * 2;
  const tall = size * (line + 1.44) + border * 2;
  return {
    wide,
    tall,
    /** From its left end and its middle. Without a color of its own it's an outline. */
    draw(x: number, middle: number, color: string | undefined, ink: string) {
      if (color) {
        pen.fillStyle = color;
        roundRect(pen, x, middle - tall / 2, wide, tall, tall / 2);
        pen.fill();
      } else {
        pen.strokeStyle = ink;
        pen.lineWidth = border;
        roundRect(
          pen,
          x + border / 2,
          middle - tall / 2 + border / 2,
          wide - border,
          tall - border,
          (tall - border) / 2,
        );
        pen.stroke();
      }
      pen.font = font(weight, size);
      pen.fillStyle = ink;
      pen.fillText(label, x + border + size * 1.3, middle + size * DROP);
    },
  };
}

/** Breaks a sentence into as few lines as fit, about equally long, like `text-wrap: balance` does. */
function balance(pen: Pen, text: string, widest: number) {
  const wrap = (limit: number) => {
    const lines = [""];
    for (const word of text.split(" ")) {
      const longer = `${lines.at(-1)} ${word}`.trim();
      if (pen.measureText(longer).width <= limit) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    return lines.filter(Boolean);
  };
  const { length } = wrap(widest);
  let [low, high] = [0, widest];
  for (let i = 0; i < 12; i++) {
    const limit = (low + high) / 2;
    if (wrap(limit).length > length) low = limit;
    else high = limit;
  }
  return wrap(high);
}
