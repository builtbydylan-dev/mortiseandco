import { between, clamp } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  fill,
  ink,
  natural,
  put,
  roundRect,
  set,
  sheet,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* The name needs a haircut. The hand is the comb, and the clippers come by when they're asked. */

const HAIR = ["#1d1310", "#33211a", "#4c3226"];
/** Seconds the clippers take per line, and how long a cut lasts before it starts growing out. */
const [CUT, FRESH, GROW] = [1.5, 5, 7];

type Strand = {
  x: number;
  y: number;
  long: number;
  angle: number;
  line: number;
  bend: number;
  speed: number;
  shade: number;
};

const barber: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let strands: Strand[] = [];
  let clock = 0;
  /** When the clippers started, in seconds on the clock. The first time, that's once the hair is at its longest. */
  let cutAt = 1.4;
  let clips: { x: number; y: number; vx: number; vy: number; angle: number; spin: number; shade: number }[] = [];
  let pole = { x: 0, w: 0, y: 0, h: 0 };

  /** Where the clippers are: how far along which line. */
  function clippers() {
    const since = clock - cutAt;
    const line = Math.floor(since / CUT);
    if (since < 0 || line >= letters.lines.length) return;
    const { x, y, w } = letters.lines[line];
    const along = since / CUT - line;
    const reach = letters.size * 0.5;
    const right = line % 2 === 0;
    const share = right ? along : 1 - along;
    return { line, right, x: x - reach + (w + reach * 2) * share, y: y - letters.size * 0.36 };
  }

  /** How long a hair is now, from 0.1 (just cut) to 1. */
  function length({ x, line }: Strand) {
    const { x: left, w } = letters.lines[line];
    const reach = letters.size * 0.5;
    const along = (x - left + reach) / (w + reach * 2);
    const when = cutAt + CUT * (line + (line % 2 === 0 ? along : 1 - along));
    const since = clock - when;
    if (since < 0) return Math.min(1, 0.25 + clock * 0.55);
    // Nothing grows back before the last line is done.
    const grows = Math.max(when + FRESH, cutAt + CUT * letters.lines.length + 2);
    return 0.1 + 0.9 * between(0, GROW, clock - grows);
  }

  return {
    busy: () => clock < cutAt + CUT * letters.lines.length,
    // For a picture, it gets a fresh cut.
    rest: () => void (cutAt = clock),
    fit(next) {
      room = next;
      const { free, narrow, w, h } = room;
      const [, pen] = sheet(1, 1);
      const wide = narrow ? w * 0.1 : w * 0.05;
      pole = { x: w - (narrow ? 20 : w * 0.044) - wide, w: wide, y: free.y + free.h * 0.04, h: free.h * 0.94 };
      const hairy = Math.min(w, h) * 0.045;
      const box = { x: free.x + hairy, y: free.y + hairy, w: pole.x - free.x - hairy * 3, h: free.h - hairy * 1.6 };
      letters = set(pen, name, { font, box, lines: narrow ? 5 : 4, leading: 0.9, largest: h * 0.36 });
      const { size } = letters;
      const step = Math.max(2.6, Math.sqrt((letters.box.w * letters.box.h * 0.5) / 2900));
      const inked = ink(letters, step);
      strands = inked.points().map(({ x, y }) => {
        // Hair at an edge points away from the letter, the rest of it hangs.
        let [dx, dy] = [0, 0.32];
        for (let a = 0; a < TAU; a += TAU / 8) {
          if (inked.has(x + Math.cos(a) * step * 2.2, y + Math.sin(a) * step * 2.2)) continue;
          dx += Math.cos(a);
          dy += Math.sin(a) * 0.9;
        }
        const line = letters.lines.reduce(
          (best, it, i) =>
            Math.abs(it.y - size * 0.36 - y) < Math.abs(letters.lines[best].y - size * 0.36 - y) ? i : best,
          0,
        );
        return {
          x: x + roll.between(-0.5, 0.5) * step,
          y: y + roll.between(-0.5, 0.5) * step,
          long: size * roll.between(0.14, 0.27),
          angle: Math.atan2(dy, dx) + roll.between(-0.5, 0.5),
          line,
          bend: 0,
          speed: 0,
          shade: Math.floor(roll() * 3),
        };
      });
    },
    step({ now, dt, hand }) {
      clock = now;
      const reach = Math.max(70, letters.size * 0.6);
      const pull = clamp(hand.vx / 500, -2.2, 2.2);
      for (const strand of strands) {
        const [dx, dy] = [strand.x - hand.x, strand.y - hand.y];
        const near = Math.exp(-(dx * dx + dy * dy) / (reach * reach));
        const wind = Math.sin(clock * 1.7 + strand.x * 0.012 + strand.y * 0.02) * 0.1;
        // Combed to the side the hand moves to, and slowly falling back
        const to = wind + near * pull * -Math.sin(strand.angle);
        strand.speed += ((to - strand.bend) * 46 - strand.speed * 8.5) * dt;
        strand.bend += strand.speed * dt;
      }
      const at = clippers();
      if (at) {
        for (let i = 0; i < 3; i++) {
          clips.push({
            x: at.x + roll.between(-0.1, 0.1) * letters.size,
            y: at.y + roll.between(-0.45, 0.45) * letters.size,
            vx: roll.between(-120, 120),
            vy: roll.between(-160, 40),
            angle: roll() * TAU,
            spin: roll.between(-8, 8),
            shade: Math.floor(roll() * 3),
          });
        }
      }
      for (const clip of clips) {
        clip.vy += 900 * dt;
        clip.vx *= 1 - dt * 1.4;
        clip.x += clip.vx * dt;
        clip.y += clip.vy * dt;
        clip.angle += clip.spin * dt;
      }
      clips = clips.filter(({ y }) => y < room.h + 40);
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#ffc52e";
      pen.fillRect(0, 0, w, h);
      natural(() => drawPole(pen));

      const { size } = letters;
      pen.fillStyle = HAIR[0];
      write(pen, letters);
      // A shadow of stubble makes the edge of a fresh cut soft.
      pen.lineCap = "round";
      const grown = strands.map(length);
      HAIR.forEach((color, shade) => {
        pen.beginPath();
        strands.forEach((strand, i) => {
          if (strand.shade !== shade) return;
          const { x, y, angle, bend } = strand;
          const long = strand.long * grown[i];
          const [a, b] = [angle + bend * 0.5, angle + bend];
          const drop = long * 0.3;
          pen.moveTo(x, y);
          pen.quadraticCurveTo(
            x + Math.cos(a) * long * 0.55,
            y + Math.sin(a) * long * 0.55,
            x + Math.cos(b) * long,
            y + Math.sin(b) * long + drop,
          );
        });
        pen.strokeStyle = color;
        pen.lineWidth = Math.max(1.3, size * 0.014);
        pen.stroke();
      });
      for (const { x, y, angle, shade } of clips) {
        pen.strokeStyle = HAIR[shade];
        pen.lineWidth = Math.max(1.6, size * 0.016);
        pen.beginPath();
        const long = size * 0.07;
        pen.moveTo(x - Math.cos(angle) * long, y - Math.sin(angle) * long);
        pen.quadraticCurveTo(x, y + long * 0.5, x + Math.cos(angle) * long, y + Math.sin(angle) * long);
        pen.stroke();
      }
      const at = clippers();
      if (at) {
        const shake = Math.sin(clock * 90) * 1.5;
        put(pen, at.x + shake, at.y, () => drawClippers(pen), {
          size: (size * 1.25) / 200,
          wide: ((at.right ? 1 : -1) * size * 1.25) / 200,
          turn: Math.sin(clock * 5) * 0.05,
        });
      }
    },
    tap: () => void (cutAt = clock),
    play: () => void (cutAt = clock),
  };

  function drawPole(pen: Pen) {
    const { x, y, w, h } = pole;
    const cap = w * 0.62;
    const [top, long] = [y + cap * 1.5, h - cap * 3];
    pen.save();
    roundRect(pen, x, top, w, long, 0);
    pen.fillStyle = "#fffaf0";
    pen.fill();
    pen.clip();
    const wide = w * 0.92;
    const slide = (clock * w * 0.75) % (wide * 4);
    for (let i = -3; i < long / wide + 6; i++) {
      pen.fillStyle = i % 2 ? "#d8262e" : "#1f4fb0";
      const from = top + i * wide * 2 - slide;
      pen.beginPath();
      pen.moveTo(x, from + w * 0.9);
      pen.quadraticCurveTo(x + w / 2, from + w * 0.62, x + w, from);
      pen.lineTo(x + w, from + wide);
      pen.quadraticCurveTo(x + w / 2, from + w * 0.62 + wide, x, from + w * 0.9 + wide);
      pen.fill();
    }
    pen.fillStyle = blend(pen.createLinearGradient(x, 0, x + w, 0), [
      [0, "rgba(60,30,10,.34)"],
      [0.2, "rgba(255,255,255,0)"],
      [0.3, "rgba(255,255,255,.6)"],
      [0.42, "rgba(255,255,255,0)"],
      [1, "rgba(60,30,10,.42)"],
    ]);
    pen.fillRect(x, top, w, long);
    pen.restore();
    const steel = blend(pen.createLinearGradient(x - w * 0.2, 0, x + w * 1.2, 0), [
      "#8b8f94",
      "#f7f8f9",
      "#c2c6ca",
      "#6d7176",
    ]);
    for (const side of [-1, 1]) {
      const edge = side < 0 ? top : top + long;
      pen.fillStyle = steel;
      roundRect(pen, x - w * 0.16, side < 0 ? edge - cap * 0.5 : edge, w * 1.32, cap * 0.5, cap * 0.12);
      pen.fill();
      pen.beginPath();
      pen.ellipse(
        x + w / 2,
        edge + side * cap * 0.5,
        w * 0.5,
        cap * 0.85,
        0,
        side < 0 ? Math.PI : 0,
        side < 0 ? TAU : Math.PI,
      );
      pen.fill();
      disc(pen, x + w / 2, edge + side * cap * 1.42, cap * 0.2, steel);
    }
  }

  /** Pointing right, about 200 long, the blade at 0, 0. */
  function drawClippers(pen: Pen) {
    fill(
      pen,
      "rgba(90,50,0,.25)",
      "M-176-26C-150-40-60-44-22-36L4-30V48L-22 52C-60 58-150 52-176 40C-196 30-196-16-176-26Z",
    );
    fill(pen, "#23262b", "M-176-40C-150-54-60-56-22-46L-10-42V40L-22 44C-60 54-150 48-176 34C-196 22-196-28-176-40Z");
    fill(pen, "#3b4047", "M-170-30C-140-40-70-42-34-36V-18C-80-24-140-22-176-12C-180-20-178-26-170-30Z");
    fill(pen, "#d8262e", "M-120-6H-84A8 8 0 01-84 12H-120A8 8 0 01-120-6Z");
    fill(pen, "#c9ced4", "M-14-52H6V50H-14Z");
    fill(pen, "#eef1f4", "M4-52L22-48V46L4 50Z");
    pen.strokeStyle = "#8a9097";
    pen.lineWidth = 3;
    pen.beginPath();
    for (let y = -44; y < 46; y += 9) {
      pen.moveTo(8, y);
      pen.lineTo(24, y);
    }
    pen.stroke();
  }
};

export default barber;
