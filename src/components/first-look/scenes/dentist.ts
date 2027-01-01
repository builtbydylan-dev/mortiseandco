import { clamp } from "@/lib/ease";
import {
  aside,
  dice,
  disc,
  letters as apart,
  MIDDLE,
  natural,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  stamp,
  TAU,
  type Letter,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A big smile, and the name is its teeth. The hand has the toothbrush. */

type Tooth = Letter & { put: (pen: Pen) => void; jiggle: Spring };
type Foam = { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number };

const dentist: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let teeth: Tooth[] = [];
  let mouth = { x: 0, y: 0, a: 400, b: 200, lip: 40 };
  let foam: Foam[] = [];
  let clock = 0;
  /** How far it's open: 0 is shut, 1 is a smile. */
  const open = new Spring(0.05, 90, 9);
  let shut = 0;
  const brush = { x: 0, y: 0, rub: 0 };

  /** The edge of a mouth `a` wide and `b` high from its middle, with a dip at the top. */
  function edge(pen: Pen, a: number, b: number, dip: number) {
    const { x, y } = mouth;
    pen.beginPath();
    pen.moveTo(x - a, y - b * 0.08);
    pen.bezierCurveTo(x - a * 0.97, y - b * 0.86, x - a * 0.72, y - b * 1.02, x - a * 0.26, y - b);
    pen.quadraticCurveTo(x - a * 0.1, y - b, x, y - b + dip);
    pen.quadraticCurveTo(x + a * 0.1, y - b, x + a * 0.26, y - b);
    pen.bezierCurveTo(x + a * 0.72, y - b * 1.02, x + a * 0.97, y - b * 0.86, x + a, y - b * 0.08);
    pen.bezierCurveTo(x + a * 0.96, y + b * 0.9, x + a * 0.62, y + b, x, y + b);
    pen.bezierCurveTo(x - a * 0.62, y + b, x - a * 0.96, y + b * 0.9, x - a, y - b * 0.08);
    pen.closePath();
  }

  return {
    rest: () => (room.narrow ? { x: mouth.x + mouth.a * 0.8, y: mouth.y + mouth.b * 0.95 } : aside(room)),
    fit(next) {
      room = next;
      const { free, narrow, w, h, scale } = room;
      const lip = Math.min(w, h) * (narrow ? 0.05 : 0.06);
      const [, pen] = sheet(1, 1);
      const inside = { w: w - lip * (narrow ? 2.6 : 5), h: free.h - lip * 2.3 };
      // As high as the name needs it, and not much more
      const box = { x: w / 2 - inside.w * 0.42, y: 0, w: inside.w * 0.84, h: inside.h * 0.72 };
      const text = name.toUpperCase();
      letters = set(pen, text, { font, box, lines: narrow ? 5 : 3, leading: 0.94, largest: h * 0.34 });
      const b = Math.min(inside.h / 2, (letters.box.h / 0.72) * 0.5 + (narrow ? lip : 0));
      mouth = { x: w / 2, y: free.y + free.h / 2, a: inside.w / 2, b, lip };
      letters = set(pen, text, {
        font,
        box: { ...box, y: mouth.y - box.h / 2 - b * 0.02 },
        lines: narrow ? 5 : 3,
        leading: 0.94,
        largest: letters.size,
      });
      const { size } = letters;
      const tooth = (letter: Letter) =>
        stamp(letter, letters, scale, ({ pen: on, write, layer, lay }) => {
          on.fillStyle = "rgba(48,0,14,.5)";
          write("fill", size * 0.018, size * 0.034);
          on.fillStyle = "#fffefb";
          write();
          lay(
            layer((press) => {
              press.pen.fillStyle = "#cfe3ea";
              press.write();
              press.pen.globalCompositeOperation = "destination-out";
              press.write("fill", -size * 0.026, -size * 0.034);
            }),
          );
        });
      teeth = apart(pen, letters).map((letter) => ({
        ...letter,
        jiggle: new Spring(0, 420, 13),
        put: natural(() => tooth(letter)),
      }));
      open.at = 0.04;
      open.to = 1;
    },
    step({ now, dt, hand }) {
      clock = now;
      shut -= dt;
      open.to = shut > 0 ? 0.03 : 1;
      open.step(dt);
      open.at = Math.max(0.02, open.at);
      const quick = 1 - Math.exp(-dt * 16);
      const speed = Math.hypot(hand.vx, hand.vy);
      brush.x += (hand.x - brush.x) * quick;
      brush.y += (hand.y - brush.y) * quick;
      const { x, y, a, b } = mouth;
      const inside = ((brush.x - x) / a) ** 2 + ((brush.y - y) / b) ** 2 < 0.92 && open.at > 0.6;
      // It scrubs, even when it's hardly moving.
      brush.rub = inside ? Math.sin(clock * 34) * 7 : brush.rub * (1 - Math.min(1, dt * 8));
      if (inside && foam.length < 150 && roll() < 0.35 + clamp(speed / 900) * 0.6) {
        for (let i = 0; i < 2; i++) {
          const angle = roll() * TAU;
          const far = roll() * letters.size * 0.26;
          foam.push({
            x: brush.x + Math.cos(angle) * far,
            y: brush.y + Math.sin(angle) * far * 0.7,
            vx: Math.cos(angle) * 26 + hand.vx * 0.04,
            vy: Math.sin(angle) * 20 + 10,
            r: letters.size * roll.between(0.025, 0.085),
            age: 0,
            life: roll.between(0.7, 1.9),
          });
        }
      }
      for (const bit of foam) {
        bit.age += dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
      }
      foam = foam.filter(({ age, life }) => age < life);
      for (const tooth of teeth) {
        const near = Math.exp(
          -(((tooth.x + tooth.w / 2 - brush.x) / (letters.size * 0.5)) ** 2) -
            ((tooth.y - letters.size * MIDDLE - brush.y) / (letters.size * 0.6)) ** 2,
        );
        if (inside) tooth.jiggle.speed += near * roll.between(-1, 1) * dt * 90;
        tooth.jiggle.step(dt);
      }
    },
    draw(pen) {
      const { w, h, narrow } = room;
      const { x, y, a, b, lip } = mouth;
      const high = b * open.at;
      pen.fillStyle = "#8fe8cf";
      pen.fillRect(0, 0, w, h);
      // Cheeks
      if (!narrow)
        for (const side of [-1, 1]) disc(pen, x + side * (a + lip * 1.2), y + b * 0.62, lip * 1.15, "#7cdcc0");

      pen.fillStyle = "rgba(0,86,72,.22)";
      edge(pen, a + lip * 1.05, high + lip * 1.2, lip * 0.75);
      pen.save();
      pen.translate(0, lip * 0.34);
      pen.fill();
      pen.restore();
      natural(() => smile(pen, high));
      put(pen, brush.x, brush.y + brush.rub, () => drawBrush(pen), { turn: 0.5, size: Math.min(w, h) / 700 });
    },
    tap() {
      shut = 0.16;
      for (const tooth of teeth) tooth.jiggle.speed += roll.between(-3, 3);
    },
    play() {
      shut = 0.5;
      foam = [];
    },
  };

  /** The lips, and everything between them. */
  function smile(pen: Pen, high: number) {
    const { x, y, a, b, lip } = mouth;
    const { size, lines } = letters;
    pen.fillStyle = "#e11d36";
    edge(pen, a + lip * 1.05, high + lip * 1.2, lip * 0.75);
    pen.fill();
    // Shine on the lower lip, a crease on the upper one
    pen.lineCap = "round";
    pen.strokeStyle = "#ff7280";
    pen.lineWidth = lip * 0.2;
    pen.beginPath();
    pen.moveTo(x - a * 0.4, y + high + lip * 0.5);
    pen.quadraticCurveTo(x - a * 0.14, y + high + lip * 0.68, x + a * 0.06, y + high + lip * 0.68);
    pen.moveTo(x + a * 0.14, y + high + lip * 0.67);
    pen.lineTo(x + a * 0.18, y + high + lip * 0.66);
    pen.moveTo(x - a * 0.52, y - high - lip * 0.56);
    pen.quadraticCurveTo(x - a * 0.36, y - high - lip * 0.72, x - a * 0.2, y - high - lip * 0.68);
    pen.stroke();

    pen.save();
    edge(pen, a, high, lip * 0.28);
    pen.clip();
    pen.fillStyle = "#6a0a20";
    pen.fillRect(x - a, y - b, a * 2, b * 2);
    // The tongue
    pen.fillStyle = "#c62a47";
    pen.beginPath();
    pen.ellipse(x, y + b * 1.02, a * 0.56, b * 0.62, 0, 0, TAU);
    pen.fill();
    pen.fillStyle = "#d63d59";
    pen.beginPath();
    pen.ellipse(x - a * 0.02, y + b * 1.1, a * 0.48, b * 0.6, 0, 0, TAU);
    pen.fill();
    for (const tooth of teeth) {
      put(pen, tooth.x + tooth.w / 2, tooth.y - size * MIDDLE, () => tooth.put(pen), {
        turn: tooth.jiggle.at * 0.12,
      });
    }
    gum(pen, lines[0], -1);
    if (lines.length > 1) gum(pen, lines[lines.length - 1], 1);
    for (const { x: fx, y: fy, r, age, life } of foam) {
      const grown = Math.min(1, age * 7) * Math.min(1, (life - age) * 5);
      disc(pen, fx, fy, r * grown, "#ffffff");
      pen.strokeStyle = "#bfe9f2";
      pen.lineWidth = 1.6;
      pen.stroke();
    }
    pen.restore();
  }

  /** Holds a row of teeth: from above (-1) or from below (1). */
  function gum(pen: Pen, line: { y: number }, side: number) {
    const { size } = letters;
    const row = teeth.filter((tooth) => tooth.y === line.y);
    const at = side < 0 ? line.y - size * 0.715 : line.y;
    const far = mouth.y + side * mouth.b * 1.2;
    const curve = (dy: number) => {
      pen.beginPath();
      pen.moveTo(mouth.x - mouth.a * 1.1, far);
      pen.lineTo(mouth.x - mouth.a * 1.1, at - side * size * 0.06 + dy);
      for (const { x, w } of row) {
        pen.lineTo(x + w * 0.02, at - side * size * 0.075 + dy);
        pen.quadraticCurveTo(x + w / 2, at + side * size * 0.11 + dy, x + w * 0.98, at - side * size * 0.075 + dy);
      }
      pen.lineTo(mouth.x + mouth.a * 1.1, at - side * size * 0.06 + dy);
      pen.lineTo(mouth.x + mouth.a * 1.1, far);
      pen.fill();
    };
    pen.fillStyle = "#c4425f";
    curve(0);
    pen.fillStyle = "#f07f96";
    curve(side * size * 0.03);
  }

  /** Its bristles are at 0, 0 and point up, and the handle goes off to the right. */
  function drawBrush(pen: Pen) {
    const block = (color: string, x: number, y: number, w: number, h: number, r: number) => {
      pen.fillStyle = color;
      roundRect(pen, x, y, w, h, r);
      pen.fill();
    };
    block("rgba(40,0,20,.2)", -44, 22, 420, 26, 13);
    for (let i = 0; i < 9; i++)
      block(i % 3 === 1 ? "#2b5cf0" : i % 2 ? "#ffffff" : "#e3f0f6", -46 + i * 10.4, -16, 9.6, 32, 3);
    block("#1f43c9", -52, 12, 118, 22, 11);
    block("#2b5cf0", -52, 10, 118, 18, 9);
    block("#1f43c9", 50, 15, 76, 13, 6);
    block("#1f43c9", 108, 10, 260, 28, 14);
    block("#2b5cf0", 108, 8, 260, 24, 12);
    block("#ffffff", 150, 14, 150, 8, 4);
  }
};

export default dentist;
