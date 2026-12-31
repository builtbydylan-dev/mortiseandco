import { clamp } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  ink,
  letters as apart,
  lerp,
  put,
  set,
  sheet,
  Spring,
  TAU,
  write,
  MIDDLE,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A stage. The curtain opens on a name in lights, and the hand has the spotlight. */

const [RED, DARK, BRIGHT] = ["#b80d24", "#6d0315", "#e8263f"];
const FOLDS = 11;

type Bulb = { x: number; y: number; at: number };
type Paper = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; color: string; age: number };

const events: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let sign: HTMLCanvasElement;
  let lit: HTMLCanvasElement;
  let bulbs: Bulb[] = [];
  let r = 4;
  let stage = 0;
  let clock = 0;
  /** 0 is closed, 1 is open. */
  const curtain = new Spring(0, 15, 6.6);
  let closed = 0.45;
  let beam = { x: 0, y: 0 };
  let paper: Paper[] = [];
  let burst = false;

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words, scale } = room;
      stage = words.y - h * 0.04;
      const [canvas, pen] = sheet(w, h, scale);
      const inset = w * (narrow ? 0.03 : 0.07);
      const box = {
        x: free.x + inset,
        y: free.y + free.h * 0.1,
        w: free.w - inset * 2,
        h: stage - free.y - free.h * 0.24,
      };
      letters = set(pen, name, { font, box, lines: narrow ? 5 : 3, leading: 1.02, largest: h * 0.36 });
      const { size } = letters;
      sign = canvas;
      // Letters like boxes: sides, a face, and a rim
      pen.lineJoin = "round";
      const deep = Math.max(3, size * 0.06);
      pen.fillStyle = pen.strokeStyle = "#7d4a00";
      pen.lineWidth = size * 0.045;
      for (let i = Math.ceil(deep); i >= 0; i -= 1.4) {
        write(pen, letters, "fill", i * 0.5, i);
        write(pen, letters, "stroke", i * 0.5, i);
      }
      pen.strokeStyle = "#ffd35c";
      write(pen, letters, "stroke");
      pen.fillStyle = "#c4142c";
      write(pen, letters);

      const [bright, on] = sheet(w, h, scale);
      lit = bright;
      on.fillStyle = "#ff3b4a";
      write(on, letters);

      // Bulbs down the middle of every stroke: where the letter is thickest
      r = Math.max(1.9, size * 0.021);
      const step = r * 1.15;
      const { has, points } = ink(letters, step);
      const room_ = (x: number, y: number) => {
        let far = 1;
        while (
          far < 14 &&
          [0, 1, 2, 3, 4, 5, 6, 7].every((i) =>
            has(x + Math.cos((i / 8) * TAU) * far * step, y + Math.sin((i / 8) * TAU) * far * step),
          )
        )
          far++;
        return far;
      };
      const all = points()
        .map((point) => ({ ...point, room: room_(point.x, point.y) + roll() * 0.4 }))
        .filter((point) => point.room > 1.9)
        .sort((a, b) => b.room - a.room);
      bulbs = [];
      for (const { x, y } of all) {
        if (bulbs.length > 620) break;
        if (bulbs.every((bulb) => (bulb.x - x) ** 2 + (bulb.y - y) ** 2 > (r * 3.7) ** 2)) bulbs.push({ x, y, at: 0 });
      }
      const order = apart(pen, letters);
      for (const bulb of bulbs) {
        const letter = order.find(
          (it) => bulb.x >= it.x && bulb.x <= it.x + it.w && Math.abs(it.y - size * MIDDLE - bulb.y) < size * 0.6,
        );
        bulb.at = (letter?.at ?? 0) + (bulb.y - (letter?.y ?? 0)) / size;
      }
      beam = { x: w / 2, y: free.y + free.h / 2 };
      paper = [];
    },
    step({ now, dt, hand }) {
      clock = now;
      closed -= dt;
      curtain.to = closed > 0 ? 0 : 1;
      curtain.step(dt);
      if (curtain.to && curtain.at > 0.6 && !burst) {
        burst = true;
        for (let i = 0; i < (room.narrow ? 70 : 150); i++) {
          const side = i % 2 ? 1 : -1;
          paper.push({
            x: room.w / 2 + side * room.w * 0.44,
            y: stage,
            vx: -side * roll.between(60, 620) * (room.w / 1100),
            vy: -roll.between(0.7, 1.75) * room.h,
            turn: roll() * TAU,
            spin: roll.between(-9, 9),
            color: roll.one(["#ffd35c", "#ffffff", "#ff5f7a", "#4fd1ff", "#ff9a3c"]),
            age: 0,
          });
        }
      }
      const quick = 1 - Math.exp(-dt * 5);
      beam.x += (hand.x - beam.x) * quick;
      beam.y += (hand.y - beam.y) * quick;
      for (const bit of paper) {
        bit.age += dt;
        bit.vy += room.h * 1.5 * dt;
        bit.vy = Math.min(bit.vy, room.h * 0.24);
        bit.vx *= 1 - dt * 1.1;
        bit.x += (bit.vx + Math.sin(clock * 3 + bit.turn) * 40) * dt;
        bit.y += bit.vy * dt;
        bit.turn += bit.spin * dt;
      }
      paper = paper.filter(({ y }) => y < stage + 6);
    },
    draw(pen) {
      const { w, h } = room;
      const unit = Math.min(w, h);
      // The back of the stage, and its floor
      pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, stage), ["#1b0b3f", "#2c1163", "#4a1a86"]);
      pen.fillRect(0, 0, w, h);
      pen.fillStyle = blend(pen.createLinearGradient(0, stage - unit * 0.1, 0, stage), ["#6b2f12", "#b4602a"]);
      pen.fillRect(0, stage - unit * 0.1, w, unit * 0.1);
      pen.fillStyle = "rgba(40,10,0,.3)";
      for (let i = -8; i < 9; i++) {
        pen.beginPath();
        pen.moveTo(w / 2 + i * w * 0.06, stage - unit * 0.1);
        pen.lineTo(w / 2 + i * w * 0.085, stage);
        pen.lineTo(w / 2 + i * w * 0.085 + 2.4, stage);
        pen.lineTo(w / 2 + i * w * 0.06 + 1.4, stage - unit * 0.1);
        pen.fill();
      }
      // The spotlight
      const wide = unit * 0.25;
      const [fx, fy] = [w * 0.5 + (w * 0.5 - beam.x) * 0.5, -unit * 0.1];
      pen.fillStyle = "rgba(255,244,200,.17)";
      const angle = Math.atan2(beam.y - fy, beam.x - fx) + Math.PI / 2;
      pen.beginPath();
      pen.moveTo(fx - Math.cos(angle) * 10, fy);
      pen.lineTo(beam.x - Math.cos(angle) * wide, beam.y - Math.sin(angle) * wide);
      pen.lineTo(beam.x + Math.cos(angle) * wide, beam.y + Math.sin(angle) * wide);
      pen.lineTo(fx + Math.cos(angle) * 10, fy);
      pen.closePath();
      pen.moveTo(beam.x + wide, beam.y);
      pen.arc(beam.x, beam.y, wide, 0, TAU);
      pen.fill();
      disc(pen, beam.x, beam.y, wide * 0.94, "rgba(255,244,200,.16)");

      pen.drawImage(sign, 0, 0, w, h);
      pen.save();
      disc(pen, beam.x, beam.y, wide);
      pen.clip();
      pen.drawImage(lit, 0, 0, w, h);
      pen.restore();
      // Bulbs: they chase, and near the light they're all on.
      const on = new Path2D();
      const off = new Path2D();
      const halo = new Path2D();
      for (const { x, y, at } of bulbs) {
        const near = (x - beam.x) ** 2 + (y - beam.y) ** 2 < wide * wide;
        const bright = near || Math.sin(at * 2.1 - clock * 4.4) > -0.35;
        const path = bright ? on : off;
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, TAU);
        if (!bright) continue;
        halo.moveTo(x + r * 2.4, y);
        halo.arc(x, y, r * 2.4, 0, TAU);
      }
      pen.fillStyle = "rgba(255,196,80,.3)";
      pen.fill(halo);
      pen.fillStyle = "#8c2a1a";
      pen.fill(off);
      pen.fillStyle = "#fff6cf";
      pen.fill(on);

      for (const { x, y, turn, color, spin } of paper) {
        put(
          pen,
          x,
          y,
          () => {
            pen.fillStyle = color;
            pen.fillRect(-5, -3.4, 10, 6.8);
          },
          { turn, size: unit / 800, wide: (unit / 800) * Math.cos(clock * spin) },
        );
      }
      drapes(pen);
      pen.fillStyle = "#17072e";
      pen.fillRect(0, stage, w, h);
      pen.fillStyle = "#ffd35c";
      pen.fillRect(0, stage, w, Math.max(4, h * 0.007));
    },
    tap(x, y) {
      for (let i = 0; i < 26; i++) {
        const angle = roll() * TAU;
        const speed = roll.between(80, 460);
        paper.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 160,
          turn: roll() * TAU,
          spin: roll.between(-9, 9),
          color: roll.one(["#ffd35c", "#ffffff", "#ff5f7a", "#4fd1ff"]),
          age: 0,
        });
      }
    },
    play() {
      closed = 1.15;
      burst = false;
    },
  };

  /** Two halves that are drawn aside, and a valance over them. */
  function drapes(pen: Pen) {
    const { w, h, narrow } = room;
    const share = clamp(curtain.at, 0, 1.15);
    const left = w * (narrow ? 0.055 : 0.085);
    for (const side of [-1, 1]) {
      const reach = lerp(w * 0.51, left, share);
      const fold = reach / FOLDS;
      pen.save();
      if (side > 0) {
        pen.translate(w, 0);
        pen.scale(-1, 1);
      }
      for (let i = 0; i < FOLDS; i++) {
        const x = i * fold;
        // Its lower hem swings while it moves.
        const swing = curtain.speed * 26 * (1 - i / FOLDS) + Math.sin(clock * 1.1 + i * 0.8 + side) * 2.4;
        const flare = share * (i + 1) * w * 0.0016;
        pen.fillStyle = blend(pen.createLinearGradient(x, 0, x + fold, 0), [DARK, RED, BRIGHT, RED, DARK]);
        pen.beginPath();
        pen.moveTo(x, 0);
        pen.lineTo(x + fold + 1, 0);
        pen.quadraticCurveTo(x + fold + 1, stage * 0.5, x + fold + 1 + swing + flare, stage);
        pen.lineTo(x + swing + flare * (i / (i + 1)), stage);
        pen.quadraticCurveTo(x, stage * 0.5, x, 0);
        pen.fill();
      }
      pen.restore();
    }
    // The valance
    const count = narrow ? 5 : 9;
    const each = w / count;
    // Low enough that the menu is on it
    const high = narrow ? 92 : room.free.y * 1.28;
    for (let i = 0; i < count; i++) {
      const x = i * each;
      pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, high), [DARK, RED, BRIGHT]);
      pen.beginPath();
      pen.moveTo(x - 2, 0);
      pen.lineTo(x + each + 2, 0);
      pen.lineTo(x + each + 2, high * 0.62);
      pen.quadraticCurveTo(x + each / 2, high * 1.34, x - 2, high * 0.62);
      pen.fill();
      pen.strokeStyle = "#ffd35c";
      pen.lineWidth = Math.max(3, h * 0.006);
      pen.beginPath();
      pen.moveTo(x, high * 0.62);
      pen.quadraticCurveTo(x + each / 2, high * 1.34, x + each, high * 0.62);
      pen.stroke();
    }
  }
};

export default events;
