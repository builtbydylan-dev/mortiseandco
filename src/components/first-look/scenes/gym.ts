import { clamp, smooth } from "@/lib/ease";
import {
  dice,
  disc,
  lerp,
  letters as apart,
  MIDDLE,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  stamp,
  TAU,
  type Letter,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* The name stands on a barbell. More plates, and the bar bends under it. */

const PLATES = [
  { color: "#e4312b", rim: "#a81a16", size: 1, thick: 0.15, says: "45" },
  { color: "#2563eb", rim: "#163fa3", size: 0.98, thick: 0.13, says: "35" },
  { color: "#f7c21a", rim: "#b98a00", size: 0.86, thick: 0.115, says: "25" },
  { color: "#1fa34a", rim: "#0f6d2d", size: 0.7, thick: 0.1, says: "10" },
];
const FULL = 6;

type Standing = Letter & { draw: (pen: Pen) => void; hop: Spring };
/** How far out on the bar a plate is, while it's still sliding on, and which one it is. */
type Plate = { kind: number; out: number };

const gym: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let size = 100;
  let standing: Standing[] = [];
  let bar = { y: 0, half: 0, thick: 10, tall: 0 };
  let plates: Plate[] = [];
  let dust: { x: number; y: number; vx: number; vy: number; r: number; age: number }[] = [];
  let clock = 0;
  /** How much the ends hang down, and how high it's all being held. */
  const bend = new Spring(0, 95, 5.5);
  const lift = new Spring(0, 60, 9);
  let drop: number | undefined;

  const middle = () => room.w / 2;
  /** The bar's height at x, and which way it leans there. */
  function at(x: number) {
    const far = (x - middle()) / bar.half;
    return { y: bar.y + lift.at + bend.at * far * far, turn: Math.atan((2 * bend.at * far) / bar.half) };
  }
  const load = () => plates.reduce((sum, { kind }) => sum + 1 - kind * 0.18, 0);

  function chalk(x: number, y: number, count: number, wide: number) {
    for (let i = 0; i < count; i++) {
      const angle = roll.between(Math.PI, TAU);
      const speed = roll.between(40, 260);
      dust.push({
        x: x + roll.between(-wide, wide),
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.7,
        r: roll.between(3, 15),
        age: roll() * 0.3,
      });
    }
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, scale } = room;
      const [, pen] = sheet(1, 1);
      const tall = Math.min(free.h * (narrow ? 0.34 : 0.62), w * 0.3);
      const ends = tall * (narrow ? 0.44 : 0.62);
      bar = {
        y: free.y + free.h - tall * (narrow ? 0.62 : 0.54),
        half: w / 2 - free.x,
        thick: Math.max(9, tall * 0.052),
        tall,
      };
      const box = { x: free.x + ends, y: free.y, w: free.w - ends * 2, h: bar.y - free.y - bar.thick * 0.45 };
      const caps = name.toUpperCase();
      const lettering = set(pen, caps, { font, box, lines: narrow ? 5 : 3, leading: 0.94, largest: h * 0.6, sit: 1 });
      size = lettering.size;
      standing = apart(pen, lettering).map((letter) => ({
        ...letter,
        hop: new Spring(0, 260, 11),
        draw: stamp(letter, lettering, scale, ({ pen: on, write }) => {
          on.fillStyle = "#d6ff3f";
          write();
        }),
      }));
      if (!plates.length) plates = [0, 1].map((kind) => ({ kind, out: 1 + kind * 0.6 }));
    },
    step({ now, dt, hand }) {
      clock = now;
      const { h, free } = room;
      for (const plate of plates) plate.out = Math.max(0, plate.out - dt * 2.4);
      bend.to = 8 + load() * bar.tall * 0.052 + Math.sin(clock * 1.6) * 2;
      // Held up by the hand, dropped with a tap
      if (drop !== undefined) {
        drop += dt;
        if (drop > 1.15) drop = undefined;
      }
      lift.to = drop !== undefined ? 0 : -h * 0.05 * clamp(1 - (hand.y - free.y) / free.h) * (hand.here ? 1 : 0.5);
      lift.step(dt);
      bend.step(dt);
      bend.speed += clamp(lift.speed * -0.4, -900, 900) * dt * 9;
      for (const letter of standing) {
        const x = letter.x + letter.w / 2;
        const near = Math.exp(
          -(((x - hand.x) / (size * 0.5)) ** 2) - ((letter.y - size * 0.4 - hand.y) / (size * 0.7)) ** 2,
        );
        letter.hop.to = -near * size * 0.07;
        letter.hop.step(dt);
      }
      for (const puff of dust) {
        puff.age += dt;
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.vx *= 1 - dt * 2.6;
        puff.vy = puff.vy * (1 - dt * 2.6) - 12 * dt;
        puff.r += dt * 16;
      }
      dust = dust.filter(({ age }) => age < 1.6);
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#121316";
      pen.fillRect(0, 0, w, h);
      drawRoom(pen);
      for (const letter of standing) {
        const x = letter.x + letter.w / 2;
        const { y, turn } = at(x);
        // Its foot stands on the bar, or on the line below.
        const above = letter.y - bar.y - size * MIDDLE + letter.hop.at;
        put(pen, x, y, () => put(pen, 0, above, () => letter.draw(pen)), { turn });
      }
      drawBar(pen);
      for (const { x, y, r, age } of dust) disc(pen, x, y, r, `rgba(236,238,232,${0.34 * (1 - smooth(age / 1.6))})`);
    },
    tap(x, y) {
      // Dropped: everything jumps.
      drop = 0;
      lift.speed += 260;
      bend.speed += bar.tall * 5;
      for (const letter of standing) {
        const near = Math.exp(-(((letter.x + letter.w / 2 - x) / (size * 2)) ** 2));
        letter.hop.speed -= size * (2.2 + near * 3.4);
      }
      chalk(x, y, 10, 20);
      chalk(room.free.x + bar.tall * 0.3, bar.y + bar.tall * 0.4, 12, bar.tall * 0.3);
      chalk(room.w - room.free.x - bar.tall * 0.3, bar.y + bar.tall * 0.4, 12, bar.tall * 0.3);
    },
    play() {
      if (plates.length >= FULL) {
        plates = [{ kind: 0, out: 1 }];
        lift.speed -= 200;
        return "Add a plate";
      }
      plates.push({ kind: [2, 3, 0, 1][plates.length % 4], out: 1 });
      bend.speed += bar.tall * 3.2;
      for (const letter of standing) letter.hop.speed -= size * 1.6;
      chalk(room.free.x + bar.tall * 0.3, bar.y, 8, 20);
      chalk(room.w - room.free.x - bar.tall * 0.3, bar.y, 8, 20);
      return plates.length >= FULL ? "Take them off" : undefined;
    },
  };

  /** Lines on the wall, and the rubber floor */
  function drawRoom(pen: Pen) {
    const { w, h, words } = room;
    pen.fillStyle = "#1a1c20";
    const tile = Math.min(w, h) * 0.13;
    for (let row = 0; row * tile < words.y; row++) {
      for (let column = -1; column * tile * 2 < w; column++) {
        pen.fillRect(column * tile * 2 + (row % 2) * tile + 2, row * tile + 2, tile * 2 - 4, tile - 4);
      }
    }
    const floor = words.y - h * 0.03;
    pen.fillStyle = "#0b0c0e";
    pen.fillRect(0, floor, w, h);
    pen.fillStyle = "#d6ff3f";
    pen.fillRect(0, floor, w, 4);
  }

  function drawBar(pen: Pen) {
    const { half, thick, tall } = bar;
    const [left, right] = [middle() - half, middle() + half];
    const curve = () => {
      pen.beginPath();
      for (let i = 0; i <= 40; i++) {
        const x = lerp(left, right, i / 40);
        if (i) pen.lineTo(x, at(x).y);
        else pen.moveTo(x, at(x).y);
      }
    };
    pen.lineCap = "round";
    for (const [color, wide, up] of [
      ["#5b6069", 1, 0],
      ["#c9ced6", 0.62, -0.08],
      ["#f7f9fb", 0.2, -0.22],
    ] as const) {
      pen.strokeStyle = color;
      pen.lineWidth = thick * wide;
      pen.save();
      pen.translate(0, thick * up);
      curve();
      pen.stroke();
      pen.restore();
    }
    for (const side of [-1, 1]) {
      let inside = half - tall * 0.1;
      const spots = plates.map(({ kind, out }) => {
        const { thick: plateThick } = PLATES[kind];
        inside -= plateThick * tall;
        return { kind, x: inside + (plateThick * tall) / 2 + out * tall * 1.6 };
      });
      // The sleeve they sit on, and the collar that stops them
      const collar = middle() + side * (inside - tall * 0.03);
      const spot = at(collar);
      put(
        pen,
        collar,
        spot.y,
        () => {
          pen.fillStyle = "#8d939c";
          roundRect(
            pen,
            side > 0 ? 0 : -(half - inside + tall * 0.05),
            -thick * 0.85,
            half - inside + tall * 0.05,
            thick * 1.7,
            thick * 0.3,
          );
          pen.fill();
          pen.fillStyle = "#c9ced6";
          roundRect(pen, -tall * 0.03, -thick * 1.7, tall * 0.06, thick * 3.4, 3);
          pen.fill();
        },
        { turn: spot.turn },
      );
      for (const { kind, x } of spots) {
        const { y, turn } = at(middle() + side * Math.min(x, half));
        put(pen, middle() + side * x, y, () => drawPlate(pen, kind), { turn });
      }
    }
  }

  /** A plate from the side: a thick rounded slab with a lighter edge */
  function drawPlate(pen: Pen, kind: number) {
    const { color, rim, size: big, thick, says } = PLATES[kind];
    const [wide, high] = [thick * bar.tall, big * bar.tall];
    pen.fillStyle = rim;
    roundRect(pen, -wide / 2, -high / 2, wide * 0.95, high, wide * 0.24);
    pen.fill();
    pen.fillStyle = color;
    roundRect(pen, -wide / 2 + wide * 0.12, -high / 2 + 2, wide * 0.62, high - 4, wide * 0.2);
    pen.fill();
    pen.fillStyle = "rgba(255,255,255,.35)";
    roundRect(pen, -wide * 0.3, -high * 0.42, wide * 0.14, high * 0.5, wide * 0.07);
    pen.fill();
    put(
      pen,
      wide * 0.02,
      0,
      () => {
        pen.fillStyle = "rgba(255,255,255,.92)";
        pen.font = font(wide * 0.56);
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText(says, high * 0.27, wide * 0.02);
        pen.textAlign = "left";
      },
      { turn: Math.PI / 2 },
    );
  }
};

export default gym;
