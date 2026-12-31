import { clamp, smooth } from "@/lib/ease";
import { fit as arrange } from "../fit";
import {
  dice,
  fill,
  lerp,
  put,
  roundRect,
  sheet,
  TAU,
  tiles,
  type MakeScene,
  type Pen,
  type Point,
  type Room,
} from "./kit";

/* Alphabet blocks in front of a crayon drawing. They hop when the hand goes by, and they can be knocked over. */

const COLORS = [
  { face: "#ee3b34", top: "#ff8273", side: "#b3201b", ink: "#d42a23" },
  { face: "#2f7df0", top: "#86b8ff", side: "#1a55b5", ink: "#1f63d0" },
  { face: "#ffc21c", top: "#ffe38a", side: "#cf9400", ink: "#c97a00" },
  { face: "#2fb35a", top: "#86e09f", side: "#1b7a3a", ink: "#1f8a44" },
  { face: "#8a55e0", top: "#bd9bf7", side: "#5f32a8", ink: "#7440cc" },
  { face: "#ff7f1f", top: "#ffb27a", side: "#c25a00", ink: "#d96200" },
];
/** What's on the blocks that aren't part of the name, drawn around 0, 0 and about 60 high. */
const PICTURES = [
  "M0-32L9.4-11.4L31-9L15 6.4L19.4 28.6L0 17.4L-19.4 28.6L-15 6.4L-31-9L-9.4-11.4Z",
  "M0 28C-44 0-34-30-14-28C-4-27 0-18 0-14C0-18 4-27 14-28C34-30 44 0 0 28Z",
  "M2-14C14-26 32-14 30 6C28 24 16 34 2 28C-12 34-26 24-28 6C-30-14-12-26 2-14ZM2-16C0-26 4-34 12-36C14-26 10-20 2-16Z",
  "M-30 26L0-28L30 26Z",
  "M0-28A28 28 0 010 28A28 28 0 010-28Z",
  "M-14-34A14 14 0 010-20A14 14 0 0114-34A14 14 0 0120-8L20 24H-20V-8A14 14 0 01-14-34Z",
];
/** How far back a block goes, in block sizes. */
const [DEEP_X, DEEP_Y] = [0.19, 0.15];

type Block = {
  home: Point;
  x: number;
  y: number;
  turn: number;
  vx: number;
  vy: number;
  spin: number;
  picture: HTMLCanvasElement;
  row: number;
  /** Seconds until it goes back to its place. */
  loose: number;
  rested: number;
};

