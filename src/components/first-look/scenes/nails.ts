import { clamp, smooth } from "@/lib/ease";
import {
  around,
  blend,
  dice,
  disc,
  filled,
  gloss,
  ink,
  letters as apart,
  patch,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  stamp,
  sweep,
  TAU,
  write,
  MIDDLE,
  type Filled,
  type Lettering,
  type MakeScene,
  type Patch,
  type Pen,
  type Room,
} from "./kit";

/* Letters that are polished like nails. The hand has the brush, and the bottles are there to pick from. */

const COLORS = ["#e3062e", "#ff5fa8", "#ff7a1a", "#5b2ad0", "#00a7a0", "#1b2dd6", "#1c1118"];
const PASS = 0.85;

type Drip = { x: number; y: number; wide: number; long: number; grown: number; color: string };
type Bottle = { x: number; hop: Spring; color: string };

const nails: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  /** All the polish so far, and the letters that show it */
  let coat: Patch;
  let onLetters: Filled;
  let shine: Patch;
  let drips: Drip[] = [];
  let bottles: Bottle[] = [];
  let shelf = 0;
  /** How large a bottle is: 100 of its own units are this many pixels. */
  let u = 1;
  let picked = 0;
  let clock = 0;
  let start = 0.25;
  let route: ReturnType<typeof sweep>;
  let wide = 60;
  let resting = 0;
  const brush = { x: -200, y: 0, lean: 0 };

  const dip = (which: number) => {
    picked = which;
    bottles[which].hop.speed = -420;
    resting = 0;
  };

  function paint(from: { x: number; y: number }) {
    const { pen } = coat;
    pen.strokeStyle = bottles[picked].color;
    pen.lineCap = "round";
    pen.lineWidth = wide;
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    pen.lineTo(brush.x, brush.y);
    pen.stroke();
    for (const drip of drips) {
      if (Math.hypot(drip.x - brush.x, drip.y - brush.y) > wide * 0.62 || drip.color === bottles[picked].color)
        continue;
      drip.color = bottles[picked].color;
      drip.grown = 0;
    }
  }

  /** Where the brush is when it's back in its bottle. */
  const inBottle = () => ({ x: bottles[picked].x, y: shelf - 14 * u });

  return {
    busy: () => clock < start || !!route(clock - start),
    rest: inBottle,
    fit(next) {
      room = next;
      const { free, narrow, w, h, words, scale } = room;
      const high = Math.min(free.h * 0.36, w * (narrow ? 0.36 : 0.2));
      u = high / 200;
      shelf = words.y - h * 0.045;
      const [, pen] = sheet(1, 1);
      const box = { x: free.x, y: free.y, w: free.w, h: shelf - high * 1.16 - free.y };
      letters = set(pen, name, { font, box, lines: narrow ? 4 : 2, leading: 0.86, largest: h * 0.5 });
      const { size } = letters;
      onLetters = filled(letters, scale, "#fff0f6");
      coat = patch(around(letters, 0.08), scale * 0.75);
      shine = patch(around(letters, 0.08), scale);
      const on = shine.pen;
      for (const letter of apart(pen, letters)) {
        const lit = stamp(letter, letters, scale, (press) => {
          // Darker along the lower right edge, and light along the upper left
          const edge = press.layer(({ pen: p, write: w_ }) => {
            p.fillStyle = "rgba(60,0,40,.34)";
            w_();
            p.globalCompositeOperation = "destination-out";
            p.fillStyle = "#000";
            w_("fill", -size * 0.022, -size * 0.03);
          });
          press.lay(edge);
          gloss(press, size * 0.055, size * 0.035, "rgba(255,255,255,.92)");
        });
        put(on, letter.x + letter.w / 2, letter.y - size * MIDDLE, () => lit(on));
      }

      // Where a letter's lowest edges are, there's some that runs down.
      const step = Math.max(2, size * 0.02);
      const { has, points } = ink(letters, step);
      const low = points().filter(({ x, y }) => !has(x, y + step));
      drips = [];
      for (const letter of apart(pen, letters)) {
        const under = low.filter(
          ({ x, y }) =>
            x > letter.x + letter.w * 0.12 &&
            x < letter.x + letter.w * 0.88 &&
            y <= letter.y + size * 0.26 &&
            y > letter.y - size * 0.04,
        );
        if (!under.length) continue;
        for (let i = 0; i < (letter.w > size * 0.42 ? 2 : 1); i++) {
          const { x, y } = roll.one(under);
          if (drips.some((drip) => Math.abs(drip.x - x) < size * 0.1)) continue;
          drips.push({
            x,
            y: y - size * 0.02,
            wide: size * roll.between(0.045, 0.075),
            long: size * roll.between(0.06, letter.line ? 0.26 : 0.17),
            grown: 0,
            color: "",
          });
        }
      }

      const count = narrow ? 5 : COLORS.length;
      const gap = Math.min(free.w / count, 150 * u);
      bottles = Array.from({ length: count }, (_, i) => ({
        x: w / 2 + (i - (count - 1) / 2) * gap,
        hop: new Spring(0, 260, 14),
        color: COLORS[i],
      }));
      picked = 0;
      wide = Math.max(30, size * 0.42);
      route = sweep(letters.box, wide * 1.5, PASS);
      start = clock + 0.25;
    },
    step({ now, dt, hand }) {
      clock = now;
      const from = { x: brush.x, y: brush.y };
      const pass = route(clock - start);
      if (pass) {
        Object.assign(brush, { x: pass.x, y: pass.y + Math.sin(clock * 16) * wide * 0.2 });
        if (Math.abs(brush.x - from.x) < room.w * 0.5) {
          const keep = wide;
          wide = keep * 1.6;
          paint(from);
          wide = keep;
        }
      } else if (clock > start) {
        const quick = 1 - Math.exp(-dt * 15);
        brush.x += (hand.x - brush.x) * quick;
        brush.y += (hand.y - brush.y) * quick;
        paint(from);
        // While nobody's there, it dips into the next one now and then.
        resting = hand.here ? 0 : resting + dt;
        if (resting > 4.5) dip((picked + 1) % bottles.length);
      }
      brush.lean += (clamp((brush.x - from.x) / dt / 1600, -0.6, 0.6) - brush.lean) * Math.min(1, dt * 8);
      for (const drip of drips) if (drip.color) drip.grown = Math.min(1, drip.grown + dt / 2.6);
      for (const { hop } of bottles) hop.step(dt);
    },
    draw(pen) {
      const { w, h } = room;
      const { size } = letters;
      pen.fillStyle = "#ffc3dc";
      pen.fillRect(0, 0, w, h);
      pen.fillStyle = "#ffafd0";
      pen.fillRect(0, shelf, w, h - shelf);
      pen.fillStyle = "#ffffff";
      pen.fillRect(0, shelf, w, Math.max(4, h * 0.007));

      pen.fillStyle = "rgba(196,40,110,.26)";
      write(pen, letters, "fill", size * 0.02, size * 0.035);
      for (const { x, y, wide: across, long, grown, color } of drips) {
        if (!color) continue;
        const down = y + long * smooth(grown);
        pen.fillStyle = "rgba(196,40,110,.2)";
        roundRect(pen, x - across / 2 + size * 0.018, y, across, down - y + across * 0.7 + size * 0.02, across / 2);
        pen.fill();
        pen.fillStyle = color;
        roundRect(pen, x - across / 2, y - across, across, down - y + across, across / 2);
        pen.fill();
        disc(pen, x, down, across * 0.66, color);
        pen.fillStyle = "rgba(255,255,255,.75)";
        roundRect(
          pen,
          x - across * 0.26,
          y + across * 0.3,
          across * 0.17,
          Math.max(across * 0.2, down - y - across * 0.4),
          across * 0.08,
        );
        pen.fill();
      }
      onLetters(pen, coat.lay);
      shine.lay(pen);

      bottles.forEach(({ x, hop, color }, i) =>
        put(pen, x, shelf + hop.at * 0.1, () => drawBottle(pen, color, i !== picked), { size: u }),
      );
      const home = inBottle();
      const out = smooth(Math.hypot(brush.x - home.x, brush.y - home.y) / (70 * u));
      put(pen, brush.x, brush.y, () => drawBrush(pen, bottles[picked].color), {
        turn: (0.62 + brush.lean) * out,
        size: Math.max(0.55, u * 0.95),
      });
    },
    tap(x, y) {
      const which = bottles.findIndex(
        (bottle) => Math.abs(bottle.x - x) < 56 * u && y > shelf - 215 * u && y < shelf + 10,
      );
      if (which >= 0) dip(which);
    },
    play() {
      dip((picked + 1) % bottles.length);
      start = clock + 0.2;
    },
  };

  /** Stands on 0, 0, and is 100 wide and 200 high with its cap on. */
  function drawBottle(pen: Pen, color: string, capped: boolean) {
    pen.fillStyle = "rgba(160,20,80,.22)";
    pen.beginPath();
    pen.ellipse(6, 1, 54, 8, 0, 0, TAU);
    pen.fill();
    pen.fillStyle = "#ffffff";
    roundRect(pen, -15, -112, 30, 24, 4);
    pen.fill();
    pen.fillStyle = color;
    roundRect(pen, -12, -106, 24, 20, 3);
    pen.fill();
    pen.fillStyle = "#ffffff";
    roundRect(pen, -46, -96, 92, 96, 20);
    pen.fill();
    pen.fillStyle = color;
    roundRect(pen, -40, -90, 80, 83, 15);
    pen.fill();
    pen.fillStyle = "rgba(255,255,255,.5)";
    roundRect(pen, -32, -80, 11, 56, 5.5);
    pen.fill();
    pen.fillStyle = "rgba(0,0,0,.14)";
    roundRect(pen, 24, -84, 10, 70, 5);
    pen.fill();
    if (!capped) return;
    cap(pen, -198);
  }

  function cap(pen: Pen, y: number) {
    pen.fillStyle = blend(pen.createLinearGradient(-20, 0, 20, 0), ["#1a0d15", "#4b3543", "#1a0d15", "#0c0509"]);
    roundRect(pen, -20, y, 40, 94, 9);
    pen.fill();
  }

  /** The tip of its hair is at 0, 0, and the rest points up. */
  function drawBrush(pen: Pen, color: string) {
    pen.fillStyle = "#e9dfe5";
    roundRect(pen, -3.5, -92, 7, 60, 3);
    pen.fill();
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(-7, -42);
    pen.quadraticCurveTo(-15, -12, 0, 6);
    pen.quadraticCurveTo(15, -12, 7, -42);
    pen.fill();
    pen.fillStyle = "rgba(255,255,255,.55)";
    pen.beginPath();
    pen.ellipse(-3.4, -20, 2, 10, 0.1, 0, TAU);
    pen.fill();
    cap(pen, -184);
  }
};

export default nails;
