import { clamp, smooth } from "@/lib/ease";
import {
  dice,
  disc,
  fill,
  ink,
  letters as apart,
  put,
  set,
  shape,
  sheet,
  Spring,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* Flowers grow on the letters, and open up where the hand goes. The hand is a butterfly. */

const PETALS = {
  pointed: "M0 0C-22-30-25-74 0-100C25-74 22-30 0 0Z",
  round: "M0 0C-52-18-60-92 0-99C60-92 52-18 0 0Z",
  thin: "M0-8C-14-34-14-93 0-99C14-93 14-34 0-8Z",
};
const LEAF = "M0 0C-32-22-40-74 0-128C40-74 32-22 0 0Z";
const [WING, UNDER_WING] = ["M0 0C14-54 74-80 88-48C96-18 48 6 0 6Z", "M0 4C42 2 72 26 58 52C44 74 10 50 0 12Z"];

const around = (pen: Pen, count: number, size: number, turn: number, draw: (i: number) => void) => {
  for (let i = 0; i < count; i++) put(pen, 0, 0, () => draw(i), { turn: turn + (i / count) * TAU, size });
};
/** A ring of little dots, like the stamens in the middle of a flower. */
function dots(pen: Pen, count: number, far: number, r: number, color: string) {
  for (let i = 0; i < count; i++) {
    disc(pen, Math.cos((i / count) * TAU) * far, Math.sin((i / count) * TAU) * far, r, color);
  }
}

/** Each is drawn around 0, 0, about 100 in radius. */
const species = {
  dahlia(pen: Pen, [a, b, c]: string[]) {
    around(pen, 13, 1, 0, () => fill(pen, a, PETALS.pointed));
    around(pen, 12, 0.82, 0.24, () => fill(pen, b, PETALS.pointed));
    around(pen, 10, 0.62, 0, () => fill(pen, a, PETALS.pointed));
    around(pen, 8, 0.43, 0.3, () => fill(pen, c, PETALS.pointed));
    disc(pen, 0, 0, 13, a);
  },
  poppy(pen: Pen, [a, b]: string[]) {
    around(pen, 5, 1, 0.2, () => fill(pen, b, PETALS.round));
    around(pen, 5, 0.9, 0.2 + TAU / 10, () => fill(pen, a, PETALS.round));
    around(pen, 5, 0.42, 0.2 + TAU / 10, () => fill(pen, b, PETALS.round));
    disc(pen, 0, 0, 19, "#2a1233");
    dots(pen, 13, 30, 4.2, "#2a1233");
    dots(pen, 6, 9, 3, "#f7d774");
  },
  daisy(pen: Pen, [a, b]: string[]) {
    around(pen, 15, 1, 0, () => fill(pen, a, PETALS.thin));
    disc(pen, 0, 0, 27, b);
    dots(pen, 9, 17, 3.4, "rgba(120,60,0,.4)");
  },
  ranunculus(pen: Pen, colors: string[]) {
    [95, 80, 65, 50, 36, 22].forEach((r, i) => {
      const at = i * 2.2;
      disc(pen, Math.cos(at) * i * 2.4, Math.sin(at) * i * 2.4, r, colors[i % 3]);
    });
    disc(pen, 4, 2, 9, "#7fae4c");
  },
  anemone(pen: Pen, [a, b]: string[]) {
    around(pen, 8, 1, 0, () => fill(pen, a, PETALS.round));
    around(pen, 8, 0.5, 0, () => fill(pen, b, PETALS.round));
    disc(pen, 0, 0, 17, "#1f1430");
    dots(pen, 16, 29, 3.6, "#1f1430");
  },
  small(pen: Pen, [a, b]: string[]) {
    for (let i = 0; i < 5; i++) disc(pen, Math.cos((i / 5) * TAU) * 52, Math.sin((i / 5) * TAU) * 52, 40, a);
    disc(pen, 0, 0, 17, b);
  },
};
type Species = keyof typeof species;

/** Three bunches to choose from. */
const BUNCHES: Record<Species, string[]>[] = [
  {
    dahlia: ["#e2304f", "#ff6277", "#ffb4a8"],
    poppy: ["#ff8241", "#e2561c"],
    daisy: ["#ffffff", "#ffc12e"],
    ranunculus: ["#ffb0c5", "#ff87a8", "#ffd6e1"],
    anemone: ["#b81457", "#ffe9f0"],
    small: ["#93c9ff", "#ffe27a"],
  },
  {
    dahlia: ["#6238cf", "#9470ef", "#d3c1ff"],
    poppy: ["#ff94b5", "#ea5686"],
    daisy: ["#ffffff", "#ffc12e"],
    ranunculus: ["#ffe09a", "#ffca57", "#fff0c9"],
    anemone: ["#3457de", "#e8edff"],
    small: ["#ffc9db", "#f59b00"],
  },
  {
    dahlia: ["#ffac0a", "#ffc93f", "#ffe69a"],
    poppy: ["#ff5240", "#cf2f20"],
    daisy: ["#fff3d6", "#e8730c"],
    ranunculus: ["#ffdcc6", "#ffbd98", "#fff0e5"],
    anemone: ["#e0447c", "#ffe3ee"],
    small: ["#cbbaff", "#ffe27a"],
  },
];

type Flower = {
  x: number;
  y: number;
  r: number;
  turn: number;
  kind: Species;
  wait: number;
  rest: number;
  open: Spring;
  leaves: { turn: number; long: number; color: string }[];
};

const flowers: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let letterSheet: HTMLCanvasElement;
  let grown: Flower[] = [];
  let bunch = 0;
  let pictures: Record<Species, HTMLCanvasElement>;
  let clock = 0;
  /** When the flowers began to open, and when they're being swapped for others. */
  let start = 0.25;
  let swap: number | undefined;
  const fly = { x: 0, y: 0, turn: 0, flap: 0 };

  function cutFlowers() {
    const big = letters.size * 0.46;
    const picked = BUNCHES[bunch];
    pictures = Object.fromEntries(
      Object.entries(species).map(([kind, draw]) => {
        const [canvas, pen] = sheet(big, big, room.scale);
        pen.translate(big / 2, big / 2);
        pen.scale(big / 200, big / 200);
        draw(pen, picked[kind as Species]);
        return [kind, canvas];
      }),
    ) as typeof pictures;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, h, scale, w } = room;
      const [, pen] = sheet(1, 1);
      const box = { ...free, y: free.y + free.h * 0.05, h: free.h * 0.9 };
      letters = set(pen, name, { font, box, lines: narrow ? 5 : 3, leading: 0.96, largest: h * 0.44 });
      const { size, lines } = letters;
      const pad = size * 0.1;
      const [canvas, on] = sheet(letters.box.w + pad * 2, letters.box.h + pad * 2, scale);
      letterSheet = canvas;
      on.translate(pad - letters.box.x, pad - letters.box.y);
      on.fillStyle = "#fff2e3";
      write(on, letters);

      // Flowers on every letter, near its foot more often than near its top
      const spots = ink(letters, size * 0.035).points();
      grown = [];
      const each = apart(pen, letters).map((letter) => ({ ...letter, covered: 0 }));
      const want = Math.min(80, Math.round(each.length * 2.4));
      const kinds = Object.keys(species) as Species[];
      for (let tries = 0; tries < 2600 && grown.length < want; tries++) {
        const { x, y } = roll.one(spots);
        const line = lines.reduce((best, it) =>
          Math.abs(it.y - size * 0.3 - y) < Math.abs(best.y - size * 0.3 - y) ? it : best,
        );
        const up = clamp((line.y - y) / (size * 0.75));
        if (roll() < up * 0.62) continue;
        const r = size * (roll() < 0.16 ? roll.between(0.14, 0.18) : roll.between(0.055, 0.115));
        if (grown.some((it) => Math.hypot(it.x - x, it.y - y) < (it.r + r) * 0.86)) continue;
        // Enough of every letter has to show.
        const letter = each.find((it) => it.y === line.y && x >= it.x && x <= it.x + it.w);
        if (!letter || letter.covered + r * r * 3 > letter.w * size * 0.17) continue;
        letter.covered += r * r * 3;
        grown.push({
          x,
          y,
          r,
          turn: roll() * TAU,
          kind: r < size * 0.085 ? roll.one(["small", "daisy"] as const) : roll.one(kinds),
          wait: ((x - letters.box.x) / letters.box.w) * 1.3 + roll() * 0.5,
          rest: roll.between(0.72, 1),
          open: new Spring(0, 90, 9),
          leaves: Array.from({ length: r > size * 0.09 ? 3 : 1 }, () => ({
            turn: roll() * TAU,
            long: r * roll.between(1.5, 2.3),
            color: roll.one(["#3f8a56", "#6fae62", "#2f7350", "#9cc877"]),
          })),
        });
      }
      cutFlowers();
      if (!fly.x) Object.assign(fly, { x: w * 0.7, y: free.y });
    },
    step({ now, dt, hand }) {
      clock = now;
      if (swap !== undefined && clock > swap) {
        bunch = (bunch + 1) % BUNCHES.length;
        cutFlowers();
        start = clock;
        swap = undefined;
      }
      const reach = letters.size * 0.75;
      for (const flower of grown) {
        const near = Math.exp(-((flower.x - hand.x) ** 2 + (flower.y - hand.y) ** 2) / (reach * reach));
        const out = clock > start + flower.wait && swap === undefined;
        flower.open.to = out ? flower.rest + near * 0.42 : 0;
        flower.open.step(dt);
        flower.turn += near * dt * 1.4;
      }
      const wobble = letters.size * 0.12;
      const [toX, toY] = [hand.x + Math.sin(clock * 2.3) * wobble, hand.y + Math.cos(clock * 3.1) * wobble * 0.7];
      const quick = 1 - Math.exp(-dt * 3.4);
      const [mx, my] = [(toX - fly.x) * quick, (toY - fly.y) * quick];
      fly.x += mx;
      fly.y += my;
      const pace = Math.hypot(mx, my) / dt;
      fly.turn += (clamp(mx / dt / 500, -0.7, 0.7) - fly.turn) * Math.min(1, dt * 5);
      fly.flap += dt * (5 + clamp(pace / 40, 0, 20));
    },
    draw(pen) {
      const { w, h } = room;
      const { box, size } = letters;
      pen.fillStyle = "#103b2e";
      pen.fillRect(0, 0, w, h);
      drawJungle(pen);
      for (const { x, y, open, leaves } of grown) {
        for (const { turn, long, color } of leaves) {
          const sway = Math.sin(clock * 1.3 + x * 0.01 + turn) * 0.07;
          const much = clamp(open.at, 0, 1.1);
          put(pen, x, y, () => drawLeaf(pen, color), { turn: turn + sway, size: (long / 128) * much });
        }
      }
      const pad = size * 0.1;
      pen.drawImage(letterSheet, box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2);
      for (const { x, y, r, turn, kind, open } of grown) {
        const much = Math.max(0, open.at);
        if (much < 0.02) continue;
        const sway = Math.sin(clock * 1.1 + x * 0.013) * 0.06;
        const wide = r * 2 * much;
        put(pen, x, y, () => {
          // A flat shadow keeps it off the letter
          disc(pen, wide * 0.05, wide * 0.07, wide * 0.44, "rgba(90,40,50,.16)");
          pen.rotate(turn + sway);
          pen.drawImage(pictures[kind], -wide / 2, -wide / 2, wide, wide);
        });
      }
      drawButterfly(pen, Math.min(w, h) * 0.00062 + 0.16);
    },
    tap(x, y) {
      for (const flower of grown) {
        const near = 1 - Math.hypot(flower.x - x, flower.y - y) / (letters.size * 1.3);
        if (near > 0) flower.open.speed += near * 9;
      }
    },
    play: () => void (swap ??= clock + 0.65),
  };

  function drawLeaf(pen: Pen, color: string) {
    fill(pen, color, LEAF);
    pen.strokeStyle = "rgba(10,50,35,.35)";
    pen.lineWidth = 5;
    pen.beginPath();
    pen.moveTo(0, -6);
    pen.lineTo(0, -100);
    pen.stroke();
  }

  /** Big leaves in the dark, along the sides. */
  function drawJungle(pen: Pen) {
    const { w, h } = room;
    const long = Math.max(w, h) * 0.0019;
    const up = smooth(clock / 1.6);
    for (const [x, y, lean, tone] of [
      [-0.02, 0.62, 0.9, "#17503d"],
      [0.02, 0.98, 0.35, "#0c3025"],
      [0.13, 1.08, 0.5, "#17503d"],
      [1.02, 0.5, -0.9, "#17503d"],
      [0.98, 0.92, -0.42, "#0c3025"],
      [0.86, 1.1, -0.5, "#17503d"],
      [0.5, 1.16, 0.06, "#0c3025"],
    ] as const) {
      const sway = Math.sin(clock * 0.7 + x * 9) * 0.035;
      put(
        pen,
        x * w,
        y * h,
        () => {
          pen.strokeStyle = tone;
          pen.lineWidth = 5;
          pen.beginPath();
          pen.moveTo(0, 0);
          pen.quadraticCurveTo(20, -110, 0, -230);
          pen.stroke();
          pen.fillStyle = tone;
          for (let i = 0; i < 7; i++) {
            for (const side of [-1, 1]) {
              const at = 24 + i * 30;
              put(pen, Math.sin((at / 230) * Math.PI) * 10, -at, () => pen.fill(shape(LEAF)), {
                turn: side * (1.12 - i * 0.09),
                size: 0.86 - Math.abs(i - 2) * 0.09,
              });
            }
          }
          put(pen, 0, -222, () => pen.fill(shape(LEAF)), { size: 0.5 });
        },
        { turn: lean + sway, size: long * (0.6 + 0.4 * up) },
      );
    }
  }

  function drawButterfly(pen: Pen, size: number) {
    const spread = 0.28 + 0.72 * Math.abs(Math.cos(fly.flap));
    put(
      pen,
      fly.x,
      fly.y,
      () => {
        for (const side of [-1, 1]) {
          put(
            pen,
            0,
            0,
            () => {
              fill(pen, "#2b1210", WING);
              fill(pen, "#2b1210", UNDER_WING);
              put(pen, 5, -3, () => fill(pen, "#ff8f1f", WING), { size: 0.8 });
              put(pen, 5, 4, () => fill(pen, "#ffb347", UNDER_WING), { size: 0.76 });
              disc(pen, 80, -50, 4.4, "#fff");
              disc(pen, 82, -36, 3.4, "#fff");
              disc(pen, 57, 44, 3.6, "#fff");
            },
            { wide: side * spread, size: 1 },
          );
        }
        pen.strokeStyle = "#2b1210";
        pen.lineCap = "round";
        pen.lineWidth = 9;
        pen.beginPath();
        pen.moveTo(0, -18);
        pen.lineTo(0, 34);
        pen.stroke();
        pen.lineWidth = 2.6;
        pen.beginPath();
        pen.moveTo(-1, -20);
        pen.quadraticCurveTo(-8, -42, -20, -50);
        pen.moveTo(1, -20);
        pen.quadraticCurveTo(8, -42, 20, -50);
        pen.stroke();
      },
      { turn: fly.turn, size },
    );
  }
};

export default flowers;