const school: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let blocks: Block[] = [];
  /** The same drawing three times over, a little different, so that it wiggles. */
  let drawings: HTMLCanvasElement[] = [];
  let s = 100;
  let floor = 0;
  let clock = 0;

  function carve(draw: (pen: Pen, ink: string) => void, { face, top, side, ink }: (typeof COLORS)[number]) {
    const [canvas, pen] = sheet(s * 1.24, s * 1.2, room.scale);
    pen.translate(s * 0.02, s * (DEEP_Y + 0.02));
    pen.lineJoin = "round";
    pen.lineWidth = s * 0.03;
    const panel = (color: string, points: [number, number][]) => {
      pen.fillStyle = pen.strokeStyle = color;
      pen.beginPath();
      for (const [x, y] of points) pen.lineTo(x * s, y * s);
      pen.closePath();
      pen.fill();
      pen.stroke();
    };
    panel(top, [
      [0.02, 0.02],
      [0.02 + DEEP_X, 0.02 - DEEP_Y],
      [0.98 + DEEP_X, 0.02 - DEEP_Y],
      [0.98, 0.02],
    ]);
    panel(side, [
      [0.98, 0.02],
      [0.98 + DEEP_X, 0.02 - DEEP_Y],
      [0.98 + DEEP_X, 0.98 - DEEP_Y],
      [0.98, 0.98],
    ]);
    pen.fillStyle = face;
    roundRect(pen, 0, 0, s, s, s * 0.05);
    pen.fill();
    pen.fillStyle = "#fff8e8";
    roundRect(pen, s * 0.095, s * 0.095, s * 0.81, s * 0.81, s * 0.1);
    pen.fill();
    pen.translate(s / 2, s / 2);
    draw(pen, ink);
    return canvas;
  }

  /** A crayon line: a few rough passes over the same points. */
  function crayon(pen: Pen, wobble: ReturnType<typeof dice>, points: Point[], color: string, wide: number) {
    pen.strokeStyle = color;
    pen.lineCap = pen.lineJoin = "round";
    for (let pass = 0; pass < 3; pass++) {
      pen.globalAlpha = 0.5;
      pen.lineWidth = wide * wobble.between(0.5, 0.95);
      pen.beginPath();
      for (const { x, y } of points)
        pen.lineTo(x + wobble.between(-0.3, 0.3) * wide, y + wobble.between(-0.3, 0.3) * wide);
      pen.stroke();
    }
    pen.globalAlpha = 1;
  }

  function drawPaper(seed: number) {
    const { w, h } = room;
    const [canvas, pen] = sheet(w, h, Math.min(1, room.scale));
    const wobble = dice(seed);
    pen.fillStyle = "#c3e8ff";
    pen.fillRect(0, 0, w, h);
    const unit = Math.min(w, h) / 100;
    const arc = (x: number, y: number, r: number, from: number, to: number) =>
      Array.from({ length: 26 }, (_, i) => {
        const angle = lerp(from, to, i / 25);
        return { x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r };
      });
    /** Colored in from side to side, the way children do */
    const scribble = (x: number, y: number, rx: number, ry: number, color: string, wide: number) => {
      const points: Point[] = [];
      const lines = Math.round((ry * 2) / (wide * 0.95));
      for (let i = 0; i <= lines; i++) {
        const at = (i / lines) * 2 - 1;
        const half = Math.sqrt(Math.max(0, 1 - at * at)) * rx;
        points.push({ x: x + (i % 2 ? half : -half) + at * ry * 0.35, y: y + at * ry });
      }
      crayon(pen, wobble, points, color, wide);
    };
    // Rainbow
    const [rx, ry, r] = [w * 0.16, floor, Math.min(w * 0.34, h * 0.62)];
    ["#ee3b34", "#ff8a1f", "#ffcf2e", "#2fb35a", "#2f7df0", "#8a55e0"].forEach((color, i) =>
      crayon(pen, wobble, arc(rx, ry, r - i * unit * 3.1, Math.PI, TAU), color, unit * 2.7),
    );
    // Sun
    const [sx, sy, sr] = [w * 0.83, h * 0.26, unit * 13];
    scribble(sx, sy, sr, sr, "#ffc21c", unit * 2);
    crayon(pen, wobble, arc(sx, sy, sr, 0, TAU), "#ff9d1f", unit * 1.2);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU + 0.1;
      const [from, to] = [sr * 1.25, sr * (i % 2 ? 1.75 : 1.55)];
      crayon(
        pen,
        wobble,
        [0, 0.5, 1].map((t) => ({
          x: sx + Math.cos(angle) * lerp(from, to, t),
          y: sy + Math.sin(angle) * lerp(from, to, t),
        })),
        "#ffb01c",
        unit * 1.5,
      );
    }
    for (const [cx, cy, size] of [
      [0.4, 0.13, 1],
      [0.62, 0.36, 0.8],
      [0.05, 0.34, 0.9],
      [0.97, 0.5, 1],
    ]) {
      for (const [ox, oy, wide] of [
        [-8, 1, 7],
        [0, -3, 9],
        [9, 1, 7],
      ])
        scribble(
          cx * w + ox * unit * size,
          cy * h + oy * unit * size,
          wide * unit * size,
          wide * 0.66 * unit * size,
          "#ffffff",
          unit * 1.7,
        );
    }
    // Grass and flowers along the table's edge
    for (let i = 0; i < w / (unit * 2.4); i++) {
      const x = i * unit * 2.4 + wobble.between(-1, 1) * unit;
      const tall = unit * (3 + ((i * 7) % 5));
      crayon(
        pen,
        wobble,
        [
          { x, y: floor + 4 },
          { x: x + unit * (((i * 3) % 5) - 2) * 0.4, y: floor - tall },
        ],
        i % 3 ? "#3fae55" : "#7ccf4d",
        unit * 0.95,
      );
    }
    [0.05, 0.3, 0.52, 0.71, 0.95].forEach((at, i) => {
      const [x, y] = [at * w, floor - unit * (13 + (i % 3) * 3)];
      crayon(
        pen,
        wobble,
        [
          { x, y: floor },
          { x: x + unit * 0.6, y: (floor + y) / 2 },
          { x, y },
        ],
        "#3fae55",
        unit * 1.1,
      );
      for (let p = 0; p < 6; p++) {
        const angle = (p / 6) * TAU;
        scribble(
          x + Math.cos(angle) * unit * 2.6,
          y + Math.sin(angle) * unit * 2.6,
          unit * 1.7,
          unit * 1.7,
          ["#ff6fae", "#ff7f1f", "#ee3b34"][i % 3],
          unit * 0.9,
        );
      }
      scribble(x, y, unit * 1.7, unit * 1.7, "#ffcf2e", unit * 0.9);
    });
    return canvas;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      floor = words.y - h * 0.03;
      const high = floor - free.y - h * 0.01;
      const lines = arrange(
        name,
        { leading: 1, lines: narrow ? 6 : 3, tallest: 0.6 },
        free.w / high,
        (text) => tiles(text).length,
      ).lines.map(tiles);
      const longest = Math.max(...lines.map((line) => line.length));
      s = Math.min((free.w * 0.97) / longest, (high * 0.95) / (lines.length + 0.16), h * 0.27);
      blocks = [];
      let count = Math.floor(roll() * 6);
      // A few more on top where there's a lot of sky left
      for (let more = lines[0].length - 2; more > 0 && (lines.length + 1.5) * s < high * 0.72; more -= 2)
        lines.unshift(Array(more).fill(""));
      for (let row = lines.length - 1; row >= 0; row--) {
        const y = floor - (lines.length - row) * s;
        // Every row has to be at least as wide as the ones it carries.
        const above = Math.max(...lines.slice(0, row + 1).map((line) => line.length));
        const spare = Math.max(0, above - lines[row].length);
        const [before, after] = [Math.floor(spare / 2), Math.ceil(spare / 2)];
        const cells = [...Array<string>(before).fill(""), ...lines[row], ...Array<string>(after).fill("")];
        const left = w / 2 - ((cells.length + DEEP_X) * s) / 2;
        cells.forEach((letter, i) => {
          const color = COLORS[count++ % COLORS.length];
          const picture = letter.trim()
            ? carve((pen, ink) => {
                pen.fillStyle = ink;
                pen.font = font(s * 0.74);
                pen.textAlign = "center";
                const { width, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(letter);
                const size = Math.min(1, (s * 0.7) / width, (s * 0.66) / (up + down));
                pen.font = font(s * 0.74 * size);
                pen.fillText(letter, 0, ((up - down) / 2) * size);
              }, color)
            : carve((pen, ink) => {
                pen.scale(s / 100, s / 100);
                fill(pen, ink, PICTURES[count % PICTURES.length]);
              }, color);
          const home = { x: left + i * s, y };
          blocks.push({
            home,
            ...home,
            y: y - h * (0.7 + (lines.length - row) * 0.25) - roll() * h * 0.2,
            turn: 0,
            vx: 0,
            vy: 0,
            spin: 0,
            picture,
            row,
            loose: 0,
            rested: 1,
          });
        });
      }
      drawings = [1, 2, 3].map(drawPaper);
    },
    step({ now, dt, hand }) {
      clock = now;
      for (const block of blocks) {
        const middle = { x: block.x + s / 2, y: block.y + s / 2 };
        if (block.loose > 0) {
          block.loose -= dt;
          block.vy += room.h * 3.4 * dt;
          if (block.y > floor - s && block.vy > 0) {
            block.y = floor - s;
            block.vy *= -0.34;
            block.vx *= 0.7;
            block.spin *= 0.55;
            // It ends up on one of its sides.
            block.turn += (Math.round(block.turn / (TAU / 4)) * (TAU / 4) - block.turn) * 0.5;
          }
          if ((block.x < 0 && block.vx < 0) || (block.x > room.w - s && block.vx > 0)) block.vx *= -0.5;
          block.rested = 0;
        } else if (block.rested < 1) {
          // Back where it belongs, in an arc
          block.rested = Math.min(1, block.rested + dt / 0.55);
          const share = smooth(block.rested);
          block.x += (block.home.x - block.x) * share;
          block.y += (block.home.y - block.y) * share;
          block.turn += (Math.round(block.turn / TAU) * TAU - block.turn) * share;
          Object.assign(block, { vx: 0, vy: 0, spin: 0 });
        } else {
          block.vy += room.h * 3.6 * dt;
          if (block.y >= block.home.y && block.vy > 0) {
            const bounce = block.vy > room.h * 0.5 ? -0.26 : 0;
            block.y = block.home.y;
            block.vy *= bounce;
            block.spin *= 0.3;
          }
          block.spin += (-block.turn * 160 - block.spin * 12) * dt;
          const near = Math.hypot(middle.x - hand.x, middle.y - hand.y) < s * 0.62;
          const still = block.y >= block.home.y - 1;
          if (near && still && Math.hypot(hand.vx, hand.vy) > 90) {
            block.vy = -room.h * 0.52;
            block.spin = clamp(hand.vx / 220, -3, 3);
          }
        }
        block.x += block.vx * dt;
        block.y += block.vy * dt;
        block.turn += block.spin * dt;
      }
    },
    draw(pen) {
      const { w, h } = room;
      pen.drawImage(drawings[Math.floor(clock * 5) % 3], 0, 0, w, h);
      pen.fillStyle = "#ffd23f";
      pen.fillRect(0, floor, w, h - floor);
      pen.fillStyle = "#ffe48a";
      pen.fillRect(0, floor, w, 5);
      const loose = blocks.some((block) => block.rested < 1);
      const order = loose ? [...blocks].sort((a, b) => b.y - a.y || a.x - b.x) : blocks;
      for (const { x, y, turn, picture } of order) {
        put(
          pen,
          x + s / 2,
          y + s / 2,
          () => pen.drawImage(picture, -s * 0.52, -s * (0.52 + DEEP_Y), s * 1.24, s * 1.2),
          { turn },
        );
      }
    },
    tap(x, y) {
      for (const block of blocks) {
        const near = 1 - Math.hypot(block.x + s / 2 - x, block.y + s / 2 - y) / (s * 1.7);
        if (near <= 0 || block.rested < 1) continue;
        block.vy = -room.h * (0.5 + near * 0.8);
        block.spin = (block.x + s / 2 > x ? 1 : -1) * near * 5;
      }
    },
    play() {
      const rows = Math.max(...blocks.map(({ row }) => row)) + 1;
      for (const block of blocks) {
        const up = rows - block.row;
        block.loose = 1.5 + (rows - block.row) * 0.16 + roll() * 0.12;
        block.vx = room.w * roll.between(0.05, 0.3) * (roll() < 0.24 ? -0.6 : 1);
        block.vy = -room.h * roll.between(0.3, 0.7) * (0.6 + up * 0.3);
        block.spin = roll.between(2, 9) * (roll() < 0.3 ? -1 : 1);
      }
    },
  };
};

export default school;
