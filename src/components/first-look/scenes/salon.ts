import { clamp, smooth } from "@/lib/ease";
import {
  aside,
  blend,
  dice,
  dyed,
  lerp,
  letters as apart,
  put,
  roundRect,
  set,
  sheet,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A name in somebody's hair. The hand has the comb. */

const TONES = [
  { dark: "#6b2207", mid: "#b64f1a", light: "#f3a860" },
  { dark: "#4d0418", mid: "#a5122f", light: "#f2707a" },
  { dark: "#1f0f0a", mid: "#54301f", light: "#b28259" },
  { dark: "#300d4c", mid: "#6f2da3", light: "#c493f2" },
  { dark: "#052f37", mid: "#0e6b72", light: "#6bd2ca" },
];
/** Places along a lock that can move by themselves. */
const JOINTS = 12;

type Lock = {
  x: number;
  wide: number;
  long: number;
  phase: number;
  /** Which of the ready-made colorings it gets. */
  tint: number;
  hairs: number[];
  off: Float32Array;
  speed: Float32Array;
};

const salon: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let title: HTMLCanvasElement;
  let back: Lock[] = [];
  let front: Lock[] = [];
  let long = 600;
  let clock = 0;
  let color = 0;
  /** The color that's going, and how far down the new one has run. */
  let last = 0;
  let dye = 1;
  let comb = { x: 0, y: 0, turn: 0 };

  const lock = (x: number, wide: number, hairs: number): Lock => ({
    x,
    wide,
    long: long * roll.between(0.95, 1.07),
    phase: roll.between(-0.5, 0.5),
    tint: Math.floor(roll() * 4),
    hairs: Array.from({ length: hairs }, () => roll.between(-0.42, 0.42)),
    off: new Float32Array(JOINTS),
    speed: new Float32Array(JOINTS),
  });

  /** Where a joint would hang if nobody touched it: in waves, more so toward the ends. */
  function rest(it: Lock, share: number) {
    const swell = Math.min(room.w, room.h) * 0.075;
    const wave = Math.sin(share * 7.4 + it.x * 0.0028 + it.phase - clock * 0.35);
    return it.x + wave * swell * share ** 0.7 + Math.sin(clock * 0.7 + it.x * 0.005) * 9 * share;
  }

  function comb_(it: Lock, dt: number, hand: { x: number; y: number; vx: number }) {
    const reach = Math.min(room.w, room.h) * 0.13;
    for (let i = 1; i < JOINTS; i++) {
      const share = i / (JOINTS - 1);
      const [x, y] = [rest(it, share) + it.off[i], share * it.long];
      const [dx, dy] = [x - hand.x, y - hand.y];
      const near = Math.exp(-(dx * dx + dy * dy) / (reach * reach));
      const next = i < JOINTS - 1 ? it.off[i + 1] : it.off[i];
      const pull = (it.off[i - 1] + next - 2 * it.off[i]) * 260 - it.off[i] * 26;
      it.speed[i] += (pull - it.speed[i] * 3.6 + near * (clamp(hand.vx, -1500, 1500) * 7 + Math.sign(dx) * 300)) * dt;
    }
    for (let i = 1; i < JOINTS; i++) it.off[i] += it.speed[i] * dt;
  }

  /** From the roots to the ends: dark, a band of light, dark, another one */
  function paints(pen: Pen) {
    const run = dye * 1.25;
    return Array.from({ length: 4 }, (_, i) => {
      const shift = (i - 1.5) * 0.028;
      const gradient = pen.createLinearGradient(0, 0, 0, long);
      const thin = pen.createLinearGradient(0, 0, 0, long);
      const stops: [number, "dark" | "mid" | "light", "dark" | "mid" | "light"][] = [
        [0, "mid", "dark"],
        [0.13, "mid", "light"],
        [0.23, "light", "light"],
        [0.34, "mid", "light"],
        [0.5, "dark", "mid"],
        [0.66, "mid", "light"],
        [0.75, "light", "light"],
        [0.86, "mid", "dark"],
        [1, "dark", "dark"],
      ];
      for (const [at, wide, hair] of stops) {
        const place = clamp(at + (at && at < 1 ? shift : 0));
        const tone = TONES[place < run ? color : last];
        gradient.addColorStop(place, dyed(wide === "light" ? mixed(tone.mid, tone.light, 0.42) : tone[wide]));
        thin.addColorStop(place, dyed(tone[hair]));
      }
      return { gradient, thin };
    });
  }

  function drawLock(pen: Pen, it: Lock, { gradient, thin }: { gradient: CanvasGradient; thin: CanvasGradient }) {
    const xs: number[] = [];
    for (let i = 0; i < JOINTS; i++) xs.push(rest(it, i / (JOINTS - 1)) + it.off[i]);
    const y = (i: number) => (i / (JOINTS - 1)) * it.long;
    const half = (i: number) => {
      const share = i / (JOINTS - 1);
      return it.wide * 0.5 * (1 - 0.95 * share ** 9) * (1 + 0.14 * Math.sin(share * 9 + it.phase * 8));
    };
    const along = (side: number, from: number, to: number) => {
      const step = from < to ? 1 : -1;
      for (let i = from; i !== to; i += step) {
        const [a, b] = [xs[i] + half(i) * side, xs[i + step] + half(i + step) * side];
        pen.quadraticCurveTo(a, y(i), (a + b) / 2, (y(i) + y(i + step)) / 2);
      }
      pen.lineTo(xs[to] + half(to) * side, y(to));
    };
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(xs[0] - half(0), 0);
    along(-1, 0, JOINTS - 1);
    along(1, JOINTS - 1, 0);
    pen.fill();
    pen.strokeStyle = thin;
    pen.lineWidth = Math.max(0.9, it.wide * 0.035);
    pen.beginPath();
    for (const hair of it.hairs) {
      pen.moveTo(xs[0] + it.wide * hair, 0);
      along(hair * 2, 0, JOINTS - 1);
    }
    pen.stroke();
  }

  return {
    rest: () => aside(room),
    fit(next) {
      room = next;
      const { free, narrow, w, h, words, scale } = room;
      long = words.y - h * 0.045;
      const [canvas, pen] = sheet(w, h, scale);
      const box = { ...free, y: free.y + free.h * 0.03, h: free.h * 0.8 };
      letters = set(pen, name, { font, box, lines: narrow ? 4 : 3, leading: 0.98, largest: h * 0.4 });
      const { size } = letters;
      title = canvas;
      pen.lineJoin = "round";
      pen.fillStyle = pen.strokeStyle = "rgba(30,4,0,.16)";
      for (const wide of [0.12, 0.07, 0.03]) {
        pen.lineWidth = size * wide;
        write(pen, letters, "stroke", 0, size * 0.03);
      }
      pen.fillStyle = "#fff3ea";
      write(pen, letters);

      const wide = Math.max(26, Math.min(w, h) * 0.056);
      const count = Math.ceil(w / (wide * 0.3));
      back = Array.from({ length: count }, (_, i) =>
        lock(lerp(-wide, w + wide, i / (count - 1)) + roll.between(-6, 6), wide * roll.between(0.7, 1.3), 5),
      ).sort(() => roll() - 0.5);
      // And a few loose ones that hang in front of it, between two letters
      const gaps = apart(pen, letters).filter(({ at }) => at % 3 === 1);
      front = gaps
        .slice(0, narrow ? 4 : 7)
        .map((letter) => lock(letter.x + letter.w * roll.between(0.94, 1.04), Math.max(6, wide * 0.24), 2));
      comb = { x: w / 2, y: free.y, turn: 0 };
    },
    step({ now, dt, hand }) {
      clock = now;
      dye = Math.min(1, dye + dt / 1.5);
      for (const it of back) comb_(it, dt, hand);
      for (const it of front) comb_(it, dt, hand);
      const quick = 1 - Math.exp(-dt * 14);
      comb.x += (hand.x - comb.x) * quick;
      comb.y += (hand.y - comb.y) * quick;
      comb.turn += (clamp(hand.vx / 1500, -0.5, 0.5) - comb.turn) * Math.min(1, dt * 6);
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#ffd5cf";
      pen.fillRect(0, 0, w, h);
      const tints = paints(pen);
      pen.fillStyle = tints[1].gradient;
      pen.fillRect(0, 0, w, long * 0.74);
      for (const it of back) drawLock(pen, it, tints[it.tint]);
      // Darker at the roots
      pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, h * 0.17), ["rgba(30,4,0,.5)", "rgba(30,4,0,0)"]);
      pen.fillRect(0, 0, w, h * 0.17);
      pen.drawImage(title, 0, 0, w, h);
      for (const it of front) drawLock(pen, it, tints[it.tint]);
      put(pen, comb.x, comb.y, () => drawComb(pen), { turn: comb.turn - 0.12, size: Math.min(w, h) / 760 });
    },
    tap(x, y) {
      for (const it of [...back, ...front]) {
        for (let i = 1; i < JOINTS; i++) {
          const share = i / (JOINTS - 1);
          const dx = rest(it, share) - x;
          it.speed[i] += Math.sign(dx) * Math.exp(-(dx * dx + (share * it.long - y) ** 2) / 26000) * 620;
        }
      }
    },
    play() {
      last = color;
      color = (color + 1) % TONES.length;
      dye = 0;
      for (const it of [...back, ...front])
        for (let i = 1; i < JOINTS; i++) it.speed[i] += roll.between(-60, 130) * (i / JOINTS);
    },
  };

  /** Its teeth are at 0, 0 and point down. */
  function drawComb(pen: Pen) {
    pen.fillStyle = "rgba(30,4,0,.22)";
    roundRect(pen, -108, -66, 236, 44, 20);
    pen.fill();
    pen.fillStyle = "#17343a";
    for (let i = 0; i < 24; i++) {
      roundRect(pen, -106 + i * 9, -40, 4.6, i === 0 || i === 23 ? 74 : 66, 2.3);
      pen.fill();
    }
    roundRect(pen, -116, -76, 236, 42, 20);
    pen.fill();
    pen.fillStyle = "#2b5a62";
    roundRect(pen, -104, -70, 210, 8, 4);
    pen.fill();
  }
};

/** A color part of the way from one to another, both written as #rrggbb. */
function mixed(from: string, to: string, share: number) {
  const part = (color: string, at: number) => parseInt(color.slice(at, at + 2), 16);
  return `rgb(${[1, 3, 5].map((at) => Math.round(lerp(part(from, at), part(to, at), smooth(share)))).join()})`;
}

export default salon;
