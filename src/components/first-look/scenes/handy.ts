import { clamp } from "@/lib/ease";
import {
  dice,
  disc,
  letters as apart,
  put,
  set,
  shape,
  sheet,
  Spring,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A pegboard where everything has its outline painted behind it. The name hangs there with the tools. */

const [YELLOW, HOLE, PAINT, INK] = ["#ffc224", "#7a5200", "#fff7df", "#201a12"];

/** Every tool hangs from 0, 0 and is about 170 long. */
const TOOLS: [color: string, d: string][][] = [
  // Hammer
  [
    ["#c98a4b", "M-9 30H9L12 168C12 178-12 178-12 168Z"],
    ["#8f5a26", "M-11 120H11L12 168C12 178-12 178-12 168Z"],
    ["#4a4f57", "M-46 2H22C36 2 44 12 46 28L30 24C26 28 20 32 12 32H-46Z"],
    ["#767d88", "M-46 2H-30V32H-46Z"],
  ],
  // Wrench
  [
    ["#5f7486", "M-9 40H9L13 132C30 140 32 162 18 174L8 158H-8L-18 174C-32 162-30 140-13 132Z"],
    ["#7f95a8", "M-24 8L-10 24V38H10V24L24 8C38 24 32 48 10 54H-10C-32 48-38 24-24 8Z"],
  ],
  // Saw
  [
    ["#b8c2cc", "M-20 52L22 52L10 176H-2Z"],
    [
      "#8d98a4",
      "M22 52L10 176L6 170L10 164L7 158L12 152L9 146L13 140L10 134L14 128L12 122L16 116L13 110L17 104L15 98L19 92L16 86L20 80L17 74L21 68L19 62Z",
    ],
    [
      "#d2432b",
      "M-30 6C-10-4 22-4 30 10C38 26 34 46 26 58H-24C-36 44-40 20-30 6ZM-14 18C-20 26-18 38-12 44H12C18 36 18 24 12 18C4 14-8 14-14 18Z",
    ],
  ],
  // Screwdriver
  [
    ["#9aa5b1", "M-5 86H5V160L8 174H-8L-5 160Z"],
    ["#2f6fe0", "M-14 10C-14 0 14 0 14 10V70C14 78 8 82 8 88H-8C-8 82-14 78-14 70Z"],
    ["#6b9bf2", "M-8 14H-3V72H-8ZM3 14H8V72H3Z"],
  ],
  // Pliers
  [
    ["#59616c", "M-14 6C-6 14-4 26-3 40H3C4 26 6 14 14 6C24 22 24 44 12 58H-12C-24 44-24 22-14 6Z"],
    ["#1f9d57", "M-13 52L3 58C-6 90-20 130-22 166C-23 176-38 176-37 164C-34 126-24 84-13 52Z"],
    ["#27b866", "M13 52L-3 58C6 90 20 130 22 166C23 176 38 176 37 164C34 126 24 84 13 52Z"],
  ],
  // Tape measure
  [
    ["#e2e6ea", "M30 92H52V172H46L44 166H34L30 172Z"],
    ["#2b2f36", "M-40 24C-40 6-24-2-4-2H14C36-2 46 14 46 36V80C46 94 40 100 28 100H-26C-38 100-40 92-40 80Z"],
    ["#ff7a1a", "M-26 48A27 27 0 0028 48A27 27 0 00-26 48Z"],
    ["#fff7df", "M-10 48A11 11 0 0012 48A11 11 0 00-10 48Z"],
  ],
  // Paintbrush
  [
    ["#c98a4b", "M-8 8C-8-2 8-2 8 8L13 82H-13Z"],
    ["#b9c1ca", "M-27 80H27V106H-27Z"],
    ["#e9d3a4", "M-27 106H27L22 150H-22Z"],
    ["#e23b6d", "M-24 132H24C24 152 12 172 0 176C-12 172-24 152-24 132Z"],
  ],
  // Level
  [
    ["#d2432b", "M-16 0H16V176H-16Z"],
    ["#f0705a", "M-16 0H-10V176H-16Z"],
    ["#d8f27a", "M-9 72H9V104H-9ZM-9 18H9V34H-9ZM-9 142H9V158H-9Z"],
    ["#6f9a1c", "M-9 82H9V84H-9ZM-9 92H9V94H-9Z"],
  ],
];

type Hanging = {
  /** The hook, and how far below it the thing's middle is. */
  x: number;
  y: number;
  long: number;
  reach: number;
  swing: Spring;
  picture: HTMLCanvasElement;
  outline: HTMLCanvasElement;
  /** Where the hook is on the pictures. */
  hook: { x: number; y: number };
};

const handy: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let board: HTMLCanvasElement;
  let hung: Hanging[] = [];
  let clock = 0;
  let held: Hanging | undefined;

  /** Something ready to hang: its picture and its painted outline, from a function that draws either one. */
  function hang(
    x: number,
    y: number,
    w: number,
    h: number,
    hook: { x: number; y: number },
    draw: (pen: Pen, outline: boolean) => void,
  ) {
    const picture = (outline: boolean) => {
      const [canvas, pen] = sheet(w, h, room.scale);
      pen.translate(hook.x, hook.y);
      pen.lineJoin = "round";
      draw(pen, outline);
      return canvas;
    };
    hung.push({
      x,
      y,
      long: h / 2,
      reach: Math.max(w, h) * 0.5,
      swing: new Spring(0, 34, 0.9),
      picture: picture(false),
      outline: picture(true),
      hook,
    });
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, scale } = room;
      const [sheet_, pen] = sheet(w, h, scale);
      board = sheet_;
      pen.fillStyle = YELLOW;
      pen.fillRect(0, 0, w, h);
      const step = Math.max(17, Math.min(28, Math.min(w, h) * 0.034));
      // No holes where there's something to read
      for (let y = free.y + step / 2; y < room.words.y - step * 0.7; y += step) {
        for (let x = ((w % step) + step) / 2; x < w; x += step) {
          disc(pen, x, y + 0.9, step * 0.115, "#ffe08a");
          disc(pen, x, y, step * 0.105, HOLE);
        }
      }

      hung = [];
      const tall = Math.min(free.h * (narrow ? 0.3 : 0.36), w * (narrow ? 0.42 : 0.3));
      const box = { x: free.x + 6, y: free.y + h * 0.02, w: free.w - 12, h: free.h - tall * 1.12 - h * 0.02 };
      const lettering = set(pen, name.toUpperCase(), {
        font,
        box,
        lines: narrow ? 4 : 2,
        leading: 1.02,
        largest: h * 0.4,
        sit: 0.55,
      });
      const { size } = lettering;
      for (const letter of apart(pen, lettering)) {
        const pad = size * 0.16;
        const high = size * 0.74;
        const hook = { x: letter.w / 2 + pad, y: pad + size * 0.03 };
        hang(
          letter.x + letter.w / 2,
          letter.y - high + size * 0.03,
          letter.w + pad * 2,
          size + pad * 2,
          hook,
          (on, outline) => {
            on.font = lettering.font;
            on.translate(-letter.w / 2, high - size * 0.03);
            on.strokeStyle = PAINT;
            on.lineWidth = size * 0.1;
            if (outline) return on.strokeText(letter.text, 0, 0);
            on.fillStyle = "rgba(110,70,0,.3)";
            on.fillText(letter.text, size * 0.025, size * 0.035);
            on.fillStyle = INK;
            on.fillText(letter.text, 0, 0);
          },
        );
      }
      const count = narrow ? 4 : Math.min(TOOLS.length, Math.floor(free.w / (tall * 0.62)));
      const top = free.y + free.h - tall * 0.98;
      for (let i = 0; i < count; i++) {
        const s = tall / 186;
        hang(free.x + (free.w * (i + 0.5)) / count, top, 130 * s, 200 * s, { x: 62 * s, y: 12 * s }, (on, outline) => {
          on.scale(s, s);
          on.strokeStyle = PAINT;
          on.lineWidth = 13;
          const parts = TOOLS[i];
          if (outline) return parts.forEach(([, d]) => on.stroke(shape(d)));
          on.save();
          on.translate(4, 6);
          on.fillStyle = "rgba(110,70,0,.3)";
          for (const [, d] of parts) on.fill(shape(d));
          on.restore();
          for (const [color, d] of parts) {
            on.fillStyle = color;
            on.fill(shape(d));
          }
        });
      }
      // They were all just hung up.
      for (const it of hung) it.swing.at = roll.between(-0.3, 0.3);
    },
    step({ now, dt, hand }) {
      clock = now;
      if (!hand.down) held = undefined;
      else held ??= hung.find((it) => Math.hypot(it.x - hand.x, it.y + it.long * 0.8 - hand.y) < it.reach);
      for (const it of hung) {
        if (it === held) {
          const to = clamp(Math.atan2(-(hand.x - it.x), Math.max(20, hand.y - it.y)), -1.25, 1.25);
          it.swing.speed = ((to - it.swing.at) / dt) * 0.3;
          it.swing.at += (to - it.swing.at) * Math.min(1, dt * 18);
          continue;
        }
        const near = Math.exp(
          -(((it.x - hand.x) / it.reach) ** 2) - ((it.y + it.long - hand.y) / (it.long * 1.1)) ** 2,
        );
        it.swing.speed -= clamp(hand.vx / 260, -5, 5) * near * dt * 11;
        it.swing.step(dt);
      }
    },
    draw(pen) {
      const { w, h } = room;
      pen.drawImage(board, 0, 0, w, h);
      const place = (picture: HTMLCanvasElement, { hook }: Hanging) =>
        pen.drawImage(picture, -hook.x, -hook.y, picture.width / room.scale, picture.height / room.scale);
      for (const it of hung) put(pen, it.x, it.y, () => place(it.outline, it));
      for (const it of hung) {
        put(pen, it.x, it.y, () => place(it.picture, it), { turn: it.swing.at });
        // The hook
        pen.strokeStyle = "#6b727c";
        pen.lineCap = "round";
        pen.lineWidth = 5;
        pen.beginPath();
        pen.moveTo(it.x, it.y - 9);
        pen.lineTo(it.x, it.y + 1);
        pen.stroke();
        disc(pen, it.x, it.y + 2, 4.4, "#e4e8ec");
      }
    },
    tap(x, y) {
      for (const it of hung) {
        const near = Math.exp(-(((it.x - x) / (it.reach * 1.6)) ** 2) - ((it.y + it.long - y) / (it.long * 2)) ** 2);
        it.swing.speed += near * (it.x > x ? -1 : 1) * 5;
      }
    },
    play() {
      for (const it of hung) it.swing.speed += Math.sin(it.x * 0.03 + clock) * 4 + roll.between(-3, 3);
    },
  };
};

export default handy;
