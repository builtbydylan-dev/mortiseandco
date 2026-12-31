import { clamp } from "@/lib/ease";
import { fit as arrange } from "../fit";
import { dice, lerp, roundRect, sheet, split, Spring, type MakeScene, type Pen, type Room } from "./kit";

/* The name on the keys of a keyboard as wide as the screen. The visitor's own keyboard presses them too. */

type Cap = {
  /** The letter, or what a spare key says. */
  legend: string;
  x: number;
  y: number;
  w: number;
  tone: "name" | "first" | "spare";
  down: Spring;
  /** When its letter was typed. */
  typed: number;
};

const TONES = {
  name: { side: "#a9adb3", top: "#ffffff", edge: "#e6e8eb", ink: "#15171c" },
  first: { side: "#b83200", top: "#ff5a1f", edge: "#f04a10", ink: "#ffffff" },
  spare: { side: "#8f949c", top: "#d5d8dc", edge: "#c6cace", ink: "#6d737c" },
};
const LEFT = ["esc", "tab", "caps", "shift", "ctrl"];
const RIGHT = ["delete", "enter", "return", "shift", "fn"];

const startup: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let caps: Cap[] = [];
  let unit = 100;
  let board = { y: 0, h: 0 };
  const faces = new Map<string, HTMLCanvasElement>();
  let clock = 0;
  /** When the typing began. */
  let start = 0.35;
  let hand = { x: -1e4, y: 0 };

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h } = room;
      const lines = arrange(
        name,
        { leading: 1, lines: narrow ? 5 : 3, tallest: 0.34 },
        (free.w * 0.985) / (free.h * 0.94),
        (text) => split(text).length,
      ).lines.map(split);
      const longest = Math.max(...lines.map((line) => line.length));
      unit = Math.min((free.w * 0.985) / longest, (free.h * 0.94) / lines.length, h * 0.26);
      // Whole rows of spare keys fill what the name leaves.
      const rows = Math.max(lines.length, Math.floor((free.h * 0.96) / unit));
      const above = Math.floor((rows - lines.length) / 2);
      const pad = unit * 0.16;
      board = { h: rows * unit + pad * 2, y: free.y + (free.h - rows * unit) / 2 - pad + h * 0.01 };
      faces.clear();
      caps = [];
      let typed = 0;
      for (let row = 0; row < rows; row++) {
        const letters = lines[row - above] ?? [];
        const y = board.y + pad + row * unit;
        const count = letters.length || Math.floor(free.w / unit) - (row % 2);
        const left = w / 2 - (count * unit) / 2;
        let x = left;
        const cap = (legend: string, wide: number, tone: Cap["tone"], at: number) =>
          caps.push({
            legend,
            x: at,
            y,
            w: wide,
            tone,
            down: new Spring(0, 620, 26),
            typed: tone === "spare" ? -1 : typed++,
          });
        for (let i = 0; i < count; i++, x += unit) {
          const letter = letters[i] ?? "";
          const first = letter.trim() && (i === 0 || !letters[i - 1].trim());
          if (letter.trim()) cap(letter, unit, first ? "first" : "name", x);
          else cap("", unit, "spare", x);
        }
        // Wide keys run off both sides.
        cap(LEFT[row % LEFT.length], left + unit * 0.3, "spare", -unit * 0.3);
        cap(RIGHT[row % RIGHT.length], w - x + unit * 0.3, "spare", x);
      }
    },
    step({ now, dt, hand: at }) {
      clock = now;
      hand = at;
      for (const cap of caps) {
        const [cx, cy] = [clamp(hand.x, cap.x + unit * 0.3, cap.x + cap.w - unit * 0.3), cap.y + unit / 2];
        const far = Math.hypot(cx - hand.x, cy - hand.y) / unit;
        const typing = cap.typed >= 0 && Math.abs(clock - when(cap) - 0.05) < 0.07;
        cap.down.to = typing ? 1 : clamp(1.15 - far * 1.35) * (at.down ? 1 : 0.86);
        cap.down.step(dt);
      }
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#eceef0";
      pen.fillRect(0, 0, w, h);
      pen.fillStyle = "#b9bdc4";
      pen.fillRect(0, board.y + unit * 0.12, w, board.h);
      pen.fillStyle = "#3a3e46";
      pen.fillRect(0, board.y, w, board.h);
      for (const cap of caps) drawCap(pen, cap);
    },
    tap(x, y) {
      for (const cap of caps) {
        const [dx, dy] = [clamp(x, cap.x, cap.x + cap.w) - x, cap.y + unit / 2 - y];
        const near = 1 - Math.hypot(dx, dy) / (unit * 2.4);
        if (near > 0) cap.down.speed += near * 26;
      }
    },
    key(pressed) {
      const matches = caps.filter(({ legend }) => legend.toLowerCase() === pressed.toLowerCase());
      for (const cap of matches.length ? matches : [roll.one(caps)]) cap.down.speed += 34;
    },
    play: () => void (start = clock + 0.25),
  };

  function when({ typed }: Cap) {
    return start + typed * 0.085;
  }

  function drawCap(pen: Pen, cap: Cap) {
    const { x, y, w, tone } = cap;
    const down = clamp(cap.down.at, -0.4, 1.1);
    const tall = unit * lerp(0.17, 0.03, down);
    const gap = unit * 0.035;
    const { side, edge } = TONES[tone];
    // Its walls, then its top, which comes down onto the board
    pen.fillStyle = side;
    roundRect(pen, x + gap, y + unit * 0.17 - tall + gap, w - gap * 2, unit * 0.83 - gap * 2 + tall, unit * 0.13);
    pen.fill();
    pen.fillStyle = edge;
    const top = y + unit * 0.17 - tall + gap;
    roundRect(pen, x + gap, top, w - gap * 2, unit * 0.8 - gap * 2, unit * 0.13);
    pen.fill();
    const inset = unit * 0.075;
    const face = faceOf(cap, clock > when(cap) || cap.typed < 0);
    pen.drawImage(
      face,
      x + gap + inset,
      top + inset * 0.5,
      w - gap * 2 - inset * 2,
      unit * 0.8 - gap * 2 - inset * 1.6,
    );
  }

  /** The top of a key with its letter on it, drawn once. */
  function faceOf({ legend, tone, w }: Cap, lit: boolean) {
    const id = `${legend} ${tone} ${Math.round(w)} ${lit}`;
    let face = faces.get(id);
    if (face) return face;
    const gap = unit * 0.035;
    const inset = unit * 0.075;
    const [wide, high] = [w - gap * 2 - inset * 2, unit * 0.8 - gap * 2 - inset * 1.6];
    const [canvas, pen] = sheet(wide, high, room.scale);
    const { top, ink } = TONES[tone];
    roundRect(pen, 0, 0, wide, high, unit * 0.1);
    pen.fillStyle = top;
    pen.fill();
    pen.fillStyle = ink;
    pen.textBaseline = "alphabetic";
    if (tone === "spare") {
      pen.font = font(unit * 0.17);
      if (legend) {
        const right = RIGHT.includes(legend) && w > unit;
        pen.textAlign = "left";
        const seen = right
          ? Math.min(wide * 0.12, unit * 0.12)
          : Math.max(unit * 0.12, wide - pen.measureText(legend).width - unit * 0.12);
        pen.fillText(legend, seen, high - unit * 0.14);
      }
    } else if (lit) {
      pen.font = font(unit * 0.52);
      const { width, actualBoundingBoxAscent: up } = pen.measureText(legend);
      const size = Math.min(1, (wide * 0.8) / width);
      pen.font = font(unit * 0.52 * size);
      pen.textAlign = "center";
      pen.fillText(legend, wide / 2, high / 2 + unit * 0.52 * size * (up > unit * 0.36 ? 0.36 : 0.32));
    }
    faces.set(id, (face = canvas));
    return face;
  }
};

export default startup;
