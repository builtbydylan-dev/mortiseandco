import { clamp, smooth } from "@/lib/ease";
import type { FaceId } from "../faces";
import { fit as arrange } from "../fit";
import {
  dice,
  disc,
  fill,
  put,
  roundRect,
  sheet,
  split,
  Spring,
  TAU,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A poster cut out of magazines. Every letter comes from another one, and the stickers can be thrown around. */

const FACES: FaceId[] = [
  "bowlby",
  "anton",
  "shrikhand",
  "rozha",
  "archivo",
  "chango",
  "caveatBrush",
  "alfa",
  "bungee",
  "luckiest",
];
const PAPERS: [paper: string, ink: string][] = [
  ["#fffdf4", "#16161c"],
  ["#16161c", "#fffdf4"],
  ["#ff4fa3", "#16161c"],
  ["#ffe22e", "#16161c"],
  ["#fffdf4", "#e8291c"],
  ["#ff6a1f", "#fffdf4"],
  ["#76f2c4", "#16161c"],
  ["#e8dfcb", "#16161c"],
  ["#ffe22e", "#2438ff"],
];

type Cutting = {
  letter: string;
  x: number;
  y: number;
  w: number;
  tilt: number;
  picture: HTMLCanvasElement;
  next?: HTMLCanvasElement;
  /** Seconds until it turns over, and how far along that is. */
  flip: number;
  turn: Spring;
  lift: Spring;
  paper: number;
  face: number;
};
type Sticker = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  size: number;
  which: number;
};

const STICKERS: ((pen: Pen, font: (size: number, face?: FaceId) => string) => void)[] = [
  // Smiley
  (pen) => {
    disc(pen, 0, 0, 50, "#ffe22e");
    pen.fillStyle = "#16161c";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(side * 15, -12, 5.5, 10, 0, 0, TAU);
      pen.fill();
    }
    pen.strokeStyle = "#16161c";
    pen.lineWidth = 6;
    pen.lineCap = "round";
    pen.beginPath();
    pen.arc(0, 2, 29, 0.35, Math.PI - 0.35);
    pen.stroke();
  },
  // Bolt
  (pen) => fill(pen, "#ff4fa3", "M14-62L-34 10H-6L-18 62L36-14H6Z"),
  // Cross
  (pen) => {
    pen.fillStyle = "#76f2c4";
    pen.fillRect(-11, -54, 22, 108);
    pen.fillRect(-36, -27, 72, 22);
  },
  // Record
  (pen) => {
    disc(pen, 0, 0, 54, "#16161c");
    pen.strokeStyle = "#4a4a55";
    pen.lineWidth = 1.6;
    for (const r of [46, 39, 32]) {
      disc(pen, 0, 0, r);
      pen.stroke();
    }
    disc(pen, 0, 0, 21, "#ff6a1f");
    disc(pen, 0, 0, 4, "#fffdf4");
  },
  // Heart
  (pen) => fill(pen, "#e8291c", "M0 46C-72 0-56-50-22-48C-6-47 0-32 0-24C0-32 6-47 22-48C56-50 72 0 0 46Z"),
  // Hey!
  (pen, font) => {
    pen.fillStyle = "#ff6a1f";
    pen.beginPath();
    for (let i = 0; i < 28; i++) {
      const r = i % 2 ? 46 : 64;
      pen.lineTo(Math.cos((i / 28) * TAU) * r, Math.sin((i / 28) * TAU) * r);
    }
    pen.fill();
    pen.fillStyle = "#fffdf4";
    pen.font = font(38, "bowlby");
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    put(pen, 0, 3, () => pen.fillText("HEY", 0, 0), { turn: -0.12 });
  },
  // Tape
  (pen) => {
    pen.fillStyle = "#fffdf4";
    roundRect(pen, -62, -40, 124, 80, 9);
    pen.fill();
    pen.fillStyle = "#2438ff";
    roundRect(pen, -50, -29, 100, 47, 5);
    pen.fill();
    pen.fillStyle = "#16161c";
    roundRect(pen, -34, -18, 68, 26, 13);
    pen.fill();
    for (const side of [-1, 1]) disc(pen, side * 21, -5, 8, "#fffdf4");
    pen.beginPath();
    pen.moveTo(-34, 40);
    pen.lineTo(-27, 24);
    pen.lineTo(27, 24);
    pen.lineTo(34, 40);
    pen.fill();
  },
];

