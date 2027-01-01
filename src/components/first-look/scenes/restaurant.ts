import { clamp, smooth } from "@/lib/ease";
import { fit as arrange } from "../fit";
import {
  dice,
  disc,
  fill,
  natural,
  put,
  roundRect,
  sheet,
  Spring,
  TAU,
  tiles,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A table from above, with a letter on every plate. Pull the cloth out from under it, if you dare. */

const CLOTHS = ["#d92f22", "#2458c9", "#e0930b", "#1e8a53"];

type Plate = {
  x: number;
  y: number;
  r: number;
  /** A letter, or which dish it is. */
  letter?: string;
  dish?: number;
  picture: HTMLCanvasElement;
  turn: Spring;
  lift: Spring;
  wait: number;
  from: number;
};

/** The four dishes, each on a plate of its own that's 100 in radius. */
const DISHES: ((pen: Pen, roll: ReturnType<typeof dice>) => void)[] = [
  // Spaghetti
  (pen, roll) => {
    pen.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      pen.strokeStyle = roll.one(["#f5cf6b", "#efbf4a", "#ffe08d"]);
      pen.lineWidth = 6;
      pen.beginPath();
      const far = roll() * 26;
      const angle = roll() * TAU;
      pen.arc(Math.cos(angle) * far, Math.sin(angle) * far, roll.between(14, 40), roll() * TAU, roll() * TAU + 2.4);
      pen.stroke();
    }
    fill(pen, "#c8281b", "M-30-14C-34-38 0-44 18-32C42-34 44-2 30 10C28 34-4 34-16 24C-38 24-44 2-30-14Z");
    for (const [x, y] of [
      [-8, -14],
      [16, -4],
      [-4, 13],
    ]) {
      disc(pen, x, y, 14, "#6d3018");
      disc(pen, x - 4, y - 4, 6, "#8f4a2a");
    }
    put(pen, 20, -26, () => fill(pen, "#2f9a43", "M0 0C6-16 26-18 32-6C24 8 8 8 0 0Z"), { turn: 0.5 });
    put(pen, 18, -24, () => fill(pen, "#49b85a", "M0 0C-10-14-28-10-30 2C-20 12-6 10 0 0Z"), { turn: 0.4 });
  },
  // Eggs and bacon
  (pen) => {
    fill(pen, "#fffdf5", "M-50-10C-58-40-20-54-4-38C20-52 40-26 26-8C34 14 2 26-12 14C-30 26-50 12-50-10Z");
    disc(pen, -24, -17, 14, "#ffb81c");
    disc(pen, -28, -21, 4.5, "#ffe08a");
    disc(pen, 8, -14, 14, "#ffb81c");
    disc(pen, 4, -18, 4.5, "#ffe08a");
    for (const [y, color] of [
      [26, "#a3281c"],
      [42, "#b5352a"],
    ] as const) {
      pen.lineCap = "round";
      for (const [wide, tone] of [
        [15, color],
        [5, "#f6b7a3"],
      ] as const) {
        pen.strokeStyle = tone;
        pen.lineWidth = wide;
        pen.beginPath();
        pen.moveTo(-42, y);
        for (let i = 0; i < 4; i++)
          pen.quadraticCurveTo(-42 + i * 21 + 10, y + (i % 2 ? 9 : -9), -42 + (i + 1) * 21, y);
        pen.stroke();
      }
    }
  },
  // Salad
  (pen, roll) => {
    for (let i = 0; i < 26; i++) {
      const [angle, far] = [roll() * TAU, roll.between(4, 40)];
      put(
        pen,
        Math.cos(angle) * far,
        Math.sin(angle) * far,
        () =>
          fill(pen, roll.one(["#3f9a3c", "#6cc04a", "#2c7d35", "#96d35f"]), "M0 0C-18-10-20-34 0-42C20-34 18-10 0 0Z"),
        {
          turn: roll() * TAU,
          size: roll.between(0.6, 1.05),
        },
      );
    }
    for (const [x, y] of [
      [-26, -20],
      [24, 16],
      [-10, 32],
    ]) {
      disc(pen, x, y, 13, "#e0301e");
      disc(pen, x, y, 9, "#ff6a52");
      for (let i = 0; i < 5; i++)
        disc(pen, x + Math.cos((i / 5) * TAU) * 5, y + Math.sin((i / 5) * TAU) * 5, 1.8, "#ffe9a8");
    }
    for (const [x, y] of [
      [22, -22],
      [-32, 12],
    ]) {
      disc(pen, x, y, 13, "#3d8f3b");
      disc(pen, x, y, 11, "#d9f0b4");
      disc(pen, x, y, 5, "#c2e492");
    }
  },
  // Pancakes
  (pen) => {
    disc(pen, 4, 5, 54, "#a65f22");
    disc(pen, 0, 0, 54, "#d98f3e");
    disc(pen, 0, 0, 47, "#f0b35f");
    fill(
      pen,
      "#8f3d0c",
      "M-34-22C-30-44 2-40 12-32C36-38 46-10 34 2C46 22 26 36 14 26C10 48-6 44-8 28C-30 36-44 14-32 2C-42-6-40-16-34-22Z",
    );
    put(
      pen,
      0,
      -2,
      () => {
        pen.fillStyle = "#ffe27a";
        roundRect(pen, -14, -14, 28, 28, 5);
        pen.fill();
        pen.fillStyle = "#fff3b8";
        roundRect(pen, -11, -12, 18, 9, 3);
        pen.fill();
      },
      { turn: 0.35 },
    );
  },
];

