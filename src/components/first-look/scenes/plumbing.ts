import { clamp } from "@/lib/ease";
import { fit as arrange } from "../fit";
import type { LettersId } from "../tune";
import {
  blend,
  dice,
  disc,
  fill,
  natural,
  put,
  roundRect,
  sheet,
  Spring,
  TAU,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";
import { foot, strokes } from "./strokes";

/* The name in glass pipe, on copper mains, over a bath. The valve fills the letters with water. */

const COPPER = ["#5e2a12", "#b9622e", "#e08d55", "#ffd9b8"];

type Bend = {
  /** How thick the uprights are, on a letter that's 10 high, and everything else compared to them. */
  thick: number;
  rest?: number;
  /** How wide the letters are. */
  wide: number;
  /** How far over the top hangs. */
  lean?: number;
};
const DRAWN: Bend = { thick: 2.5, wide: 1 };
/** You can't set pipe in a typeface. But you can bend it the way one looks. */
const BENDS: Record<LettersId, Bend> = {
  classic: { thick: 2.4, rest: 0.5, wide: 1.05 },
  friendly: { thick: 3.3, wide: 1.2 },
  tall: { thick: 2.1, wide: 0.58 },
  sturdy: { thick: 3.9, rest: 0.72, wide: 1.45 },
  fancy: { thick: 2.5, rest: 0.66, wide: 1, lean: 2.8 },
  modern: { thick: 1.4, wide: 1.12 },
  showy: { thick: 3.9, rest: 0.3, wide: 1.2 },
};

type Tube = {
  x: number;
  /** The top of the letter, and its foot. */
  y: number;
  foot: number;
  w: number;
  empty: HTMLCanvasElement;
  full: HTMLCanvasElement;
  level: Spring;
  wait: number;
  bubbles: { x: number; at: number; speed: number; r: number }[];
};

const plumbing: MakeScene = ({ name, font, letters: picked }) => {
  const roll = dice(name);
  let room: Room;
  let bend = DRAWN;
  let u = 10;
  let pad = 20;
  let tubes: Tube[] = [];
  let copper: HTMLCanvasElement;
  let wall: HTMLCanvasElement;
  let valve = { x: 0, y: 0, r: 40, turn: 0 };
  let spout = { x: 0, y: 0 };
  let bath = 0;
  let clock = 0;
  let on = true;
  let since = 0.4;
  let flow = 0;
  const duck = { x: 0, vx: 0 };
  let splash: { x: number; y: number; vx: number; vy: number }[] = [];

  /** Where the bath's surface is at x. */
  const surface = (x: number) =>
    bath +
    Math.sin(x * 0.011 + clock * 1.4) * 4 +
    Math.sin(x * 0.023 - clock * 2.1) * 2.5 +
    Math.exp(-(((x - spout.x) / 60) ** 2)) * Math.sin(clock * 14) * 4 * flow;

  /** A pipe along a path: dark at its edges, with a light along the top. */
  function pipe(pen: Pen, path: Path2D, wide: number, colors: string[]) {
    pen.lineJoin = pen.lineCap = "round";
    [1, 0.84, 0.46, 0.13].forEach((share, i) => {
      pen.save();
      pen.translate(-wide * [0, 0, 0.1, 0.17][i], -wide * [0, 0, 0.1, 0.19][i]);
      pen.strokeStyle = colors[i];
      pen.lineWidth = wide * share;
      pen.stroke(path);
      pen.restore();
    });
  }

  function collar(pen: Pen, x: number, y: number, wide: number, across: boolean) {
    const [w, h] = across ? [wide * 0.5, wide * 1.36] : [wide * 1.36, wide * 0.5];
    const gradient = across
      ? pen.createLinearGradient(0, y - h / 2, 0, y + h / 2)
      : pen.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    pen.fillStyle = blend(gradient, ["#6d3316", "#f3b182", "#c56d37", "#5e2a12"]);
    roundRect(pen, x - w / 2, y - h / 2, w, h, wide * 0.12);
    pen.fill();
  }

  function tile() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    wall = canvas;
    pen.fillStyle = "#8fd2c4";
    pen.fillRect(0, 0, w, h);
    const side = Math.max(44, Math.min(w, h) * 0.105);
    const tones = ["#b9e8dc", "#b1e3d6", "#c1ece1", "#b5e6d9"];
    for (let y = -side * 0.4; y < bath + 20; y += side) {
      for (let x = (w % side) / 2 - side; x < w; x += side) {
        pen.fillStyle = roll.one(tones);
        roundRect(pen, x + 1.5, y + 1.5, side - 3, side - 3, 4);
        pen.fill();
        pen.fillStyle = "rgba(255,255,255,.34)";
        pen.fillRect(x + 5, y + 4, side - 10, 2);
      }
    }
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, scale, words } = room;
      const wanted = picked();
      bend = wanted ? BENDS[wanted] : DRAWN;
      const { thick, rest = 1, wide: stretch, lean = 0 } = bend;
      bath = words.y - h * 0.045;
      const r = narrow ? 30 : Math.min(62, h * 0.075);
      const right = free.x + free.w - r;
      const wide = narrow ? free.w : right - r * 1.9 - free.x;
      const high = bath - free.y - (narrow ? r * 3.4 : r * 1.5);
      // A line is 10 high, and there's room for a main under it.
      const line = 15.6;
      const lay = (text: string) => strokes(text, (thick + 1.2) / stretch);
      const long = (text: string) => lay(text).width * stretch + lean + thick;
      const { lines } = arrange(
        name,
        { leading: 1, lines: narrow ? 5 : 3, tallest: 0.62 },
        wide / high,
        (text) => long(text) / line,
      );
      const laid = lines.map(lay);
      u = Math.min(wide / Math.max(...lines.map(long)), high / (lines.length * line), (h * 0.62) / line);
      const t = thick * u;
      pad = t * 0.75;
      const top = free.y + (high - lines.length * line * u) * 0.5 + t * 0.7;

      const [sheet_, pen] = sheet(w, h, scale);
      copper = sheet_;
      const main = t * 0.5;
      const mains = laid.map((_, i) => top + (i * line + 10 + 2.9) * u);
      const last = mains[mains.length - 1];
      spout = { x: right, y: bath - (narrow ? 22 : 34) };
      const run = new Path2D(`M-40 ${mains[0]}H${right}V${spout.y}`);
      tubes = [];
      const risers = new Path2D();
      const feet: [number, number][] = [];
      laid.forEach(({ letters, width }, i) => {
        if (i) run.addPath(new Path2D(`M-40 ${mains[i]}H${right}`));
        const left = free.x + (wide - (width * stretch + lean) * u) / 2;
        const y = top + i * line * u;
        for (const { text, d, x, w: own } of letters) {
          const across = own * stretch + lean;
          const stand = d ? foot(d) : { x: own / 2, y: 10 };
          const [fx, fy] = [left + ((x + stand.x) * stretch + lean * (1 - stand.y / 10)) * u, y + stand.y * u];
          risers.addPath(new Path2D(`M${fx} ${fy}V${mains[i]}`));
          feet.push([fx, mains[i]]);
          const [cw, ch] = [across * u + pad * 2, 10 * u + pad * 2];
          const draw = (full: boolean) => {
            const [canvas, on_] = sheet(cw, ch, scale);
            on_.translate(pad, pad);
            if (d) {
              const path = new Path2D();
              const high = u / rest;
              path.addPath(new Path2D(d), new DOMMatrix([stretch * u, 0, -lean * 0.1 * u, high, lean * u, 0]));
              glass(on_, path, t, rest, full);
            } else {
              on_.font = font(12 * u);
              on_.fillStyle = full ? "#1787dc" : "rgba(255,255,255,.75)";
              on_.strokeStyle = "#0e4f63";
              on_.lineWidth = t * 0.1;
              on_.fillText(text, 0, 10 * u);
              on_.strokeText(text, 0, 10 * u);
            }
            return canvas;
          };
          tubes.push({
            x: left + x * stretch * u,
            y,
            foot: y + 10 * u + t / 2,
            w: across * u,
            empty: draw(false),
            full: natural(() => draw(true)),
            level: new Spring(0, 26, 4.2),
            wait: (left + x * stretch * u) / w / 1.1 + i * 0.35,
            bubbles: Array.from({ length: 3 }, () => ({
              x: roll(),
              at: roll(),
              speed: roll.between(0.15, 0.5),
              r: roll.between(0.07, 0.17),
            })),
          });
        }
      });
      natural(() => {
        pipe(pen, risers, main * 0.86, COPPER);
        pipe(pen, run, main, COPPER);
        for (const [x, y] of feet) collar(pen, x, y, main, false);
        for (const y of mains) collar(pen, right - main * 1.5, y, main, true);
        collar(pen, right, spout.y, main * 1.12, false);
      });
      valve = { ...valve, x: right, y: narrow ? spout.y - r * 1.5 : (last + spout.y) / 2, r };
      if (!narrow && spout.y - last < r * 1.6) valve.y = mains[0];
      tile();
      if (!duck.x) duck.x = w * 0.42;
    },
    step({ now, dt, hand }) {
      clock = now;
      const { w } = room;
      flow += ((on && clock > since ? 1 : 0) - flow) * Math.min(1, dt * 4);
      valve.turn += ((on ? Math.PI * 2.5 : 0) - valve.turn) * Math.min(1, dt * 3.2);
      for (const tube of tubes) {
        tube.level.to =
          on && clock > since + tube.wait ? 1 : !on && clock > since + tube.wait * 0.4 ? 0 : tube.level.to;
        // Where the hand passes, it goes up and down.
        const near = Math.exp(-(((tube.x + tube.w / 2 - hand.x) / (u * 9)) ** 2));
        if (tube.level.at > 0.2) tube.level.speed += near * clamp(hand.vy / 420, -3, 3) * -dt * 9;
        tube.level.step(dt);
        for (const bubble of tube.bubbles) bubble.at = (bubble.at + bubble.speed * dt * (0.6 + near * 3)) % 1;
      }
      const pull = clamp((hand.x - duck.x) / w, -0.5, 0.5);
      duck.vx += (pull * w * 1.3 - duck.vx * 2.2) * dt;
      duck.x = clamp(duck.x + duck.vx * dt, 40, w - 40);
      if (flow > 0.5 && roll() < 0.4) {
        splash.push({
          x: spout.x + roll.between(-8, 8),
          y: surface(spout.x),
          vx: roll.between(-90, 90),
          vy: roll.between(-190, -60),
        });
      }
      for (const drop of splash) {
        drop.vy += 800 * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
      }
      splash = splash.filter(({ x, y }) => y < surface(x) + 6);
    },
    draw(pen) {
      const { w, h, scale, narrow } = room;
      pen.drawImage(wall, 0, 0, w, h);
      if (flow > 0.02) {
        const wide = u * bend.thick * 0.34 * flow;
        const across = pen.createLinearGradient(spout.x - wide, 0, spout.x + wide, 0);
        pen.fillStyle = natural(() => blend(across, ["#4fb4ee", "#d8f3ff", "#2a92dd"]));
        roundRect(pen, spout.x - wide / 2, spout.y, wide, surface(spout.x) - spout.y + 8, wide / 2);
        pen.fill();
      }
      pen.drawImage(copper, 0, 0, w, h);
      const over = (bend.lean ?? 0) * u;
      for (const { x, y, w: across, empty, full, level, bubbles } of tubes) {
        const [cw, ch] = [across + pad * 2, 10 * u + pad * 2];
        pen.drawImage(empty, x - pad, y - pad, cw, ch);
        const up = clamp(level.at, 0, 1.02);
        const cut = (ch - pad * 0.4) * (1 - up);
        if (up > 0.01 && cut < ch - 1) {
          pen.drawImage(full, 0, cut * scale, full.width, (ch - cut) * scale, x - pad, y - pad + cut, cw, ch - cut);
          for (const bubble of bubbles) {
            const by = y + 10 * u * (1 - bubble.at);
            if (by < y - pad + cut + 6) continue;
            // They keep to the uprights at either end of the letter.
            const upright = x + (bubble.x < 0.5 ? 0 : across - over) + over * bubble.at;
            const bx = upright + Math.sin(bubble.at * 20 + bubble.x * 9) * u * bend.thick * 0.14;
            disc(pen, bx, by, bubble.r * u * bend.thick * 0.8, "rgba(255,255,255,.62)");
          }
        }
      }
      drawValve(pen);

      const top = new Path2D();
      top.moveTo(0, h);
      for (let x = 0; x <= w + 16; x += 16) top.lineTo(x, surface(x));
      top.lineTo(w, h);
      put(pen, duck.x, surface(duck.x) + 6, () => natural(() => drawDuck(pen)), {
        size: narrow ? 0.62 : clamp(h / 900, 0.7, 1.15),
        wide: (duck.vx < 0 ? -1 : 1) * (narrow ? 0.62 : clamp(h / 900, 0.7, 1.15)),
        turn: Math.sin(clock * 2.2) * 0.07 + clamp(duck.vx / 2600, -0.12, 0.12),
      });
      const down = pen.createLinearGradient(0, bath, 0, h);
      pen.fillStyle = natural(() => blend(down, ["#1b79c0", "#0c5596"]));
      pen.fill(top);
      pen.strokeStyle = "rgba(226,247,255,.85)";
      pen.lineWidth = 3;
      pen.beginPath();
      for (let x = 0; x <= w + 16; x += 16) pen.lineTo(x, surface(x));
      pen.stroke();
      for (const { x, y } of splash) disc(pen, x, y, 3.2, "#c8ecff");
    },
    tap(x, y) {
      if (Math.hypot(x - valve.x, y - valve.y) < valve.r * 1.5) return void turn();
      for (const tube of tubes) {
        const near = Math.exp(-(((tube.x + tube.w / 2 - x) / (u * 12)) ** 2));
        tube.level.speed -= near * 3.4;
      }
      duck.vx += (x > duck.x ? 1 : -1) * 120;
    },
    play: () => turn(),
  };

  function turn() {
    on = !on;
    since = clock + 0.15;
    return on ? "Turn it off" : "Turn it on";
  }

  /** `rest` is how thick anything that isn't upright is, compared to `t`. */
  function glass(pen: Pen, path: Path2D, t: number, rest: number, full: boolean) {
    pen.lineJoin = pen.lineCap = "round";
    const passes: [string, number, number][] = full
      ? [
          ["#0b4a78", 1, 0],
          ["#c9f0ff", 0.86, 0],
          ["#1a86db", 0.72, 0],
          ["#46b0f5", 0.36, 0.1],
          ["#ffffff", 0.11, 0.2],
        ]
      : [
          ["#0e4f63", 1, 0],
          ["#e9fbf7", 0.86, 0],
          ["#cdeee6", 0.62, 0],
          ["#ffffff", 0.11, 0.2],
        ];
    for (const [color, share, up] of passes) {
      pen.save();
      pen.translate(-t * up, -t * up * rest);
      pen.scale(1, rest);
      pen.strokeStyle = color;
      pen.lineWidth = t * share;
      pen.stroke(path);
      pen.restore();
    }
  }

  function drawValve(pen: Pen) {
    const { x, y, r, turn: angle } = valve;
    disc(pen, x + r * 0.08, y + r * 0.14, r * 1.02, "rgba(10,70,70,.25)");
    put(
      pen,
      x,
      y,
      () => {
        for (const [color, wide] of [
          ["#8d1218", 0.27],
          ["#e2262e", 0.19],
        ] as const) {
          pen.strokeStyle = color;
          pen.lineWidth = r * wide;
          pen.beginPath();
          pen.arc(0, 0, r * 0.86, 0, TAU);
          for (let i = 0; i < 5; i++) {
            const at = (i / 5) * TAU;
            pen.moveTo(0, 0);
            pen.lineTo(Math.cos(at) * r * 0.82, Math.sin(at) * r * 0.82);
          }
          pen.stroke();
        }
        pen.strokeStyle = "#ff8a86";
        pen.lineWidth = r * 0.05;
        pen.beginPath();
        pen.arc(0, 0, r * 0.9, 3.4 - angle, 4.6 - angle);
        pen.stroke();
        disc(pen, 0, 0, r * 0.24, "#8d1218");
        disc(pen, 0, 0, r * 0.15, "#f3b182");
      },
      { turn: angle },
    );
  }

  /** On the water at 0, 0, looking to the right */
  function drawDuck(pen: Pen) {
    fill(
      pen,
      "#ffcf1f",
      "M-58 4C-72-26-58-46-44-36C-28-24-8-28 6-36C-6-58 4-92 36-92C66-92 78-66 68-46C80-30 70 6 44 12H-34C-46 12-54 10-58 4Z",
    );
    fill(pen, "#f0ad00", "M-38-12C-26-30 6-30 18-14C8 2-24 6-38-12Z");
    fill(pen, "#ff7a1a", "M66-70C82-74 98-68 100-62C98-54 82-52 68-56Z");
    pen.strokeStyle = "#c44f00";
    pen.lineWidth = 2.6;
    pen.beginPath();
    pen.moveTo(70, -62);
    pen.lineTo(94, -62);
    pen.stroke();
    disc(pen, 47, -70, 6.6, "#1c1a22");
    disc(pen, 45, -72.4, 2.2, "#fff");
    pen.fillStyle = "rgba(255,255,255,.6)";
    pen.beginPath();
    pen.ellipse(22, -78, 9, 4.6, -0.6, 0, TAU);
    pen.fill();
  }
};

export default plumbing;