const youth: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let s = 100;
  let cuttings: Cutting[] = [];
  let stickers: Sticker[] = [];
  let pictures: HTMLCanvasElement[] = [];
  let ground: HTMLCanvasElement;
  let clock = 0;
  let held: Sticker | undefined;
  let tape: HTMLCanvasElement[] = [];

  const cell = (letter: string) =>
    /[il1.,'’!|]/i.test(letter) ? 0.56 : /[mw&]/i.test(letter) ? 1.04 : letter.trim() ? 0.84 : 0.42;

  /** A letter on a piece of paper that somebody cut out in a hurry */
  function cut(letter: string, w: number, face: number, paper: number) {
    const [wide, high] = [w * 1.5, s * 1.6];
    const [canvas, pen] = sheet(wide, high, room.scale);
    pen.translate(wide / 2, high / 2);
    const [back, ink] = PAPERS[paper];
    const corner = (x: number, y: number) => [
      x * w * 0.5 * roll.between(0.95, 1.12),
      y * s * 0.5 * roll.between(0.94, 1.08),
    ];
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, y]) => corner(x, y));
    const outline = new Path2D();
    for (const [x, y] of corners) outline.lineTo(x, y);
    outline.closePath();
    put(pen, s * 0.03, s * 0.045, () => {
      pen.fillStyle = "rgba(8,10,60,.34)";
      pen.fill(outline);
    });
    pen.save();
    pen.fillStyle = back;
    pen.fill(outline);
    pen.clip(outline);
    const what = roll();
    if (what < 0.22) {
      // Printed dots, larger toward one side
      pen.fillStyle = ink;
      pen.globalAlpha = 0.17;
      const gap = s * 0.075;
      for (let y = -s; y < s; y += gap) {
        for (let x = -w; x < w; x += gap)
          disc(pen, x + ((y / gap) % 2 ? gap / 2 : 0), y, clamp((y + s * 0.5) / s) * gap * 0.55, ink);
      }
      pen.globalAlpha = 1;
    } else if (what < 0.36) {
      pen.fillStyle = "rgba(36,56,255,.28)";
      for (let y = -s * 0.6; y < s; y += s * 0.13) pen.fillRect(-w, y, w * 2, s * 0.016);
      pen.fillStyle = "rgba(232,41,28,.5)";
      pen.fillRect(-w * 0.38, -s, s * 0.018, s * 2);
    } else if (what < 0.48) {
      pen.fillStyle = ink;
      pen.globalAlpha = 0.13;
      for (let x = -w; x < w; x += s * 0.16) {
        put(pen, x, 0, () => pen.fillRect(0, -s, s * 0.07, s * 2), { turn: 0.5 });
      }
      pen.globalAlpha = 1;
    }
    pen.restore();
    const letterFace = FACES[face];
    pen.font = font(100, letterFace);
    const { width, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(letter);
    const size = Math.min((w * 0.82) / width, (s * 0.74) / (up + down), s / 86);
    pen.font = font(100 * size, letterFace);
    pen.fillStyle = ink;
    pen.textAlign = "center";
    pen.fillText(letter, 0, ((up - down) / 2) * size);
    return canvas;
  }

  /** Another face and another paper than it had */
  function restyle(it: Cutting) {
    it.face = (it.face + 1 + Math.floor(roll() * (FACES.length - 1))) % FACES.length;
    it.paper = (it.paper + 1 + Math.floor(roll() * (PAPERS.length - 1))) % PAPERS.length;
    return cut(it.letter, it.w, it.face, it.paper);
  }

  function drawGround() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = "#2438ff";
    pen.fillRect(0, 0, w, h);
    const gap = Math.max(13, Math.min(w, h) * 0.026);
    pen.fillStyle = "#1826cf";
    pen.beginPath();
    for (let y = 0, row = 0; y < h + gap; y += gap * 0.87, row++) {
      for (let x = row % 2 ? gap / 2 : 0; x < w + gap; x += gap) {
        const far = Math.hypot(x - w * 0.82, y - h * 0.2) / Math.hypot(w, h);
        const r = gap * 0.62 * clamp(1.05 - far * 1.9);
        if (r < 0.6) continue;
        pen.moveTo(x + r, y);
        pen.arc(x, y, r, 0, TAU);
      }
    }
    pen.fill();
    ground = canvas;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words, scale } = room;
      const widthOf = (text: string) => split(text).reduce((sum, letter) => sum + cell(letter), 0);
      const { lines } = arrange(
        name.toUpperCase(),
        { leading: 1.06, lines: narrow ? 5 : 3, tallest: 0.6 },
        free.w / free.h,
        widthOf,
      );
      s = Math.min(
        (free.w * 0.98) / Math.max(...lines.map(widthOf)),
        (free.h * 0.96) / (lines.length * 1.06),
        h * 0.42,
      );
      const top = free.y + (free.h - lines.length * 1.06 * s) / 2 + s * 0.53;
      cuttings = [];
      lines.forEach((line, row) => {
        let x = w / 2 - (widthOf(line) * s) / 2;
        for (const letter of split(line)) {
          const wide = cell(letter) * s;
          if (letter.trim()) {
            const face = Math.floor(roll() * FACES.length);
            const last = cuttings.length ? cuttings[cuttings.length - 1].paper : 2;
            const paper = (last + 1 + Math.floor(roll() * (PAPERS.length - 1))) % PAPERS.length;
            cuttings.push({
              letter,
              x: x + wide / 2,
              y: top + row * 1.06 * s + roll.between(-0.035, 0.035) * s,
              w: wide,
              tilt: roll.between(-0.1, 0.1),
              picture: cut(letter, wide, face, paper),
              flip: 0,
              turn: new Spring(roll.between(-1, 1), 110, 9),
              lift: new Spring(0.7, 120, 10),
              paper,
              face,
            });
          }
          x += wide;
        }
      });
      const size = Math.min(1.25, Math.max(0.52, Math.min(w, h) / 760));
      pictures = STICKERS.map((draw) => {
        const [canvas, pen] = sheet(160 * size, 160 * size, scale);
        pen.translate(80 * size, 80 * size);
        pen.scale(size, size);
        // Cut out with a white rim: the sticker itself, in white, a little around where it is
        const [plain, on] = sheet(160 * size, 160 * size, scale);
        on.translate(80 * size, 80 * size);
        on.scale(size, size);
        draw(on, font);
        on.globalCompositeOperation = "source-in";
        on.fillStyle = "#fffdf4";
        on.fillRect(-80, -80, 160, 160);
        for (let i = 0; i < 20; i++) {
          pen.drawImage(plain, -80 + Math.cos((i / 20) * TAU) * 6, -80 + Math.sin((i / 20) * TAU) * 6, 160, 160);
        }
        draw(pen, font);
        return canvas;
      });
      stickers = (
        narrow
          ? [
              [0.88, 0.09],
              [0.14, 0.86],
              [0.84, 0.88],
              [0.12, 0.1],
            ]
          : [
              [0.03, 0.03],
              [0.97, 0.1],
              [0.02, 0.62],
              [0.985, 0.62],
              [0.06, 1.0],
              [0.94, 1.0],
              [0.52, 1.02],
            ]
      ).map(([x, y], i) => ({
        x: free.x + free.w * x,
        // Not on the words
        y: Math.min(free.y + free.h * y, words.y - 66 * size),
        vx: 0,
        vy: 0,
        turn: roll.between(-0.4, 0.4),
        spin: 0,
        size,
        which: (i * (narrow ? 2 : 1)) % STICKERS.length,
      }));
      tape = ["rgba(255,244,190,.78)", "rgba(255,255,255,.62)"].map((color) => {
        const [canvas, pen] = sheet(s * 0.44, s * 0.15, scale);
        pen.fillStyle = color;
        pen.beginPath();
        for (let i = 0; i <= 6; i++) pen.lineTo(i % 2 ? 0 : s * 0.02, (i / 6) * s * 0.15);
        for (let i = 6; i >= 0; i--) pen.lineTo(s * 0.44 - (i % 2 ? 0 : s * 0.02), (i / 6) * s * 0.15);
        pen.fill();
        return canvas;
      });
      drawGround();
    },
    step({ now, dt, hand }) {
      clock = now;
      for (const it of cuttings) {
        const near = Math.exp(-((it.x - hand.x) ** 2 + (it.y - hand.y) ** 2) / (s * s * 0.36));
        it.lift.to = near * 0.16;
        it.turn.speed += near * clamp(hand.vx / 500, -3, 3) * dt * 16;
        it.lift.step(dt);
        it.turn.step(dt);
        if (!it.next) continue;
        it.flip -= dt;
        if (it.flip < -0.16) {
          it.picture = it.next;
          it.next = undefined;
        }
      }
      if (!hand.down) held = undefined;
      else held ??= stickers.findLast((it) => Math.hypot(it.x - hand.x, it.y - hand.y) < 64 * it.size);
      for (const it of stickers) {
        if (it === held) {
          Object.assign(it, { vx: hand.vx, vy: hand.vy, spin: hand.vx / 260 });
          it.x = hand.x;
          it.y = hand.y;
        } else {
          it.vx *= 1 - Math.min(1, dt * 2.6);
          it.vy *= 1 - Math.min(1, dt * 2.6);
          it.spin *= 1 - Math.min(1, dt * 3);
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          const rim = 30 * it.size;
          if ((it.x < rim && it.vx < 0) || (it.x > room.w - rim && it.vx > 0)) it.vx *= -0.7;
          if ((it.y < rim && it.vy < 0) || (it.y > room.h - rim && it.vy > 0)) it.vy *= -0.7;
        }
        it.turn += it.spin * dt;
      }
    },
    draw(pen) {
      const { w, h, scale } = room;
      pen.drawImage(ground, 0, 0, w, h);
      cuttings.forEach(({ x, y, w: wide, tilt, picture, next, flip, turn, lift }, i) => {
        const half = next ? clamp(1 - Math.abs(flip) / 0.16) : 0;
        const shown = next && flip < 0 ? next : picture;
        put(pen, x, y - lift.at * s * 0.3, () => pen.drawImage(shown, -wide * 0.75, -s * 0.8, wide * 1.5, s * 1.6), {
          turn: tilt + turn.at * 0.4,
          size: 1 + lift.at,
          wide: (1 + lift.at) * (1 - smooth(half) * 0.96),
        });
        if (i % 4 === 1) {
          const strip = tape[i % 2];
          put(pen, x, y - s * 0.5, () => pen.drawImage(strip, -s * 0.22, -s * 0.075, s * 0.44, s * 0.15), {
            turn: tilt * -3,
          });
        }
      });
      for (const { x, y, turn, which } of stickers) {
        const picture = pictures[which];
        const side = picture.width / scale;
        put(pen, x, y, () => pen.drawImage(picture, -side / 2, -side / 2, side, side), {
          turn: turn + Math.sin(clock * 1.2 + which) * 0.05,
        });
      }
    },
    tap(x, y) {
      for (const it of cuttings) {
        if (it.next || Math.abs(it.x - x) > it.w / 2 || Math.abs(it.y - y) > s / 2) continue;
        it.flip = 0.16;
        it.next = restyle(it);
      }
    },
    play() {
      cuttings.forEach((it, i) => {
        if (it.next) return;
        it.next = restyle(it);
        it.flip = 0.16 + i * 0.045;
      });
      for (const it of stickers) {
        it.vx += roll.between(-500, 500);
        it.vy += roll.between(-260, 260);
        it.spin += roll.between(-7, 7);
      }
    },
  };
};

export default youth;
