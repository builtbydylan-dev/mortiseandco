import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  ink,
  lerp,
  set,
  sheet,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A beer from very close up. Its head is behind the menu, and the name is foam, further down in the glass. */

type Beer = { beer: string[]; foam: string; shade: string; deep: string };
const BEERS: Beer[] = [
  { beer: ["#f0a01f", "#d2760c", "#8f4204"], foam: "#fff5dc", shade: "#efd49c", deep: "#7a3602" },
  { beer: ["#5b2b12", "#341609", "#180904"], foam: "#edd5a8", shade: "#c79f62", deep: "#120602" },
  { beer: ["#d4531f", "#a52f10", "#5f1406"], foam: "#fde9cd", shade: "#e3b98a", deep: "#4a0e04" },
];
/** How many parts the surface is worked out in. */
const PARTS = 72;

type Bubble = { x: number; y: number; r: number; speed: number; phase: number };

const bar: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  const surface = new Float32Array(PARTS + 1);
  const speeds = new Float32Array(PARTS + 1);
  const lumps = Array.from({ length: 64 }, () => ({ along: roll(), r: roll.between(0.45, 1.15), phase: roll() * TAU }));
  const pores = Array.from({ length: 130 }, () => ({ x: roll(), up: roll() ** 1.6, r: roll.between(0.1, 0.5) }));
  let room: Room;
  let letters: Lettering;
  let which = 0;
  let glass: HTMLCanvasElement;
  let written: HTMLCanvasElement;
  let bubbles: Bubble[] = [];
  let clock = 0;
  let hand = { x: 0, y: 0 };
  /** The beer before this one, and how much of it has gone. */
  let last: HTMLCanvasElement | undefined;
  let gone = 1;
  /** How far down the foam reaches: over the whole name while a beer is being poured, then it settles. */
  let deep = 0;
  /** Seconds since somebody asked for another one. */
  let pouring: number | undefined;
  const RISE = 0.75;

  const rest = () => room.free.y + room.h * 0.025;
  const lump = () => Math.min(room.w, room.h) * 0.026;
  /** As deep as the foam gets. The words below the name have to stay readable. */
  const full = () => room.words.y - lump() * 2.6;
  const spawn = (y = room.h + roll() * 60): Bubble => ({
    x: roll() * room.w,
    y,
    r: roll.between(1.6, 6.5),
    speed: roll.between(60, 170),
    phase: roll() * TAU,
  });

  /** The beer behind everything, and the name in its foam. */
  function brew() {
    const { w, h, scale } = room;
    const { beer, foam, shade, deep: dark } = BEERS[which];
    const [canvas, pen] = sheet(w, h, 0.5);
    glass = canvas;
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, h), beer);
    pen.fillRect(0, 0, w, h);
    const foot = room.words.y;
    pen.fillStyle = blend(pen.createLinearGradient(0, foot - h * 0.14, 0, foot), [
      "rgba(30,8,0,0)",
      "rgba(30,8,0,.31)",
    ]);
    pen.fillRect(0, foot - h * 0.14, w, h);
    // The glass is round: darker at the sides, with a strip of light down the left.
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, w, 0), [
      [0, "rgba(30,8,0,.5)"],
      [0.07, "rgba(30,8,0,.1)"],
      [0.1, "rgba(255,240,200,.2)"],
      [0.15, "rgba(255,240,200,.05)"],
      [0.5, "rgba(255,240,200,.12)"],
      [0.9, "rgba(30,8,0,.06)"],
      [1, "rgba(30,8,0,.5)"],
    ]);
    pen.fillRect(0, 0, w, h);

    const { size, box } = letters;
    const pad = size * 0.2;
    const [ahead, on] = sheet(box.w + pad * 2, box.h + pad * 2, scale);
    written = ahead;
    on.translate(pad - box.x, pad - box.y);
    on.lineJoin = "round";
    on.fillStyle = on.strokeStyle = dark;
    on.lineWidth = size * 0.05;
    write(on, letters, "fill", size * 0.03, size * 0.045);
    write(on, letters, "stroke", size * 0.03, size * 0.045);
    on.fillStyle = on.strokeStyle = foam;
    on.lineWidth = size * 0.022;
    write(on, letters);
    write(on, letters, "stroke");
    // Froth: little bubbles, most of them along the edges
    const step = size * 0.022;
    const inked = ink(letters, step);
    for (const { x, y } of inked.points()) {
      const edge = [-2, 2].some((far) => !inked.has(x + far * step, y) || !inked.has(x, y + far * step));
      if (roll() > (edge ? 0.2 : 0.035)) continue;
      const r = size * roll.between(0.008, edge ? 0.03 : 0.018);
      disc(on, x, y, r, foam);
      on.strokeStyle = shade;
      on.lineWidth = Math.max(1, size * 0.006);
      if (r > size * 0.012) on.stroke();
    }
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, h, w } = room;
      const [, pen] = sheet(1, 1);
      const top = rest() + lump() * 3;
      const box = { ...free, y: top, h: free.y + free.h - top - h * 0.03 };
      const caps = name.toUpperCase();
      letters = set(pen, caps, { font, box, lines: narrow ? 4 : 2, leading: 1.02, largest: h * 0.56 });
      brew();
      bubbles = Array.from({ length: Math.round(Math.min(150, w * 0.11 + 30)) }, () => spawn(roll() * h));
      if (!deep) deep = full();
    },
    step({ now, dt, hand: at }) {
      clock = now;
      hand = at;
      const { w, h } = room;
      let to = rest();
      if (pouring !== undefined) {
        pouring += dt;
        if (pouring < RISE) {
          deep = lerp(rest(), full(), smooth(pouring / RISE));
          to = full();
        } else {
          which = (which + 1) % BEERS.length;
          last = glass;
          gone = 0;
          brew();
          pouring = undefined;
        }
      }
      gone = Math.min(1, gone + dt / 0.5);
      // It goes down fast at first, and takes its time over the rest.
      if (to < deep) deep += (to - deep) * (1 - Math.exp(-dt * 2.1));

      // The surface is a row of weights on springs that pull on each other.
      const reach = h * 0.2;
      for (let i = 0; i <= PARTS; i++) {
        const x = (i / PARTS) * w;
        const near = Math.exp(-(((x - at.x) / (w * 0.09)) ** 2)) * Math.exp(-(((at.y - deep) / reach) ** 2));
        const lean = (x / w - 0.5) * clamp(at.vx / 900, -1, 1);
        const left = surface[Math.max(0, i - 1)];
        const right = surface[Math.min(PARTS, i + 1)];
        const pull = (left + right - 2 * surface[i]) * 700 - surface[i] * 26 - speeds[i] * 2.4;
        speeds[i] += (pull + near * at.vy * 3.5 + near * Math.abs(at.vx) * 0.9 + lean * h * 0.9) * dt;
      }
      // Beer is thick enough that neighbors never move very differently.
      for (let i = 1; i < PARTS; i++) speeds[i] += (speeds[i - 1] + speeds[i + 1] - 2 * speeds[i]) * 0.3;
      for (let i = 0; i <= PARTS; i++) surface[i] = clamp(surface[i] + speeds[i] * dt, -h * 0.07, h * 0.07);

      const pace = Math.hypot(at.vx, at.vy);
      for (const bubble of bubbles) {
        bubble.y -= bubble.speed * (0.7 + bubble.r * 0.12) * dt;
        bubble.x += Math.sin(clock * 3 + bubble.phase) * 14 * dt;
        // What the hand moves through goes along with it.
        const near = Math.exp(-((bubble.x - at.x) ** 2 + (bubble.y - at.y) ** 2) / 9000);
        bubble.x += at.vx * near * dt * 0.8;
        bubble.y += at.vy * near * dt * 0.8;
        if (bubble.y < deep - 10 || bubble.x < -20 || bubble.x > w + 20) Object.assign(bubble, spawn());
      }
      if (pace > 260 && at.y > deep) {
        const bubble = bubbles[Math.floor(roll() * bubbles.length)];
        Object.assign(bubble, {
          x: at.x + roll.between(-24, 24),
          y: at.y + roll.between(-24, 24),
          r: roll.between(2, 9),
        });
      }
    },
    draw(pen) {
      const { w, h } = room;
      pen.drawImage(glass, 0, 0, w, h);
      if (last && gone < 1) {
        pen.globalAlpha = 1 - gone;
        pen.drawImage(last, 0, 0, w, h);
        pen.globalAlpha = 1;
      }
      const shine = blend(pen.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, h * 0.5), [
        "rgba(255,226,150,.26)",
        "rgba(255,226,150,0)",
      ]);
      pen.fillStyle = shine;
      pen.fillRect(0, 0, w, h);
      bubbles.forEach((bubble, i) => i % 3 && drawBubble(pen, bubble));

      // The name, seen through moving beer
      const { box, size } = letters;
      const pad = size * 0.2;
      const { scale } = room;
      const strip = 5;
      const [wide, high] = [box.w + pad * 2, box.h + pad * 2];
      for (let y = 0; y < high; y += strip) {
        const sway = Math.sin((box.y + y) * 0.019 - clock * 1.9) * (1.2 + size * 0.006);
        const tall = Math.min(strip, high - y);
        pen.drawImage(
          written,
          0,
          y * scale,
          written.width,
          tall * scale,
          box.x - pad + sway,
          box.y - pad + y,
          wide,
          tall + 0.6,
        );
      }
      bubbles.forEach((bubble, i) => i % 3 || drawBubble(pen, bubble));
      drawHead(pen);
    },
    tap(x, y) {
      // A burst of bubbles
      for (let i = 0; i < 26; i++) {
        const bubble = bubbles[(i * 5 + 2) % bubbles.length];
        const angle = roll() * TAU;
        const far = roll.between(6, 60);
        Object.assign(bubble, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, r: roll.between(2, 11) });
      }
      const i = Math.round((x / room.w) * PARTS);
      if (i > 0 && i < PARTS) speeds[i] += room.h * 0.9;
    },
    play: () => void (pouring ??= 0),
  };

  function drawBubble(pen: Pen, { x, y, r }: Bubble) {
    // Fainter behind the words
    pen.globalAlpha = clamp((room.words.y - y) / 60, 0.25, 1);
    disc(pen, x, y, r, "rgba(255,236,190,.22)");
    pen.strokeStyle = "rgba(255,244,214,.72)";
    pen.lineWidth = 1.2;
    pen.stroke();
    if (r > 3) disc(pen, x - r * 0.32, y - r * 0.34, r * 0.24, "rgba(255,255,245,.95)");
    pen.globalAlpha = 1;
  }

  function drawHead(pen: Pen) {
    const { w } = room;
    const { foam, shade } = BEERS[which];
    const big = lump();
    const edge = (along: number) => {
      const at = clamp(along) * PARTS;
      const i = Math.min(PARTS - 1, Math.floor(at));
      return deep + lerp(surface[i], surface[i + 1], at - i);
    };
    for (const [color, drop, size] of [
      [shade, big * 0.75, 1.12],
      [foam, 0, 1],
    ] as const) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(w, 0);
      for (let i = PARTS; i >= 0; i--) pen.lineTo((i / PARTS) * w, deep + surface[i] + drop);
      pen.closePath();
      pen.fill();
      pen.beginPath();
      lumps.forEach(({ along, r, phase }, i) => {
        const spot = (i + along * 0.8) / lumps.length;
        const x = spot * w;
        const size_ = big * r * size * (1 + Math.sin(clock * 0.9 + phase) * 0.08);
        const y = edge(spot) + drop - size_ * 0.25;
        pen.moveTo(x + size_, y);
        pen.arc(x, y, size_, 0, TAU);
      });
      pen.fill();
    }
    // Holes in the froth, more of them near the beer
    pen.strokeStyle = shade;
    pen.lineWidth = 1.6;
    pen.beginPath();
    for (const { x, up, r } of pores) {
      const y = edge(x) - big * 0.2 - up * Math.max(big * 3, deep * 0.9);
      if (y < -20) continue;
      pen.moveTo(x * w + r * big, y);
      pen.arc(x * w, y, r * big, 0, TAU);
    }
    pen.stroke();
  }
};

export default bar;
