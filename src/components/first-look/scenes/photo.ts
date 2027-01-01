import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  fill,
  lerp,
  put,
  set,
  sheet,
  soften,
  Spring,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* An evening through a camera. The hand chooses what's sharp: far away at the top, close by at the bottom. */

/** How far away things are, 0 to 1, from the far hills to the grass in front of the lens. */
const [FAR, HERE, CLOSE] = [0, 0.4, 1];
const BLADES = 7;

type Layer = { sharp: HTMLCanvasElement; soft: HTMLCanvasElement };
type Print = { picture: HTMLCanvasElement; age: number; x: number; y: number; turn: number };

const photo: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let hills: Layer;
  let people: Layer;
  let title: Layer;
  let grass: Layer[] = [];
  let lights: { x: number; y: number; r: number; color: string }[] = [];
  let couple = { x: 0, y: 0, size: 1 };
  let horizon = 0;
  let clock = 0;
  let hand = { x: 0, y: 0 };
  const focus = new Spring(1, 60, 9);
  const mark = { x: 0, y: 0, size: 1 };
  let locked = false;
  /** Seconds since the shutter was pressed. */
  let shutter: number | undefined;
  let snap = false;
  let prints: Print[] = [];

  function layer(draw: (pen: Pen) => void, blur: number): Layer {
    const { w, h, scale } = room;
    const [sharp, pen] = sheet(w, h, scale);
    draw(pen);
    return { sharp, soft: soften(sharp, 0.25 / scale, blur * 0.25) };
  }

  /** `much` is how blurred it is, 0 to 1. */
  function show(pen: Pen, { sharp, soft }: Layer, much: number) {
    const { w, h } = room;
    const share = smooth(clamp(much));
    if (share > 0.02) {
      pen.globalAlpha = Math.min(1, share * 1.6);
      pen.drawImage(soft, 0, 0, w, h);
    }
    if (share < 0.98) {
      pen.globalAlpha = 1 - share;
      pen.drawImage(sharp, 0, 0, w, h);
    }
    pen.globalAlpha = 1;
  }

  return {
    rest: () => ({ x: couple.x, y: couple.y - 55 * couple.size }),
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      horizon = words.y - h * (narrow ? 0.12 : 0.1);
      const blur = Math.min(w, h) * 0.016;
      hills = layer(drawHills, blur * 1.3);
      const size = (Math.min(h, w * 1.3) * 0.2) / 100;
      couple = { x: w * (narrow ? 0.72 : 0.8), y: words.y - h * 0.018, size };
      people = layer(drawPeople, blur * 0.7);

      const [, pen] = sheet(1, 1);
      // It ends above the couple's heads.
      const high = couple.y - 100 * size - free.y;
      const box = { ...free, y: free.y + free.h * 0.03, h: Math.min(free.h * (narrow ? 0.62 : 0.78), high) };
      letters = set(pen, name, {
        font,
        box,
        lines: narrow ? 5 : 3,
        leading: 1,
        largest: h * 0.32,
        align: "left",
        sit: 0.3,
      });
      title = layer((on) => {
        on.fillStyle = "#fffaf0";
        write(on, letters);
      }, blur * 0.55);
      grass = [0, 1, 2].map((row) => layer((on) => drawGrass(on, row), blur * 1.5));
      lights = Array.from({ length: 34 }, () => ({
        x: roll() * w,
        y: horizon - h * 0.16 + roll() ** 2 * h * 0.24,
        r: Math.min(w, h) * roll.between(0.012, 0.045),
        color: roll.one(["255,226,150", "255,190,120", "255,150,130"]),
      }));
      Object.assign(mark, { x: w / 2, y: h / 2 });
    },
    step({ now, dt, hand: at }) {
      clock = now;
      hand = at;
      const { h } = room;
      const middle = { x: couple.x, y: couple.y - 55 * couple.size };
      locked = Math.hypot(at.x - middle.x, at.y - middle.y) < 105 * couple.size;
      // It hunts a little before it finds something, the way cameras do.
      focus.to = clock < 0.5 ? 1 : locked ? HERE : clamp((at.y / h - 0.12) / 0.74);
      focus.step(dt);
      const quick = 1 - Math.exp(-dt * 12);
      mark.x += ((locked ? middle.x : at.x) - mark.x) * quick;
      mark.y += ((locked ? middle.y : at.y) - mark.y) * quick;
      mark.size += ((locked ? 1.15 : 0.8) - mark.size) * quick;
      if (shutter !== undefined) {
        const before = shutter;
        shutter += dt;
        if (before < 0.14 && shutter >= 0.14) snap = true;
        if (shutter > 0.5) shutter = undefined;
      }
      for (const print of prints) print.age += dt;
      prints = prints.filter(({ age }) => age < 6);
    },
    draw(pen) {
      const { w, h } = room;
      const at = focus.at;
      show(pen, hills, Math.abs(at - FAR) * 1.25);
      // Lights that are out of focus turn into discs.
      const soft = smooth(clamp((at - 0.3) * 2.2));
      if (soft > 0) {
        lights.forEach(({ x, y, r, color }, i) => {
          const twinkle = 0.75 + 0.25 * Math.sin(clock * 1.4 + i);
          disc(pen, x + (w / 2 - hand.x) * 0.02, y, r * (0.4 + soft * 0.8), `rgba(${color},${0.34 * soft * twinkle})`);
        });
      }
      show(pen, people, Math.abs(at - HERE) * 1.5);
      show(pen, title, Math.max(0, Math.abs(at - HERE) - 0.42) * 1.1);
      grass.forEach((row, i) => {
        const sway = Math.sin(clock * (0.9 + i * 0.25) + i * 2) * 0.018;
        pen.save();
        pen.transform(1, 0, -sway, 1, sway * h + (w / 2 - hand.x) * 0.012 * (i + 1), 0);
        show(pen, row, Math.abs(at - lerp(0.72, CLOSE, i / 2)) * 1.3);
        pen.restore();
      });
      if (snap) {
        snap = false;
        takePrint(pen);
      }
      drawFinder(pen);
      for (const print of prints) drawPrint(pen, print);
      if (shutter !== undefined) drawBlades(pen, shutter < 0.14 ? shutter / 0.12 : 1 - (shutter - 0.18) / 0.22);
    },
    tap: () => void (shutter ??= 0),
    play: () => void (shutter ??= 0),
  };

  /* ---------- the evening ---------- */

  function drawHills(pen: Pen) {
    const { w, h } = room;
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, horizon), ["#4d3f86", "#a8578f", "#f27f6c", "#ffc27a"]);
    pen.fillRect(0, 0, w, h);
    const [x, y, r] = [w * 0.66, horizon - h * 0.012, Math.min(w, h) * 0.1];
    for (const [far, alpha] of [
      [3.4, 0.1],
      [2.3, 0.14],
      [1.5, 0.2],
    ])
      disc(pen, x, y, r * far, `rgba(255,232,170,${alpha})`);
    disc(pen, x, y, r, "#fff3c9");
    // Birds on their way home
    pen.strokeStyle = "rgba(60,25,70,.7)";
    pen.lineCap = pen.lineJoin = "round";
    pen.lineWidth = Math.max(1.6, r * 0.028);
    pen.beginPath();
    for (const [bx, by, wing] of [
      [-2.5, -0.9, 0.2],
      [-2.15, -1.15, 0.15],
      [-1.9, -0.78, 0.13],
      [-1.6, -1.05, 0.1],
    ]) {
      const [cx, cy, s] = [x + bx * r, y + by * r, wing * r];
      pen.moveTo(cx - s, cy - s * 0.4);
      pen.quadraticCurveTo(cx - s * 0.4, cy - s * 0.6, cx, cy);
      pen.quadraticCurveTo(cx + s * 0.4, cy - s * 0.6, cx + s, cy - s * 0.4);
    }
    pen.stroke();
    const ridge = (base: number, tall: number, color: string, seed: number) => {
      pen.fillStyle = color;
      pen.beginPath();
      pen.moveTo(0, h);
      for (let i = 0; i <= 60; i++) {
        const at = i / 60;
        const up =
          Math.sin(at * 5 + seed) * 0.5 + Math.sin(at * 11 + seed * 2) * 0.24 + Math.sin(at * 23 + seed) * 0.08;
        pen.lineTo(at * w, base - tall * (0.6 + up));
      }
      pen.lineTo(w, h);
      pen.fill();
    };
    ridge(horizon + h * 0.02, h * 0.1, "#d2657c", 1);
    ridge(horizon + h * 0.05, h * 0.075, "#a04a78", 3.4);
    ridge(horizon + h * 0.08, h * 0.05, "#6f3468", 6);
  }

  /** Two people on a hill, and the tree they came for */
  function drawPeople(pen: Pen) {
    const { w, h, narrow } = room;
    const { x, y, size } = couple;
    const dark = "#371740";
    pen.fillStyle = dark;
    pen.beginPath();
    pen.moveTo(0, h);
    pen.lineTo(0, y + h * 0.1);
    pen.bezierCurveTo(w * 0.3, y + h * 0.08, w * 0.55, y - h * 0.005, x, y - h * 0.004);
    pen.bezierCurveTo(w * 0.92, y - h * 0.002, w * 0.97, y + h * 0.02, w, y + h * 0.03);
    pen.lineTo(w, h);
    pen.fill();
    put(
      pen,
      x + (narrow ? 62 : 96) * size,
      y + 4,
      () => {
        fill(pen, dark, "M-7 0C-5-40-8-70-10-90L12-90C8-66 8-36 12 0Z");
        for (const [cx, cy, r] of [
          [-34, -112, 34],
          [6, -136, 42],
          [44, -112, 34],
          [4, -100, 38],
        ])
          disc(pen, cx, cy, r, dark);
      },
      { size: size * 1.15 },
    );
    put(
      pen,
      x,
      y,
      () => {
        // One in a suit and one in a dress, holding hands
        fill(pen, dark, "M-38 2L-35-46C-36-58-34-72-26-75C-18-78-10-74-8-64L-5-44L-8 2H-18L-21-36L-26 2Z");
        disc(pen, -20, -87, 9.5, dark);
        fill(
          pen,
          "#fff0dc",
          "M22-74C30-74 34-66 33-56L31-48C38-30 48-12 52 2H4C6-14 12-32 17-48L14-58C13-68 16-74 22-74Z",
        );
        disc(pen, 23, -86, 9, dark);
        disc(pen, 30, -92, 5.5, dark);
        pen.strokeStyle = dark;
        pen.lineWidth = 5.5;
        pen.lineCap = "round";
        pen.beginPath();
        pen.moveTo(-9, -64);
        pen.quadraticCurveTo(-3, -48, 3, -42);
        pen.quadraticCurveTo(10, -48, 16, -64);
        pen.stroke();
        pen.strokeStyle = "#ffcf8a";
        pen.lineWidth = 2;
        pen.beginPath();
        pen.arc(-20, -87, 9.5, 2.2, 4.4);
        pen.moveTo(-35, -48);
        pen.lineTo(-33, -68);
        pen.stroke();
      },
      { size },
    );
  }

  function drawGrass(pen: Pen, row: number) {
    const { w, h, narrow, words } = room;
    const color = ["#4a1f4e", "#321338", "#1f0b26"][row];
    const base = lerp(words.y + h * 0.05, h * 0.98, row / 2);
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(0, h);
    for (let i = 0; i <= 24; i++) pen.lineTo((i / 24) * w, base + Math.sin(i * 1.3 + row) * h * 0.008);
    pen.lineTo(w, h);
    pen.fill();
    const tall = h * [0.1, 0.13, 0.2][row];
    pen.strokeStyle = color;
    pen.lineCap = "round";
    for (let i = 0; i < w / (9 + row * 5); i++) {
      // Lower where the words are, so they stay easy to read
      const x = roll() * w;
      const side = Math.abs(x / w - 0.5) * 2;
      const long = tall * roll.between(0.35, 1) * (row === 2 ? 0.25 + side ** 3 * 1.2 : 1);
      const lean = roll.between(-0.4, 0.4) * long;
      pen.lineWidth = roll.between(1.4, 3.4) * (1 + row * 0.6);
      pen.beginPath();
      pen.moveTo(x, base + 8);
      pen.quadraticCurveTo(x + lean * 0.2, base - long * 0.6, x + lean, base - long);
      pen.stroke();
      if (roll() < 0.12) {
        const petal = roll.one(["#ffb25e", "#ff7d84", "#fff0d2"]);
        // On a phone there are words in front of all of it
        if (narrow && base - long > words.y) pen.globalAlpha = 0.45;
        for (let p = 0; p < 6; p++) {
          const r = (3 + row * 3.4) * 0.9;
          disc(pen, x + lean + Math.cos((p / 6) * TAU) * r, base - long + Math.sin((p / 6) * TAU) * r, r * 0.72, petal);
        }
        disc(pen, x + lean, base - long, 2.4 + row * 2.2, "#7a2a4d");
        pen.globalAlpha = 1;
      }
    }
  }

  /* ---------- the camera ---------- */

  function drawFinder(pen: Pen) {
    const { w, h, narrow, words } = room;
    const { x, y, size } = mark;
    const half = Math.min(w, h) * 0.1 * size;
    const color = locked ? "#b8ff5c" : "rgba(255,250,240,.95)";
    pen.strokeStyle = color;
    pen.lineWidth = 3;
    pen.lineCap = "butt";
    pen.beginPath();
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pen.moveTo(x + sx * half, y + sy * half * 0.45);
      pen.lineTo(x + sx * half, y + sy * half);
      pen.lineTo(x + sx * half * 0.45, y + sy * half);
    }
    pen.moveTo(x - 7, y);
    pen.lineTo(x + 7, y);
    pen.moveTo(x, y - 7);
    pen.lineTo(x, y + 7);
    pen.stroke();
    const under = y + half + (narrow ? 18 : 23);
    if (under > words.y - 12) return; // the sentence is there
    pen.fillStyle = color;
    pen.font = font(narrow ? 13 : 16, "nunito");
    // It turns around before it would run off the picture.
    const right = x + half * 2 > w;
    pen.textAlign = right ? "right" : "left";
    pen.textBaseline = "alphabetic";
    const meters = lerp(9, 0.4, clamp(focus.at) ** 0.5);
    pen.fillText(`f/1.8  1/500  ${meters.toFixed(1)} m`, x + (right ? half : -half), under);
    pen.textAlign = "left";
  }

  function takePrint(pen: Pen) {
    const { w, h, scale, words } = room;
    const wide = Math.min(210, w * 0.3);
    const [picture, on] = sheet(wide, wide, scale);
    const across = Math.min(w, h) * 0.62;
    const [sx, sy] = [clamp(mark.x - across / 2, 0, w - across), clamp(mark.y - across / 2, 0, h - across)];
    on.imageSmoothingQuality = "high";
    on.drawImage(pen.canvas, sx * scale, sy * scale, across * scale, across * scale, 0, 0, wide, wide);
    prints.push({
      picture,
      age: 0,
      x: w * roll.between(room.narrow ? 0.3 : 0.4, room.narrow ? 0.6 : 0.7),
      y: words.y - wide * 0.72,
      turn: roll.between(-0.16, 0.16),
    });
    if (prints.length > 4) prints.shift();
  }

  function drawPrint(pen: Pen, { picture, age, x, y, turn }: Print) {
    const wide = picture.width / room.scale;
    const [rim, foot] = [wide * 0.07, wide * 0.24];
    const drop = 1 - (1 - clamp((age - 0.1) / 0.5)) ** 3;
    const gone = smooth((age - 4.6) / 0.9);
    const from = -wide * 1.6;
    put(
      pen,
      x,
      lerp(from, y, drop) + gone * room.h,
      () => {
        pen.fillStyle = "rgba(25,5,30,.3)";
        pen.fillRect(-wide / 2 - rim + 7, -wide / 2 - rim + 10, wide + rim * 2, wide + rim + foot);
        pen.fillStyle = "#fffdf6";
        pen.fillRect(-wide / 2 - rim, -wide / 2 - rim, wide + rim * 2, wide + rim + foot);
        pen.drawImage(picture, -wide / 2, -wide / 2, wide, wide);
        // It develops while you watch.
        pen.fillStyle = `rgba(66,46,60,${0.85 * (1 - smooth((age - 0.4) / 1.6))})`;
        pen.fillRect(-wide / 2, -wide / 2, wide, wide);
      },
      { turn: lerp(turn * 4, turn, drop) },
    );
  }

  /** `shut` runs from 0, wide open, to 1. */
  function drawBlades(pen: Pen, shut: number) {
    const { w, h } = room;
    const c = smooth(clamp(shut));
    if (c <= 0) return;
    const r = lerp(Math.hypot(w, h) * 0.62, 0, c);
    const turn = c * 1.1;
    const corner = (i: number) => {
      const angle = turn + (i / BLADES) * TAU;
      return [w / 2 + Math.cos(angle) * r, h / 2 + Math.sin(angle) * r] as const;
    };
    const far = Math.hypot(w, h);
    for (let i = 0; i < BLADES; i++) {
      const [ax, ay] = corner(i);
      const [bx, by] = corner(i + 1);
      const out = turn + ((i + 0.5) / BLADES) * TAU;
      const along = Math.atan2(by - ay, bx - ax);
      pen.fillStyle = i % 2 ? "#17131c" : "#211b28";
      pen.beginPath();
      pen.moveTo(ax - Math.cos(along) * far * 0.02, ay - Math.sin(along) * far * 0.02);
      pen.lineTo(bx + Math.cos(along) * far, by + Math.sin(along) * far);
      pen.lineTo(bx + Math.cos(out) * far * 1.4, by + Math.sin(out) * far * 1.4);
      pen.lineTo(ax + Math.cos(out) * far * 1.4, ay + Math.sin(out) * far * 1.4);
      pen.fill();
      pen.strokeStyle = "#3a3145";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(ax, ay);
      pen.lineTo(bx + Math.cos(along) * far, by + Math.sin(along) * far);
      pen.stroke();
    }
  }
};

export default photo;
