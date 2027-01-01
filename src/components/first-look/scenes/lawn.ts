import { clamp } from "@/lib/ease";
import {
  aside,
  blend,
  dice,
  disc,
  natural,
  put,
  roundRect,
  set,
  sheet,
  sweep,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A lawn from above that needs mowing. The mower cuts the name first, and after that it goes where the hand goes. */

/** Seconds for one pass over the name. */
const PASS = 0.62;

const lawn: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  /** The lawn when it's cut (with the name in it), when it isn't, and what's left to cut now. */
  let short: HTMLCanvasElement;
  let long: HTMLCanvasElement;
  let left: HTMLCanvasElement;
  let blade: Pen;
  let deck = 100;
  let route: ReturnType<typeof sweep>;
  let clock = 0;
  let start = 0.3;
  let grown = 0;
  const mower = { x: -300, y: 0, turn: 0, speed: 0 };
  let clippings: { x: number; y: number; vx: number; vy: number; age: number; turn: number }[] = [];

  /** A square of grass that repeats: blades in a few greens, longer or shorter. */
  const turf = (base: string, tones: string[], tall: number) => natural(() => grass(base, tones, tall));

  function grass(base: string, tones: string[], tall: number) {
    const side = 420;
    const [canvas, pen] = sheet(side, side, room.scale);
    pen.fillStyle = base;
    pen.fillRect(0, 0, side, side);
    pen.lineCap = "round";
    for (const tone of tones) {
      pen.strokeStyle = tone;
      pen.lineWidth = tall > 10 ? 2 : 1.6;
      pen.beginPath();
      for (let i = 0; i < 1500; i++) {
        const [x, y] = [roll() * side, roll() * side];
        const [lean, high] = [roll.between(-0.45, 0.45) * tall, roll.between(0.5, 1.1) * tall];
        // Over the edges too, so that the squares join up
        for (const dx of x < tall ? [0, side] : x > side - tall ? [0, -side] : [0]) {
          for (const dy of y < tall ? [0, side] : [0]) {
            pen.moveTo(x + dx, y + dy);
            pen.quadraticCurveTo(x + dx + lean * 0.3, y + dy - high * 0.6, x + dx + lean, y + dy - high);
          }
        }
      }
      pen.stroke();
    }
    return canvas;
  }

  const wildGrass = () => turf("#226b32", ["#2f8140", "#1a5a29", "#3b9149", "#286f35"], 17);

  function cover(pen: Pen, square: HTMLCanvasElement) {
    const pattern = pen.createPattern(square, "repeat")!;
    pattern.setTransform(new DOMMatrix().scale(1 / room.scale));
    pen.fillStyle = pattern;
    pen.fillRect(0, 0, room.w, room.h);
  }

  function grow() {
    const { w, h, scale } = room;
    const { size, box } = letters;
    const [cut, pen] = sheet(w, h, scale);
    short = cut;
    cover(pen, turf("#4fa53b", ["#5cb347", "#479a36", "#66bb4e"], 6));
    // Stripes, from going up and down
    natural(() => (pen.fillStyle = "rgba(190,240,120,.17)"));
    for (let x = 0; x < w; x += deck * 1.8) pen.fillRect(x, 0, deck * 0.9, h);
    // The name is cut shorter still, so it's lighter, and the grass around it throws a shadow in.
    const [light, on] = sheet(w, h, scale);
    cover(on, turf("#d3e86b", ["#e0f07f", "#c6de58", "#ecf79a"], 4));
    on.globalCompositeOperation = "destination-in";
    const [mask, cutOut] = sheet(w, h, scale);
    write(cutOut, letters);
    on.drawImage(mask, 0, 0, w, h);
    on.globalCompositeOperation = "source-atop";
    const [shade, dark] = sheet(w, h, scale);
    natural(() => (dark.fillStyle = "#2f7a2b"));
    dark.fillRect(box.x - size, box.y - size, box.w + size * 2, box.h + size * 2);
    dark.globalCompositeOperation = "destination-out";
    write(dark, letters, "fill", size * 0.018, size * 0.03);
    on.drawImage(shade, 0, 0, w, h);
    pen.drawImage(light, 0, 0, w, h);

    const [tall, wild] = sheet(w, h, scale);
    long = tall;
    cover(wild, wildGrass());
    for (let i = 0; i < (w * h) / 9000; i++) {
      const [x, y] = [roll() * w, roll() * h];
      if (roll() < 0.6) {
        // Dandelions
        const r = roll.between(4, 7.5);
        disc(wild, x, y, r, "#f2a900");
        disc(wild, x, y, r * 0.72, "#ffd53d");
      } else {
        for (let p = 0; p < 7; p++)
          disc(wild, x + Math.cos((p / 7) * TAU) * 5, y + Math.sin((p / 7) * TAU) * 5, 2.7, "#ffffff");
        disc(wild, x, y, 2.8, "#ffc928");
      }
    }
    [left, blade] = sheet(w, h, scale * 0.75);
    blade.drawImage(long, 0, 0, w, h);
    // From here on it grows back everywhere but on the name.
    wild.globalCompositeOperation = "destination-out";
    write(wild, letters);
  }

  return {
    busy: () => clock < start || !!route(clock - start),
    rest: () => aside(room),
    fit(next) {
      room = next;
      const { free, narrow, h, w } = room;
      const [, pen] = sheet(1, 1);
      const box = { ...free, y: free.y + free.h * 0.05, h: free.h * 0.88 };
      letters = set(pen, name, { font, box, lines: narrow ? 5 : 3, leading: 1.02, largest: h * 0.42 });
      deck = Math.min(130, Math.min(w, h) * 0.17);
      route = sweep(letters.box, deck, PASS);
      grow();
      start = clock + 0.3;
    },
    step({ now, dt, hand }) {
      clock = now;
      const before = { x: mower.x, y: mower.y };
      const pass = route(clock - start);
      if (pass) {
        Object.assign(mower, { x: pass.x, y: pass.y });
        const to = pass.way > 0 ? 0 : Math.PI;
        mower.turn += (to - mower.turn) * Math.min(1, dt * 16);
      } else if (clock > start) {
        // It can only go forward, and turns as fast as a mower does.
        const [dx, dy] = [hand.x - mower.x, hand.y - mower.y];
        const far = Math.hypot(dx, dy);
        let off = Math.atan2(dy, dx) - mower.turn;
        off -= Math.round(off / TAU) * TAU;
        mower.turn += clamp(off, -1, 1) * Math.min(1, far / deck) * dt * 5.5;
        const to = clamp(far - deck * 0.3, 0, deck * 6) * 1.9 * (0.35 + 0.65 * Math.max(0, Math.cos(off)));
        mower.speed += (to - mower.speed) * Math.min(1, dt * 5);
        mower.x += Math.cos(mower.turn) * mower.speed * dt;
        mower.y += Math.sin(mower.turn) * mower.speed * dt;
      }
      const moved = Math.hypot(mower.x - before.x, mower.y - before.y);
      if (moved > 0.2) {
        if (moved < deck * 3) mow(before);
        if (roll() < 0.8) {
          const side = mower.turn + Math.PI / 2;
          clippings.push({
            x: mower.x + Math.cos(side) * deck * 0.62,
            y: mower.y + Math.sin(side) * deck * 0.62,
            vx: Math.cos(side) * roll.between(80, 240) + roll.between(-50, 50),
            vy: Math.sin(side) * roll.between(80, 240) + roll.between(-50, 50),
            age: 0,
            turn: roll() * TAU,
          });
        }
      }
      for (const bit of clippings) {
        bit.age += dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        bit.vx *= 1 - dt * 3.4;
        bit.vy *= 1 - dt * 3.4;
      }
      clippings = clippings.filter(({ age }) => age < 0.9);
      grown += dt;
      if (grown > 0.4 && !pass) {
        grown = 0;
        blade.globalAlpha = 0.05;
        blade.drawImage(long, 0, 0, room.w, room.h);
        blade.globalAlpha = 1;
      }
    },
    draw(pen) {
      const { w, h, free, words } = room;
      pen.drawImage(short, 0, 0, w, h);
      pen.drawImage(left, 0, 0, w, h);
      pen.lineCap = "round";
      pen.lineWidth = 2.4;
      natural(() => (pen.strokeStyle = "#a6d957"));
      pen.beginPath();
      for (const { x, y, turn, age } of clippings) {
        const far = 5 * (1 - age);
        pen.moveTo(x - Math.cos(turn) * far, y - Math.sin(turn) * far);
        pen.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
      }
      pen.stroke();
      // Calmer where there's something to read
      for (const [from, to] of [
        [free.y + h * 0.02, 0],
        [words.y - h * 0.1, words.y + h * 0.03],
      ]) {
        const down = pen.createLinearGradient(0, from, 0, to);
        pen.fillStyle = natural(() => blend(down, ["rgba(10,46,22,0)", "rgba(10,46,22,.8)"]));
        pen.fillRect(0, Math.min(from, to), w, from > to ? from : h);
      }
      put(pen, mower.x, mower.y, () => drawMower(pen), {
        turn: mower.turn + Math.sin(clock * 38) * 0.006,
        size: deck / 100,
      });
    },
    tap(x, y) {
      for (let i = 0; i < 24; i++) {
        const angle = roll() * TAU;
        const speed = roll.between(60, 320);
        clippings.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, turn: angle });
      }
    },
    play() {
      // Let it all grow back, and start over
      const { w, h } = room;
      const { size, box } = letters;
      cover(blade, wildGrass());
      blade.drawImage(long, 0, 0, w, h);
      Object.assign(mower, { x: box.x - size, y: box.y, turn: 0, speed: 0 });
      start = clock + 0.45;
    },
  };

  function mow(before: { x: number; y: number }) {
    blade.globalCompositeOperation = "destination-out";
    blade.lineCap = "round";
    blade.lineWidth = deck * 0.96;
    blade.beginPath();
    blade.moveTo(before.x, before.y);
    blade.lineTo(mower.x, mower.y);
    blade.stroke();
    blade.globalCompositeOperation = "source-over";
  }

  /** From above, on its way to the right. The deck is 100 across. */
  function drawMower(pen: Pen) {
    const block = (color: string, x: number, y: number, w: number, h: number, r: number) => {
      pen.fillStyle = color;
      roundRect(pen, x, y, w, h, r);
      pen.fill();
    };
    block("rgba(8,40,18,.35)", -64, -44, 142, 104, 18);
    for (const side of [-1, 1]) {
      block("#23262b", -66, side * 38 - 9, 38, 18, 5);
      block("#23262b", 38, side * 32 - 6, 25, 12, 4);
      block("#e8eaed", -56, side * 38 - 3, 18, 6, 2);
    }
    block("#d99a00", -24, -51, 52, 102, 13);
    block("#ffc21a", -24, -51, 46, 102, 13);
    block("#d99a00", -16, 48, 30, 14, 4);
    block("#b81d1d", -64, -28, 60, 56, 12);
    block("#e5322d", -62, -25, 54, 50, 11);
    block("#b81d1d", 4, -23, 70, 46, 13);
    block("#ee3f38", 4, -21, 66, 42, 12);
    block("#ffffff", 12, -4, 50, 8, 4);
    for (const side of [-1, 1]) disc(pen, 69, side * 13, 4.6, "#fff4b8");
    block("#1f2227", -54, -18, 30, 36, 9);
    // Whoever's driving
    pen.strokeStyle = "#1f2227";
    pen.lineWidth = 4;
    pen.beginPath();
    pen.ellipse(2, 0, 6, 15, 0, 0, TAU);
    pen.stroke();
    pen.strokeStyle = "#2f66d0";
    pen.lineWidth = 11;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(-30, -21);
    pen.quadraticCurveTo(-14, -26, -2, -13);
    pen.moveTo(-30, 21);
    pen.quadraticCurveTo(-14, 26, -2, 13);
    pen.stroke();
    pen.fillStyle = "#3a78e8";
    pen.beginPath();
    pen.ellipse(-31, 0, 14, 28, 0, 0, TAU);
    pen.fill();
    natural(() => {
      disc(pen, 0, -12, 5, "#b9774a");
      disc(pen, 0, 12, 5, "#b9774a");
    });
    pen.fillStyle = "#e9dfc9";
    pen.beginPath();
    pen.ellipse(-14, 0, 11, 13, 0, 0, TAU);
    pen.fill();
    disc(pen, -28, 0, 16, "#fffaf0");
    disc(pen, -28, 0, 3, "#d8cdb4");
  }
};

export default lawn;