const restaurant: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let plates: Plate[] = [];
  let clock = 0;
  let cloth = 0;
  /** Seconds since the cloth was pulled. */
  let pulled: number | undefined;
  const gingham = new Map<number, HTMLCanvasElement>();
  let table = { y: 0, h: 0 };

  function plate(r: number, draw: (pen: Pen) => void) {
    const side = r * 2.24;
    const [canvas, pen] = sheet(side, side, room.scale);
    pen.translate(side / 2, side / 2);
    pen.scale(r / 100, r / 100);
    disc(pen, 5, 8, 100, "rgba(50,10,0,.28)");
    disc(pen, 0, 0, 100, "#ffffff");
    disc(pen, 0, 0, 97, "#f4efe4");
    disc(pen, 0, 0, 74, "#e4dccb");
    disc(pen, 0, -1.6, 73, "#fffdf8");
    pen.strokeStyle = "#2a5fc4";
    for (const [far, wide] of [
      [89, 4],
      [82, 1.6],
    ]) {
      pen.lineWidth = wide;
      disc(pen, 0, 0, far);
      pen.stroke();
    }
    draw(pen);
    return canvas;
  }

  function weave(which: number) {
    let square = gingham.get(which);
    if (square) return square;
    const side = Math.max(18, Math.round(Math.min(room.w, room.h) * 0.036));
    const [canvas, pen] = sheet(side * 2, side * 2, room.scale);
    pen.fillStyle = "#fffaf0";
    pen.fillRect(0, 0, side * 2, side * 2);
    pen.fillStyle = CLOTHS[which];
    pen.globalAlpha = 0.5;
    pen.fillRect(0, 0, side * 2, side);
    pen.fillRect(0, 0, side, side * 2);
    pen.globalAlpha = 1;
    gingham.set(which, (square = canvas));
    return square;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, h, words, w } = room;
      gingham.clear();
      const lines = arrange(
        name.toUpperCase(),
        { leading: 1, lines: narrow ? 6 : 3, tallest: 0.6 },
        free.w / free.h,
        (text) => tiles(text).length * 0.99,
      ).lines.map(tiles);
      const longest = Math.max(...lines.map((line) => line.length));
      const step = Math.min(free.w / longest, (free.h * 0.98) / lines.length, h * 0.3);
      table = { y: free.y - h * 0.005, h: words.y - h * 0.035 - free.y };
      const top = free.y + (table.h - step * lines.length) / 2 + step / 2;
      plates = [];
      const add = (x: number, y: number, what: { letter?: string; dish?: number }, r = step * 0.475) => {
        const picture = plate(r, (pen) => {
          const { dish } = what;
          if (dish !== undefined) return natural(() => DISHES[dish](pen, dice(`${name}${x}`)));
          pen.fillStyle = "#c9271a";
          pen.font = font(100);
          pen.textAlign = "center";
          pen.textBaseline = "alphabetic";
          const { width, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(what.letter!);
          const size = Math.min(1, 104 / width, 92 / (up + down));
          pen.font = font(100 * size);
          pen.fillText(what.letter!, 0, ((up - down) / 2) * size);
        });
        plates.push({
          x,
          y,
          r,
          ...what,
          picture,
          turn: new Spring(0, 60, 4.5),
          lift: new Spring(0, 160, 10),
          wait: 0,
          from: x < w / 2 ? -1 : 1,
        });
      };
      let dish = 0;
      // Larger plates where there's a lot of table left
      const spare = (table.h - step * lines.length) / 2;
      if (spare > step * 1.5) {
        const big = Math.min(spare * 0.47, w * 0.27);
        for (const [x, y] of [
          [0.24, spare * 0.5],
          [0.78, spare * 0.5],
          [0.22, table.h - spare * 0.5],
          [0.76, table.h - spare * 0.5],
        ])
          add(x * w, table.y + y, { dish: dish++ % DISHES.length }, big);
      }
      lines.forEach((line, row) => {
        const y = top + row * step;
        const left = w / 2 - (line.length * step) / 2 + step / 2;
        line.forEach((letter, i) =>
          add(left + i * step, y, letter.trim() ? { letter } : { dish: dish++ % DISHES.length }),
        );
        // The rest of the table gets dishes too, off its edge if it has to.
        for (let i = 1; left - i * step > -step / 2; i++) {
          add(left - i * step, y, { dish: dish++ % DISHES.length });
          add(left + (line.length - 1 + i) * step, y, { dish: dish++ % DISHES.length });
        }
      });
      for (const it of plates) it.wait = (it.from < 0 ? it.x : w - it.x) / w / 1.4 + roll() * 0.12;
    },
    step({ now, dt, hand }) {
      clock = now;
      if (pulled !== undefined) {
        const before = pulled;
        pulled += dt;
        if (before < 0.1 && pulled >= 0.1) {
          for (const it of plates) {
            it.turn.speed += roll.between(-9, 9);
            it.lift.speed += roll.between(1.5, 4);
          }
        }
        if (pulled > 0.62) {
          cloth = (cloth + 1) % CLOTHS.length;
          pulled = undefined;
        }
      }
      for (const it of plates) {
        const near = Math.exp(-((it.x - hand.x) ** 2 + (it.y - hand.y) ** 2) / (it.r * it.r * 0.9));
        it.lift.to = near * 0.09;
        it.turn.speed += near * clamp((hand.vx * (hand.y > it.y ? -1 : 1)) / 400, -4, 4) * dt * 14;
        it.turn.step(dt);
        it.lift.step(dt);
      }
    },
    draw(pen) {
      const { w, h, scale } = room;
      pen.fillStyle = "#173d2b";
      pen.fillRect(0, 0, w, h);
      const lay = (which: number, x: number, crumple: number) => {
        const pattern = pen.createPattern(weave(which), "repeat")!;
        const wide = w * (1 - crumple * 0.55);
        pen.save();
        pen.translate(x, table.y);
        pattern.setTransform(new DOMMatrix().scale((1 / scale) * (1 - crumple * 0.55), 1 / scale));
        pen.fillStyle = "rgba(0,20,8,.3)";
        pen.fillRect(0, 8, wide, table.h);
        pen.fillStyle = pattern;
        pen.fillRect(0, 0, wide, table.h);
        pen.fillStyle = CLOTHS[which];
        pen.fillRect(0, 0, wide, 5);
        pen.fillRect(0, table.h - 5, wide, 5);
        if (crumple > 0) {
          for (let i = 0; i < 14; i++) {
            pen.fillStyle = i % 2 ? "rgba(40,0,0,.16)" : "rgba(255,255,255,.2)";
            pen.fillRect((i / 14) * wide, 0, wide / 22, table.h);
          }
        }
        pen.restore();
      };
      if (pulled !== undefined) {
        lay((cloth + 1) % CLOTHS.length, 0, 0);
        const gone = clamp(pulled / 0.55) ** 2.2;
        lay(cloth, -gone * w * 1.1, Math.min(1, gone * 3));
      } else {
        lay(cloth, 0, 0);
      }
      for (const { x, y, r, picture, turn, lift, wait, from } of plates) {
        const slid = 1 - (1 - clamp((clock - 0.15 - wait) / 0.6)) ** 3;
        const side = r * 2.24;
        put(pen, x + from * (1 - slid) * w, y, () => pen.drawImage(picture, -side / 2, -side / 2, side, side), {
          turn: turn.at + from * (1 - smooth(slid)) * 7,
          size: 1 + lift.at,
        });
      }
    },
    tap(x, y) {
      for (const it of plates) {
        const near = Math.exp(-((it.x - x) ** 2 + (it.y - y) ** 2) / (it.r * it.r));
        it.turn.speed += near * 34;
        it.lift.speed += near * 2.6;
      }
    },
    play: () => void (pulled ??= 0),
  };
};

export default restaurant;
