import { clamp, smooth } from "@/lib/ease";
import {
  dice,
  disc,
  fill,
  letters as apart,
  MIDDLE,
  natural,
  put,
  set,
  sheet,
  Spring,
  stamp,
  TAU,
  type Letter,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A dog with his paws on the counter, who watches the hand and would like it to throw the ball. A cat, too. */

const [TAN, BROWN, CREAM, DARK, RED] = ["#e8a154", "#7a4323", "#fff4e0", "#2b1914", "#e5383b"];
const HEAD =
  "M-132-28C-132-122-74-160 0-160S132-122 132-28C132 22 124 62 101 97C78 132 41 150 0 150S-78 132-101 97C-124 62-132 22-132-28Z";
const EAR = "M8-30C-34-46-84-12-98 52C-108 100-96 152-66 158C-34 164-14 112 10 66C28 32 36-18 8-30Z";
const NOSE = "M-34-14C-34-27-18-30 0-30S34-27 34-14C34 4 14 22 0 22S-34 4-34-14Z";
const PAW = "M-50 34V0C-50-26-28-40 0-40S50-26 50 0V34Z";

type Hop = Letter & { draw: (pen: Pen) => void; cx: number; cy: number; up: Spring; turn: Spring };

const pets: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let size = 100;
  let hops: Hop[] = [];
  let counter = 0;
  /** Where the dog's head is when he's sitting still, and how big he is. */
  let dog = { x: 0, y: 0, size: 1 };
  let cat = { x: 0, y: 0, size: 1 };
  let clock = 0;
  let blink = 2;
  let petted = 0;
  /** Seconds since the ball was thrown. After GOT he has it. */
  let ball: number | undefined;
  const GOT = 1.75;
  const look = { x: 0, y: 0 };
  const ears = [new Spring(0, 70, 5), new Spring(0, 70, 5)];
  const bounce = new Spring(0, 130, 9);
  let hand = { x: 0, y: 0 };

  function ballAt(t: number) {
    // Two bounces on the counter, then up into his mouth
    const from = { x: -room.w * 0.06, y: room.free.y };
    const to = { x: dog.x, y: dog.y + 84 * dog.size };
    const share = clamp(t / GOT);
    const x = from.x + (to.x - from.x) * share;
    const floor = counter - 24 * dog.size;
    const arc = (a: number, b: number, up: number, y0: number, y1: number) => {
      const s = (share - a) / (b - a);
      return y0 + (y1 - y0) * s - 4 * up * s * (1 - s);
    };
    const high = room.free.h;
    const y =
      share < 0.34
        ? arc(0, 0.34, high * 0.02, from.y, floor)
        : share < 0.68
          ? arc(0.34, 0.68, high * 0.42, floor, floor)
          : arc(0.68, 1, high * 0.4, floor, to.y);
    return { x, y };
  }

  return {
    fit(next) {
      room = next;
      const { free, words, narrow, h, w, scale } = room;
      const [, pen] = sheet(1, 1);
      // His paws hang down over the edge, above the words.
      counter = words.y - (narrow ? 46 : 58);
      const high = counter - free.y;
      if (narrow) {
        const s = Math.min((w * 0.9) / 400, (high * 0.6) / 400);
        dog = { x: w * 0.52, y: counter - 212 * s, size: s };
      } else {
        const s = Math.min((high * 0.97) / 400, (w * 0.42) / 400);
        dog = { x: free.x + free.w - 205 * s, y: counter - 212 * s, size: s };
      }
      const s = dog.size;
      const box = narrow
        ? { ...free, y: free.y + 26, h: dog.y - 190 * s - free.y - 26 }
        : { x: free.x, y: free.y + high * 0.1, w: dog.x - 215 * s - free.x, h: high * 0.8 };
      const lettering = set(pen, name, {
        font,
        box,
        lines: narrow ? 3 : 4,
        leading: 0.92,
        largest: h * 0.34,
        align: narrow ? "center" : "left",
      });
      size = lettering.size;
      hops = apart(pen, lettering).map((letter) => ({
        ...letter,
        draw: stamp(letter, lettering, scale, ({ pen: to, write }) => {
          to.fillStyle = "#0b5f5b";
          write("fill", size * 0.035, size * 0.045);
          to.fillStyle = CREAM;
          write();
        }),
        cx: letter.x + letter.w / 2,
        cy: letter.y - size * MIDDLE,
        up: new Spring(0, 190, 10),
        turn: new Spring(0, 150, 8),
      }));
      const { x, y, w: wide } = lettering.lines[0];
      cat = { x: x + wide * 0.8, y: y - size * 0.7, size: Math.min(1.1, Math.max(0.42, size / 170)) };
    },
    step({ now, dt, hand: at }) {
      clock = now;
      hand = at;
      if (ball !== undefined) {
        const before = ball;
        ball += dt;
        for (const beat of [0.34, 0.68]) {
          if (before / GOT < beat && ball / GOT >= beat) {
            const { x } = ballAt(ball);
            for (const hop of hops) {
              const near = 1 - Math.abs(hop.cx - x) / (size * 2.4);
              if (near > 0) hop.up.speed -= size * 3.2 * near;
            }
          }
        }
        if (before < GOT && ball >= GOT) {
          bounce.speed += 190;
          for (const ear of ears) ear.speed += 7;
        }
        if (ball > GOT + 3.4) ball = undefined;
      }
      const target = ball !== undefined && ball < GOT ? ballAt(ball) : hand;
      const [dx, dy] = [target.x - dog.x, target.y - dog.y];
      const far = Math.hypot(dx, dy) || 1;
      const reach = clamp(far / (260 * dog.size));
      const quick = Math.min(1, dt * 7);
      const before = look.x;
      look.x += ((dx / far) * reach - look.x) * quick;
      look.y += ((dy / far) * reach - look.y) * quick;
      const petting = at.here && far < 165 * dog.size && Math.hypot(at.vx, at.vy) > 60;
      petted = clamp(petted + (petting ? dt * 3 : -dt * 0.7), 0, 1.4);
      ears.forEach((ear, i) => {
        ear.speed += ((look.x - before) / dt) * dt * 9;
        ear.to = (i ? -1 : 1) * look.y * 0.12 + look.x * 0.1;
        ear.step(dt);
      });
      bounce.step(dt);
      blink -= dt;
      if (blink < -0.16) blink = roll.between(1.6, 4.4);
      for (const { up, turn } of hops) {
        up.step(dt);
        turn.step(dt);
      }
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#1fb3a8";
      pen.fillRect(0, 0, w, h);
      // A big paler round behind him
      disc(pen, dog.x, dog.y + 20 * dog.size, 262 * dog.size, "#45c9bd");

      for (const { cx, cy, up, turn, draw } of hops) put(pen, cx, cy + up.at, () => draw(pen), { turn: turn.at });
      natural(() => {
        put(pen, cat.x, cat.y, () => drawCat(pen), { size: cat.size });
        put(pen, dog.x, dog.y - bounce.at * 0.12 * dog.size, () => drawDog(pen), { size: dog.size });
      });

      pen.fillStyle = "#0b5f5b";
      pen.fillRect(0, counter, w, h - counter);
      pen.fillStyle = "#137d77";
      pen.fillRect(0, counter, w, Math.max(6, 13 * dog.size));
      natural(() => put(pen, dog.x, counter, () => drawPaws(pen), { size: dog.size }));
      if (ball !== undefined && ball < GOT) {
        const { x, y } = ballAt(ball);
        const near = clamp(1 - (counter - y) / (room.free.h * 0.7));
        pen.fillStyle = `rgba(4,48,46,${0.35 * near})`;
        pen.beginPath();
        pen.ellipse(x, counter + 5, 30 * dog.size * (0.6 + 0.4 * near), 6 * dog.size, 0, 0, TAU);
        pen.fill();
        put(pen, x, y, () => natural(() => drawBall(pen)), { size: dog.size, turn: ball * 9 });
      }
    },
    tap(x, y) {
      if (Math.hypot(x - dog.x, y - dog.y) < 170 * dog.size) {
        // A boop on the nose
        bounce.speed -= 240;
        petted = 1.4;
        for (const ear of ears) ear.speed += 9;
        return;
      }
      for (const hop of hops) {
        const near = 1 - Math.hypot(hop.cx - x, hop.cy - y) / (size * 1.2);
        if (near <= 0) continue;
        hop.up.speed -= size * 5 * near;
        hop.turn.speed += (hop.cx > x ? 5 : -5) * near;
      }
    },
    play: () => void (ball = 0),
  };

  function drawDog(pen: Pen) {
    const has = ball !== undefined && ball >= GOT;
    const happy = has || petted > 0.25;
    const wag = Math.sin(clock * (happy ? 19 : 8)) * (happy ? 0.4 : 0.22);
    const tilt = look.x * 0.07 + (happy ? Math.sin(clock * 5) * 0.03 : 0);
    const breath = Math.sin(clock * 7.5);

    // Tail
    pen.lineCap = "round";
    put(
      pen,
      128,
      210,
      () => {
        pen.strokeStyle = TAN;
        pen.lineWidth = 40;
        pen.beginPath();
        pen.moveTo(0, 0);
        pen.quadraticCurveTo(66, -66, 58, -150);
        pen.stroke();
        pen.strokeStyle = CREAM;
        pen.lineWidth = 30;
        pen.beginPath();
        pen.moveTo(60, -118);
        pen.lineTo(58, -154);
        pen.stroke();
      },
      { turn: 0.24 + wag },
    );
    // Chest and collar
    fill(pen, TAN, "M-150 320C-168 200-120 96 0 96S168 200 150 320Z");
    fill(pen, CREAM, "M-66 320C-78 226-46 150 0 150S78 226 66 320Z");
    pen.strokeStyle = RED;
    pen.lineWidth = 27;
    pen.beginPath();
    pen.moveTo(-104, 138);
    pen.quadraticCurveTo(0, 214, 104, 138);
    pen.stroke();
    put(pen, 0, 190, () => {
      disc(pen, 0, 14, 25, "#ffc83d");
      pen.fillStyle = "#7a4a08";
      pen.font = font(30);
      pen.textAlign = "center";
      pen.textBaseline = "alphabetic";
      pen.fillText([...name][0]?.toUpperCase() ?? "", 0, 25);
      pen.textAlign = "left";
    });

    pen.save();
    pen.rotate(tilt);
    pen.translate(look.x * 9, look.y * 6);
    [-1, 1].forEach((side, i) => {
      pen.save();
      pen.translate(side * 104 - look.x * 7, -96 - look.y * 5);
      pen.scale(-side, 1);
      pen.rotate(-(ears[i].at * -side) * 0.7 + Math.max(0, bounce.at) * 0.004);
      fill(pen, BROWN, EAR);
      pen.restore();
    });
    fill(pen, TAN, HEAD);
    pen.save();
    pen.clip(new Path2D(HEAD));
    const [fx, fy] = [look.x * 24, look.y * 18];
    // A brown patch round one eye, a white blaze and a white muzzle
    pen.fillStyle = BROWN;
    pen.beginPath();
    pen.ellipse(62 + fx * 0.8, -46 + fy * 0.8, 56, 72, 0.18, 0, TAU);
    pen.fill();
    pen.translate(fx, fy);
    fill(
      pen,
      CREAM,
      "M-17-190C-20-120-22-60-46-14C-92-2-104 40-92 82C-78 128-40 170 0 170S78 128 92 82C104 40 92-2 46-14C22-60 20-120 17-190Z",
    );
    pen.restore();

    // Eyes
    const closed = petted > 0.6 && !has;
    for (const side of [-1, 1]) {
      put(pen, side * 60 + fx * 0.86, -44 + fy * 0.86, () => {
        if (closed) {
          pen.strokeStyle = DARK;
          pen.lineWidth = 9;
          pen.beginPath();
          pen.arc(0, 12, 21, Math.PI * 1.12, Math.PI * 1.88);
          pen.stroke();
          return;
        }
        pen.scale(1, blink < 0 ? 0.12 : 1);
        pen.fillStyle = "#fffdf8";
        pen.beginPath();
        pen.ellipse(0, 0, 27, 30, 0, 0, TAU);
        pen.fill();
        disc(pen, look.x * 9, look.y * 10, 19, DARK);
        disc(pen, look.x * 9 - 6, look.y * 10 - 8, 6, "#fff");
      });
      put(pen, side * 58 + fx * 0.9, -92 + fy * 0.9 - (has ? 8 : 0) + look.y * 4, () => {
        pen.fillStyle = side < 0 ? BROWN : TAN;
        pen.beginPath();
        pen.ellipse(0, 0, 17, 7.5, side * (0.24 + look.y * 0.12), 0, TAU);
        pen.fill();
      });
    }

    // Mouth, tongue and nose
    pen.translate(fx * 1.25, fy * 1.2);
    if (has) {
      put(pen, 0, 98, () => drawBall(pen), { size: 1.1 });
    } else {
      fill(pen, "#8e2530", "M-46 80C-40 118-22 134 0 134S40 118 46 80C24 92 10 86 0 78C-10 86-24 92-46 80Z");
      const long = 34 + breath * 6 + (happy ? 16 : 0);
      pen.fillStyle = "#ff8390";
      pen.beginPath();
      pen.moveTo(-24, 96);
      pen.lineTo(-23, 96 + long);
      pen.arc(0, 96 + long, 23, Math.PI, 0, true);
      pen.lineTo(24, 96);
      pen.quadraticCurveTo(0, 84, -24, 96);
      pen.fill();
      pen.strokeStyle = "#e35d70";
      pen.lineWidth = 4;
      pen.beginPath();
      pen.moveTo(0, 98);
      pen.lineTo(0, 92 + long);
      pen.stroke();
    }
    pen.strokeStyle = DARK;
    pen.lineWidth = 8;
    pen.lineJoin = "round";
    pen.beginPath();
    pen.moveTo(0, 46);
    pen.lineTo(0, 72);
    pen.moveTo(-54, 74);
    pen.quadraticCurveTo(-24, 100, 0, 72);
    pen.quadraticCurveTo(24, 100, 54, 74);
    pen.stroke();
    put(pen, look.x * 5, 32 + look.y * 4, () => {
      fill(pen, DARK, NOSE);
      pen.fillStyle = "rgba(255,255,255,.75)";
      pen.beginPath();
      pen.ellipse(-10, -18, 11, 5, -0.15, 0, TAU);
      pen.fill();
    });
    for (const [x, y] of [
      [-52, 50],
      [-64, 62],
      [-48, 66],
      [52, 50],
      [64, 62],
      [48, 66],
    ])
      disc(pen, x, y, 3.4, "#c9a784");
    pen.restore();
  }

  function drawPaws(pen: Pen) {
    for (const side of [-1, 1]) {
      put(pen, side * 128, 2, () => {
        fill(pen, "rgba(4,48,46,.35)", "M-50 34C-50 46 50 46 50 34V20H-50Z");
        fill(pen, CREAM, PAW);
        pen.strokeStyle = "#d9b98f";
        pen.lineWidth = 6;
        pen.lineCap = "round";
        pen.beginPath();
        for (const x of [-17, 17]) {
          pen.moveTo(x, 30);
          pen.lineTo(x, 8);
        }
        pen.stroke();
      });
    }
  }

  function drawBall(pen: Pen) {
    disc(pen, 0, 0, 30, "#d8f03c");
    pen.strokeStyle = "#fffbe8";
    pen.lineWidth = 5;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(side * 36, 0, 27, side < 0 ? -0.86 : Math.PI - 0.86, side < 0 ? 0.86 : Math.PI + 0.86);
      pen.stroke();
    }
  }

  /** Lying on the name, not interested. Its paws are at 0, 0. */
  function drawCat(pen: Pen) {
    const ink = "#17313a";
    const swing = Math.sin(clock * 1.3);
    pen.strokeStyle = ink;
    pen.lineWidth = 17;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(86, -20);
    pen.bezierCurveTo(128, -20, 122, 30, 118 + swing * 8, 56);
    pen.quadraticCurveTo(114 + swing * 16, 84, 128 + swing * 26, 92);
    pen.stroke();
    fill(pen, ink, "M-70 4C-84-34-40-66 20-64C76-62 108-36 104 4Z");
    fill(
      pen,
      ink,
      "M-104-46C-106-66-108-88-100-92C-92-94-84-82-76-76C-66-79-56-79-46-76C-38-82-30-94-22-92C-14-88-16-66-18-46C-20-20-38-8-61-8S-102-20-104-46Z",
    );
    const [dx, dy] = [(hand.x - cat.x) / 300, (hand.y - cat.y) / 300];
    const far = Math.max(1, Math.hypot(dx, dy));
    for (const x of [-80, -42]) {
      pen.fillStyle = "#ffd23f";
      pen.beginPath();
      pen.ellipse(x, -48, 11, 11 * (0.62 + 0.38 * smooth(Math.sin(clock * 0.6) + 0.9)), 0, 0, TAU);
      pen.fill();
      pen.fillStyle = ink;
      pen.beginPath();
      pen.ellipse(x + (dx / far) * 5, -48 + (dy / far) * 4, 3.4, 7.5, 0, 0, TAU);
      pen.fill();
    }
    fill(pen, "#ff9fae", "M-66-34H-56L-61-28Z");
  }
};

export default pets;
