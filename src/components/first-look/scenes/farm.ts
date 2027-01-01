import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  fill,
  lerp,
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

/* The name painted on the side of a barn, the way they used to. The wheat bends where the hand goes. */

type Stalk = { x: number; tall: number; lean: number; speed: number; phase: number; row: number; cut: number };

const farm: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let scenery: HTMLCanvasElement;
  let ear: HTMLCanvasElement;
  let stalks: Stalk[] = [];
  let ground = 0;
  let wall = { x: 0, y: 0, w: 0, h: 0 };
  let clock = 0;
  let vane = 0;
  let spin = 0;
  /** Where the tractor is, from 0 to 1, once it's been started. */
  let drive: number | undefined;
  let puffs: { x: number; y: number; r: number; age: number }[] = [];
  let u = 1;
  /** The same for the wheat, which is 260 high. */
  let grain = 1;

  function drawFields(pen: Pen) {
    const { w, h } = room;
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, ground), ["#35a9e0", "#8fd8ef", "#fff0c2"]);
    pen.fillRect(0, 0, w, h);
    // Clouds
    pen.fillStyle = "rgba(255,255,255,.9)";
    for (const [x, y, s] of [
      [0.1, 0.17, 1],
      [0.52, 0.08, 0.7],
      [0.9, 0.2, 1.1],
    ]) {
      put(
        pen,
        x * w,
        y * h,
        () =>
          fill(
            pen,
            "rgba(255,255,255,.92)",
            "M-90 20C-104-4-74-18-58-10C-50-44-6-46 6-20C22-38 58-26 56-4C84-10 98 12 84 20Z",
          ),
        { size: s * u },
      );
    }
    // Hills, in strips like fields are
    for (const [y, from, to, color] of [
      [0.7, 0.05, 0.14, "#7fc25a"],
      [0.78, 0.11, 0.02, "#5aa845"],
    ] as const) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.moveTo(0, h);
      pen.lineTo(0, ground * (y + from));
      pen.bezierCurveTo(w * 0.3, ground * (y - from), w * 0.65, ground * (y + to), w, ground * (y - to));
      pen.lineTo(w, h);
      pen.fill();
    }
    pen.fillStyle = "#e7b32f";
    pen.fillRect(0, ground - h * 0.03, w, h);
  }

  function drawScenery() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    natural(() => drawFields(pen));

    // The barn: a roof, a wall of boards, and trim
    const { x, y, w: bw, h: bh } = wall;
    const over = Math.min(w, h) * 0.035;
    const up = roofHigh();
    pen.fillStyle = "#58626e";
    pen.beginPath();
    pen.moveTo(x - over, y + over * 0.5);
    pen.lineTo(x + bw * 0.045, y - up);
    pen.lineTo(x + bw * 0.955, y - up);
    pen.lineTo(x + bw + over, y + over * 0.5);
    pen.fill();
    pen.strokeStyle = "#6c7885";
    pen.lineWidth = Math.max(2, u * 4);
    pen.beginPath();
    for (let i = 1; i < 26; i++) {
      pen.moveTo(lerp(x + bw * 0.045, x + bw * 0.955, i / 26), y - up);
      pen.lineTo(lerp(x - over, x + bw + over, i / 26), y + over * 0.5);
    }
    pen.stroke();
    pen.save();
    pen.beginPath();
    pen.rect(x, y, bw, bh);
    pen.clip();
    const board = Math.max(9, u * 23);
    for (let at = x; at < x + bw; at += board) {
      pen.fillStyle = roll.one(["#c4281c", "#bb2318", "#cd2f21", "#b51f16"]);
      pen.fillRect(at, y, board + 1, bh);
    }
    pen.fillStyle = "rgba(60,0,0,.35)";
    for (let at = x; at < x + bw; at += board) pen.fillRect(at, y, Math.max(1, u * 1.6), bh);
    // Paint that has seen a few winters
    for (let i = 0; i < bw / 6; i++) {
      pen.fillStyle = roll() < 0.5 ? "rgba(255,150,120,.13)" : "rgba(60,0,0,.13)";
      pen.fillRect(x + roll() * bw, y + roll() * bh, roll.between(1, 3), roll.between(20, 120) * u);
    }
    // The name, brushed on, with the boards showing through a little
    const [paint, on] = sheet(w, h, scale);
    on.fillStyle = "#fff6e0";
    write(on, letters);
    on.globalCompositeOperation = "destination-out";
    on.fillStyle = "rgba(0,0,0,.5)";
    for (let at = x; at < x + bw; at += board) on.fillRect(at, y, Math.max(1, u * 1.5), bh);
    for (let i = 0; i < bw * 0.7; i++) {
      on.fillStyle = `rgba(0,0,0,${roll.between(0.1, 0.55)})`;
      on.fillRect(x + roll() * bw, y + roll() * bh, roll.between(0.6, 1.8), roll.between(4, 46) * u);
    }
    pen.drawImage(paint, 0, 0, w, h);
    pen.fillStyle = blend(pen.createLinearGradient(0, y, 0, y + bh * 0.2), ["rgba(40,0,0,.42)", "rgba(40,0,0,0)"]);
    pen.fillRect(x, y, bw, bh * 0.2);
    pen.restore();
    pen.strokeStyle = "#fff6e0";
    pen.lineWidth = Math.max(4, u * 9);
    pen.strokeRect(x, y + pen.lineWidth / 2, bw, bh + 40);
    scenery = canvas;
  }

  const roofHigh = () => Math.min(room.h * 0.075, 74);

  /** One ear of wheat on its stalk, 260 high, growing from the middle of the lower edge. */
  function drawEar() {
    const [canvas, pen] = sheet(60 * grain, 270 * grain, room.scale);
    pen.scale(grain, grain);
    pen.translate(30, 270);
    pen.strokeStyle = "#c98f16";
    pen.lineWidth = 4;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.quadraticCurveTo(3, -120, 0, -196);
    pen.stroke();
    fill(pen, "#dca42a", "M1-60C16-92 24-110 24-138C10-122 2-96 1-60Z");
    pen.strokeStyle = "#f3cf6a";
    pen.lineWidth = 1.6;
    pen.beginPath();
    for (let i = -3; i < 4; i++) {
      pen.moveTo(i * 2, -200);
      pen.lineTo(i * 6, -266);
    }
    pen.stroke();
    for (let i = 0; i < 6; i++) {
      for (const side of [-1, 1]) {
        put(
          pen,
          side * 6,
          -164 - i * 10.5,
          () => fill(pen, side < 0 ? "#ffd453" : "#f0b429", "M0 9C-9 3-8-10 0-15C8-10 9 3 0 9Z"),
          { turn: side * 0.42 },
        );
      }
    }
    put(pen, 0, -232, () => fill(pen, "#ffdf7a", "M0 9C-8 3-7-10 0-15C7-10 8 3 0 9Z"));
    ear = canvas;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      u = Math.min(1.15, Math.max(0.5, Math.min(w, h) / 860));
      ground = words.y - h * 0.02;
      const up = roofHigh();
      const top = free.y + up + h * 0.055;
      const side = narrow ? 12 : w * 0.05;
      const [, pen] = sheet(1, 1);
      // Room for the name, and below it some wall for the wheat to stand in front of
      const tall = ground - top;
      const stand = Math.min(tall * 0.3, 190 * u);
      grain = stand / 216;
      const box = {
        x: side + w * 0.035,
        y: top + tall * 0.075,
        w: w - (side + w * 0.035) * 2,
        h: tall - stand - tall * 0.1,
      };
      letters = set(pen, name.toUpperCase(), { font, box, lines: narrow ? 5 : 3, leading: 0.98, largest: h * 0.36 });
      // A short name gets a lower barn.
      const y = narrow ? Math.max(top, letters.box.y - h * 0.06) : top;
      wall = { x: side, y, w: w - side * 2, h: ground - y };
      drawScenery();
      natural(drawEar);
      stalks = [];
      for (let row = 0; row < 3; row++) {
        const gap = (15 - row * 1.5) * grain;
        for (let x = -gap; x < w + gap; x += gap) {
          stalks.push({
            x: x + roll.between(-0.4, 0.4) * gap,
            tall: roll.between(0.8, 1.06) * (0.74 + row * 0.07),
            lean: 0,
            speed: 0,
            phase: roll() * TAU,
            row,
            cut: 1,
          });
        }
      }
    },
    step({ now, dt, hand }) {
      clock = now;
      const wide = 105 * u;
      for (const stalk of stalks) {
        // Wind, in gusts that travel
        const gust =
          Math.sin(clock * 1.5 - stalk.x * 0.006 + stalk.row) * 0.09 + Math.sin(clock * 0.63 - stalk.x * 0.0023) * 0.07;
        const dx = stalk.x - hand.x;
        const near = Math.exp(-((dx / wide) ** 2)) * clamp((hand.y - (ground - 270 * grain)) / (90 * grain));
        const to = gust + near * (Math.sign(dx) * 0.62 + clamp(hand.vx / 1400, -0.5, 0.5));
        stalk.speed += ((to - stalk.lean) * 70 - stalk.speed * 6) * dt;
        stalk.lean += stalk.speed * dt;
        stalk.cut = Math.min(1, stalk.cut + dt * 0.24);
      }
      // The weathervane follows the hand.
      const aim = clamp((hand.x - vaneAt().x) / (room.w * 0.4), -1, 1);
      spin += ((aim - vane) * 26 - spin * 2.2) * dt;
      vane += spin * dt;

      if (drive !== undefined) {
        drive += dt / 5;
        const x = tractorAt();
        if (roll() < dt * 8) puffs.push({ x: x + 34 * u, y: ground - 196 * u, r: 9 * u, age: 0 });
        for (const stalk of stalks) if (stalk.row < 2 && Math.abs(stalk.x - x + 90 * u) < 60 * u) stalk.cut = 0.24;
        if (drive > 1) drive = undefined;
      }
      for (const puff of puffs) {
        puff.age += dt;
        puff.y -= 50 * u * dt;
        puff.x -= 26 * u * dt;
        puff.r += 17 * u * dt;
      }
      puffs = puffs.filter(({ age }) => age < 1.7);
    },
    draw(pen) {
      const { w, h } = room;
      pen.drawImage(scenery, 0, 0, w, h);
      drawVane(pen);
      const rows = [0, 1, 2].map((row) => stalks.filter((stalk) => stalk.row === row));
      wheat(pen, rows[0]);
      if (drive !== undefined) {
        put(pen, tractorAt(), ground + 8 * u + Math.sin(clock * 30) * 1.2, () => drawTractor(pen), { size: u });
      }
      for (const { x, y, r, age } of puffs) disc(pen, x, y, r, `rgba(70,74,84,${0.5 * (1 - age / 1.7)})`);
      wheat(pen, rows[1]);
      wheat(pen, rows[2]);
      natural(() => {
        pen.fillStyle = "#2a5c2f";
        pen.fillRect(0, ground + h * 0.012, w, h);
        pen.fillStyle = "#3c7a3f";
        pen.fillRect(0, ground + h * 0.012, w, Math.max(4, h * 0.008));
      });
    },
    tap(x) {
      for (const stalk of stalks)
        stalk.speed += Math.sign(stalk.x - x) * Math.exp(-(((stalk.x - x) / (240 * u)) ** 2)) * 9;
      spin += 9;
    },
    play() {
      drive ??= 0;
    },
  };

  function tractorAt() {
    return lerp(-190 * u, room.w + 190 * u, drive ?? 0);
  }

  function wheat(pen: Pen, row: Stalk[]) {
    for (const { x, tall, lean, cut } of row) {
      put(pen, x, ground + 16 * grain, () => pen.drawImage(ear, -30 * grain, -270 * grain, 60 * grain, 270 * grain), {
        turn: lean,
        size: tall * smooth(cut),
        wide: tall,
      });
    }
  }

  function vaneAt() {
    return { x: room.narrow ? room.w * 0.5 : wall.x + wall.w * 0.5, y: wall.y - roofHigh() };
  }

  /** A rooster over an arrow, turning on its pole. */
  function drawVane(pen: Pen) {
    const { x, y } = vaneAt();
    put(
      pen,
      x,
      y,
      () => {
        pen.fillStyle = "#23282f";
        pen.fillRect(-2.5, -58, 5, 60);
        roundRect(pen, -14, -6, 28, 8, 3);
        pen.fill();
        put(
          pen,
          0,
          -46,
          () => {
            pen.fillRect(-46, -2.5, 92, 5);
            fill(pen, "#23282f", "M46-10L66 0L46 10ZM-46 0L-60-11V11Z");
            fill(
              pen,
              "#23282f",
              "M-6-4C-24-6-36-22-40-44C-28-34-22-36-14-28C-4-22 4-26 6-38C6-48 12-54 18-54L20-60L23-54L27-59L28-52C32-50 32-46 31-44L40-41L30-38C30-22 18-8 6-4Z",
            );
            fill(pen, "#e5322d", "M18-54L20-60L23-54L27-59L28-52Z");
          },
          {
            wide:
              vane === 0 ? 1 : Math.sign(vane) * Math.max(0.12, Math.abs(Math.sin(clamp(vane, -1, 1) * (Math.PI / 2)))),
          },
        );
      },
      { size: u * 1.05 },
    );
  }

  /** On its way to the right, standing on 0, 0. */
  function drawTractor(pen: Pen) {
    const wheel = (x: number, r: number) => {
      disc(pen, x, -r, r, "#1c2026");
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * TAU + tractorAt() / u / r;
        disc(pen, x + Math.cos(angle) * r * 0.97, -r + Math.sin(angle) * r * 0.97, r * 0.1, "#1c2026");
      }
      disc(pen, x, -r, r * 0.6, "#ffcf33");
      disc(pen, x, -r, r * 0.22, "#23282f");
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * TAU + tractorAt() / u / r;
        disc(pen, x + Math.cos(angle) * r * 0.4, -r + Math.sin(angle) * r * 0.4, r * 0.07, "#b8860b");
      }
    };
    pen.fillStyle = "#23282f";
    pen.fillRect(30, -176, 8, 60);
    pen.fillStyle = "#1d4fc4";
    roundRect(pen, -20, -124, 124, 58, 12);
    pen.fill();
    pen.fillStyle = "#2f6be8";
    roundRect(pen, -20, -124, 124, 22, 11);
    pen.fill();
    pen.fillStyle = "#ffffff";
    pen.fillRect(4, -92, 78, 5);
    pen.fillStyle = "#23282f";
    pen.fillRect(94, -118, 9, 46);
    // The driver
    pen.fillStyle = "#2b4a9b";
    roundRect(pen, -66, -158, 38, 60, 14);
    pen.fill();
    natural(() => disc(pen, -44, -174, 16, "#e8b48a"));
    pen.fillStyle = "#e0b44a";
    pen.beginPath();
    pen.ellipse(-44, -181, 28, 5, 0, 0, TAU);
    pen.fill();
    roundRect(pen, -58, -198, 28, 18, 8);
    pen.fill();
    natural(() => (pen.strokeStyle = "#e8b48a"));
    pen.lineWidth = 9;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(-42, -140);
    pen.lineTo(-16, -128);
    pen.stroke();
    pen.fillStyle = "#1d4fc4";
    pen.beginPath();
    pen.moveTo(-104, -84);
    pen.quadraticCurveTo(-96, -126, -56, -122);
    pen.quadraticCurveTo(-14, -118, -8, -70);
    pen.fill();
    wheel(-54, 50);
    wheel(76, 31);
  }
};

export default farm;
