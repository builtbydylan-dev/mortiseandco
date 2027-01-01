import { clamp } from "@/lib/ease";
import { createFluid, type Fluid } from "./fluid";
import { blend, dice, disc, put, set, sheet, soften, TAU, write, type MakeScene, type Pen, type Room } from "./kit";

/* The screen is the top of a cup of coffee, and the name is the cream in it. The hand holds the spoon. */

/** How many dots the coffee is worked out in. It's soft enough to be drawn larger. */
const DOTS = 340_000;
/** How many shades of coffee and of cream there are. */
const [BREW, FOAM] = [48, 64];

const coffee: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let fluid: Fluid;
  /** The coffee's dots, the picture that lies on it (a shade of coffee and one of cream for every dot), and a cell's size. */
  let [canvas, pen] = sheet(1, 1);
  let image: ImageData;
  let dots: Uint32Array;
  let brew: Uint8Array;
  let foam: Uint8Array;
  let cell = 10;
  let shades: Uint32Array;
  let clock = 0;
  let whirl = 0;
  let rim: CanvasGradient;
  let spoon = { x: 0, y: 0, tilt: 0 };
  let bubbles: { x: number; y: number; r: number; at: number }[] = [];

  /** Every pair of a coffee and a cream shade, mixed. */
  function mixShades() {
    const [, on] = sheet(FOAM, BREW);
    const down = blend(on.createLinearGradient(0, 0, 0, BREW), ["#3d1b0c", "#5f2f16", "#8a5128", "#b98049"]);
    on.fillStyle = down;
    on.fillRect(0, 0, FOAM, BREW);
    on.fillStyle = blend(on.createLinearGradient(0, 0, FOAM, 0), [
      [0, "rgba(196,132,78,0)"],
      [0.2, "rgba(196,132,78,.5)"],
      [0.42, "rgba(214,158,104,1)"],
      [0.62, "#f0cfa0"],
      [0.8, "#fff0d6"],
      [1, "#fff6e4"],
    ]);
    on.fillRect(0, 0, FOAM, BREW);
    return new Uint32Array(on.getImageData(0, 0, FOAM, BREW).data.buffer);
  }

  /** Reads how bright a picture is, dot by dot, in so many steps. */
  function levels(picture: HTMLCanvasElement, steps: number) {
    const [flat, on] = sheet(canvas.width, canvas.height);
    on.imageSmoothingQuality = "high";
    on.drawImage(picture, 0, 0, flat.width, flat.height);
    const { data } = on.getImageData(0, 0, flat.width, flat.height);
    return Uint8Array.from({ length: flat.width * flat.height }, (_, i) => (data[i * 4 + 3] / 256) * steps);
  }

  function pourCoffee(w: number, h: number) {
    const [picture, on] = sheet(w, h);
    on.lineCap = "round";
    for (let i = 0; i < 150; i++) {
      // Streaks running around the middle of the cup
      const r = Math.hypot(w, h) * roll.between(0.03, 0.58);
      const from = roll() * TAU;
      const long = roll.between(0.4, 1.5);
      on.strokeStyle = `rgba(0,0,0,${roll.between(0.08, 0.34)})`;
      on.lineWidth = h * roll.between(0.006, 0.045);
      on.beginPath();
      on.ellipse(w / 2, h * 0.48, r, r * 0.8, 0, from, from + long);
      on.stroke();
    }
    // Darker toward the rim
    on.globalCompositeOperation = "destination-out";
    on.fillStyle = blend(on.createRadialGradient(w / 2, h * 0.46, h * 0.25, w / 2, h * 0.46, Math.hypot(w, h) * 0.6), [
      "rgba(0,0,0,0)",
      "rgba(0,0,0,.85)",
    ]);
    on.fillRect(0, 0, w, h);
    return soften(picture, 0.5, Math.max(1, h * 0.004));
  }

  return {
    rest: () => ({ x: room.w * 0.95, y: room.free.y + room.free.h * 0.97 }),
    fit(next) {
      room = next;
      const { free, narrow, w, h } = room;
      const size = Math.min(1, Math.sqrt((DOTS * room.effort) / (w * h)));
      [canvas, pen] = sheet(w * size, h * size);
      image = pen.createImageData(canvas.width, canvas.height);
      dots = new Uint32Array(image.data.buffer);
      cell = Math.max(w, h) / 88;
      fluid = createFluid(Math.ceil(w / cell) + 1, Math.ceil(h / cell) + 1);

      const [written, on] = sheet(w, h);
      const box = { ...free, y: free.y + free.h * 0.02, h: free.h * 0.96 };
      const lettering = set(on, name, { font, box, lines: narrow ? 5 : 3, leading: 0.94, largest: h * 0.42 });
      // A thin line around the letters, so the soft edge doesn't eat into them
      on.lineJoin = "round";
      on.lineWidth = lettering.size * 0.035;
      write(on, lettering);
      write(on, lettering, "stroke");
      foam = levels(soften(written, size, Math.max(1, lettering.size * size * 0.009)), FOAM);
      brew = levels(pourCoffee(w, h), BREW);
      shades ??= mixShades();
      bubbles = Array.from({ length: 40 }, () => ({
        x: roll() * w,
        y: roll() < 0.5 ? roll() * h * 0.14 : h - roll() * h * 0.16,
        r: roll.between(2, 8),
        at: roll() * TAU,
      }));
      whirl = 0.5;
      // In the shade of the cup's rim at the top and the bottom. The words are there, and cream drifts under them.
      const [dark, clear] = ["rgba(38,17,7,.86)", "rgba(38,17,7,0)"];
      rim = blend(on.createLinearGradient(0, 0, 0, h), [
        [0, "rgba(38,17,7,.7)"],
        [free.y / h, "rgba(38,17,7,.5)"],
        [Math.min(0.4, (free.y * 1.7) / h), clear],
        [Math.max(0.5, room.words.y / h - 0.13), clear],
        [Math.min(1, room.words.y / h - 0.01), dark],
        [1, "rgba(38,17,7,.95)"],
      ]);
    },
    step({ now, dt, hand }) {
      clock = now;
      const { w, h } = room;
      if (whirl > 0) {
        whirl = Math.max(0, whirl - dt / 0.8);
        fluid.whirl(w / 2 / cell, (h * 0.46) / cell, 15 * dt * Math.min(1, whirl * 2), (Math.max(w, h) * 0.34) / cell);
      }
      const pace = Math.hypot(hand.vx, hand.vy);
      if (pace > 4) {
        const strong = (dt * (hand.here ? 9 : 3.2)) / cell;
        fluid.push(hand.x / cell, hand.y / cell, hand.vx * strong, hand.vy * strong, (Math.min(w, h) * 0.055) / cell);
      }
      fluid.step(dt, 1.5, whirl > 0 ? 0.1 : 1.15);
      const lean = clamp(hand.vx / 1400, -0.35, 0.35);
      spoon = { x: hand.x, y: hand.y, tilt: spoon.tilt + (lean - spoon.tilt) * Math.min(1, dt * 6) };
    },
    draw(to) {
      const { w, h } = room;
      paint();
      to.imageSmoothingQuality = "high";
      to.drawImage(canvas, 0, 0, w, h);
      for (const { x, y, r, at } of bubbles) {
        const up = y + Math.sin(clock * 0.8 + at) * 4;
        disc(to, x, up, r, "rgba(232,184,128,.28)");
        to.strokeStyle = "rgba(250,222,180,.6)";
        to.lineWidth = 1.4;
        to.stroke();
        disc(to, x - r * 0.3, up - r * 0.3, r * 0.22, "rgba(255,246,226,.9)");
      }
      stir(to, Math.min(w, h) * (room.narrow ? 0.17 : 0.12));
      to.fillStyle = rim;
      to.fillRect(0, 0, w, h);
    },
    tap: (x, y) => fluid.whirl(x / cell, y / cell, 5, (Math.min(room.w, room.h) * 0.16) / cell),
    play: () => void (whirl = 1.7),
  };

  /** Every dot shows the part of the picture that has drifted to it. There are a lot of them, so this is kept plain. */
  function paint() {
    const [w, h] = [canvas.width, canvas.height];
    const { columns, rows, awayX, awayY } = fluid;
    const perCell = (cell * w) / room.w;
    const [acrossX, acrossY] = [new Float32Array(columns), new Float32Array(columns)];
    for (let y = 0, at = 0; y < h; y++) {
      const gy = Math.min(rows - 1.001, y / perCell);
      const row = gy | 0;
      const fy = gy - row;
      for (let c = 0; c < columns; c++) {
        const i = row * columns + c;
        acrossX[c] = (awayX[i] + (awayX[i + columns] - awayX[i]) * fy) * perCell;
        acrossY[c] = (awayY[i] + (awayY[i + columns] - awayY[i]) * fy) * perCell;
      }
      for (let x = 0; x < w; x++, at++) {
        const gx = Math.min(columns - 1.001, x / perCell);
        const c = gx | 0;
        const fx = gx - c;
        let sx = x + acrossX[c] + (acrossX[c + 1] - acrossX[c]) * fx;
        let sy = y + acrossY[c] + (acrossY[c + 1] - acrossY[c]) * fx;
        sx = sx < 0 ? 0 : sx > w - 2 ? w - 2 : sx;
        sy = sy < 0 ? 0 : sy > h - 2 ? h - 2 : sy;
        const ix = sx | 0;
        const iy = sy | 0;
        const px = sx - ix;
        const s = iy * w + ix;
        const above = foam[s] + (foam[s + 1] - foam[s]) * px;
        const below = foam[s + w] + (foam[s + w + 1] - foam[s + w]) * px;
        const cream = above + (below - above) * (sy - iy);
        dots[at] = shades[brew[s] * FOAM + (cream | 0)];
      }
    }
    pen.putImageData(image, 0, 0);
  }

  /** The spoon: its bowl under the surface at the hand, its handle out of the picture at the upper right. */
  function stir(to: Pen, size: number) {
    const { x, y, tilt } = spoon;
    const draw = () => {
      to.fillStyle = "rgba(36,14,5,.3)";
      to.beginPath();
      to.ellipse(-11, 0, size * 0.42, size * 0.6, 0, 0, TAU);
      to.fill();
      to.fillStyle = blend(to.createLinearGradient(-size * 0.4, 0, size * 0.4, 0), ["#93603a", "#d3a778", "#7d4b29"]);
      to.beginPath();
      to.ellipse(0, 0, size * 0.38, size * 0.56, 0, 0, TAU);
      to.fill();
      const long = Math.hypot(room.w, room.h);
      const handle = new Path2D();
      handle.moveTo(-size * 0.075, size * 0.5);
      handle.lineTo(size * 0.075, size * 0.5);
      handle.lineTo(size * 0.17, long);
      handle.lineTo(-size * 0.17, long);
      handle.closePath();
      put(to, -15, -3, () => {
        to.fillStyle = "rgba(36,14,5,.28)";
        to.fill(handle);
      });
      const steel = ["#a39c91", "#fffdf7", "#dcd6cb", "#8d877e"];
      to.fillStyle = blend(to.createLinearGradient(-size * 0.13, 0, size * 0.13, 0), steel);
      to.fill(handle);
    };
    put(to, x, y, draw, { turn: -2.42 + tilt });
  }
};

export default coffee;
