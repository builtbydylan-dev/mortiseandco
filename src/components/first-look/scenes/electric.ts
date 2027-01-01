import { clamp } from "@/lib/ease";
import { fit as arrange } from "../fit";
import {
  blend,
  dice,
  disc,
  fill,
  lerp,
  natural,
  put,
  roundRect,
  shape,
  sheet,
  split,
  Spring,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A bulb for every letter, hanging from the ceiling, with the letter for its wire. And a switch on the wall. */

const BULB = "M-17-62H17C18-44 24-34 36-20C48-6 54 10 54 26A54 54 0 01-54 26C-54 10-48-6-36-20C-24-34-18-44-17-62Z";

type Bulb = {
  letter: string;
  x: number;
  y: number;
  size: number;
  swing: Spring;
  lit: Spring;
  wait: number;
  row: number;
};

const electric: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let bulbs: Bulb[] = [];
  let clock = 0;
  let on = true;
  /** When the switch was last flipped. */
  let since = 0.5;
  const lever = new Spring(1, 420, 22);
  const wires = new Map<string, HTMLCanvasElement>();
  let glow: HTMLCanvasElement;
  let switchAt = { x: 0, y: 0, size: 1 };

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h } = room;
      // The switch has a place beside the bulbs, or below them on a phone.
      const beside = !narrow || w > 600;
      const plate = beside ? clamp(w * 0.1, 92, 130) : 0;
      switchAt = beside
        ? { x: w - free.x - plate * 0.5, y: free.y + free.h * 0.55, size: plate / 120 }
        : { x: w - free.x - 32, y: room.words.y - h * 0.03 - 62, size: 0.66 };
      const wide = free.w - plate * 1.15;
      wires.clear();
      hang(wide, free.h);
      // A long name comes down so far on a phone that the switch would be in front of its last letters. Then it stays
      // above the switch, or beside it if the bulbs can be larger there.
      const corner = { x: switchAt.x - 50 * switchAt.size, y: switchAt.y - 70 * switchAt.size };
      const covered = bulbs.some(({ x, y, size }) => x + 54 * size > corner.x && y + 80 * size > corner.y);
      if (!beside && covered) {
        const above = hang(wide, corner.y - free.y);
        if (hang(corner.x - free.x, free.h) < above * 1.15) hang(wide, corner.y - free.y);
      }
      const [sheet_, pen] = sheet(256, 256);
      glow = sheet_;
      const around = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
      pen.fillStyle = natural(() =>
        blend(around, [
          [0, "rgba(255,196,92,.62)"],
          [0.3, "rgba(255,170,64,.3)"],
          [0.65, "rgba(255,150,50,.09)"],
          [1, "rgba(255,150,50,0)"],
        ]),
      );
      pen.fillRect(0, 0, 256, 256);
    },
    step({ now, dt, hand }) {
      clock = now;
      lever.to = on ? 1 : -1;
      lever.step(dt);
      for (const bulb of bulbs) {
        const long = bulb.y;
        const x = bulb.x + Math.sin(bulb.swing.at) * long;
        const near = Math.exp(-(((x - hand.x) / (80 * bulb.size)) ** 2) - ((bulb.y - hand.y) / (120 * bulb.size)) ** 2);
        // The hand knocks them, and there's always a bit of a draft. Only a real hand gets them out of order.
        bulb.swing.speed += clamp(hand.vx / long, -4, 4) * near * dt * (hand.here ? 9 : 2.5);
        bulb.swing.to = Math.sin(clock * 0.8 + bulb.x * 0.006) * 0.012;
        for (let i = 0; i < 2; i++) bulb.swing.step(dt / 2);
        const time = clock - since - bulb.wait * (on ? 1 : 0.35);
        const flicker = on && time > 0 && time < 0.3 ? (Math.sin(time * 90) > 0 ? 1 : 0.25) : 1;
        bulb.lit.to = (time > 0 ? on : !on && since > 0.6) ? flicker : 0;
        bulb.lit.step(dt);
      }
    },
    draw(pen) {
      const { w, h } = room;
      const light = bulbs.reduce((sum, { lit }) => sum + clamp(lit.at), 0) / bulbs.length;
      pen.fillStyle = "#0d1a3a";
      pen.fillRect(0, 0, w, h);
      drawWall(pen, light);
      // Light on the wall behind each of them
      for (const { x, y, size, lit, swing } of bulbs) {
        if (lit.at < 0.02) continue;
        const wide = 620 * size;
        pen.globalAlpha = clamp(lit.at) * 0.8;
        pen.drawImage(glow, x + Math.sin(swing.at) * y - wide / 2, y + 20 * size - wide / 2, wide, wide);
      }
      pen.globalAlpha = 1;
      // Rows at the back first, so their cords stay behind the bulbs in front
      const rows = Math.max(...bulbs.map(({ row }) => row));
      for (let row = rows; row >= 0; row--) {
        for (const bulb of bulbs) if (bulb.row === row) natural(() => drawBulb(pen, bulb));
      }
      drawSwitch(pen);
    },
    tap(x, y) {
      const { size } = switchAt;
      if (Math.hypot(x - switchAt.x, y - switchAt.y) < 95 * size) return void flip();
      for (const bulb of bulbs) {
        const near = Math.exp(-(((bulb.x - x) / (90 * bulb.size)) ** 2) - ((bulb.y - y) / (130 * bulb.size)) ** 2);
        bulb.swing.speed += near * (bulb.x > x ? 1 : -1) * 0.5;
      }
    },
    play: () => flip(),
  };

  function flip() {
    on = !on;
    since = clock;
    return on ? "Lights off" : "Lights on";
  }

  function drawWall(pen: Pen, light: number) {
    const { w, h, words } = room;
    // Wide panels, warmer when it's light
    pen.fillStyle = `rgba(${Math.round(lerp(30, 64, light))},${Math.round(lerp(48, 62, light))},${Math.round(lerp(92, 100, light))},.5)`;
    const wide = Math.max(90, w / 12);
    for (let x = 0; x < w; x += wide) pen.fillRect(x + 2, 0, wide - 4, words.y - h * 0.03);
    pen.fillStyle = "#091430";
    pen.fillRect(0, words.y - h * 0.03, w, h);
  }

  /** The letter, as a glowing wire: drawn once cold and once hot. */
  function wire(letter: string, size: number, hot: boolean) {
    const id = `${letter}${hot}`;
    let picture = wires.get(id);
    if (picture) return picture;
    const box = 130 * size;
    const [canvas, pen] = sheet(box, box, room.scale);
    pen.translate(box / 2, box / 2);
    pen.scale(size, size);
    pen.font = font(84);
    pen.textAlign = "center";
    pen.textBaseline = "alphabetic";
    const { width, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(letter);
    pen.font = font(84 * Math.min(1, 78 / width, 74 / (up + down)));
    const fitted = pen.measureText(letter);
    const y = (fitted.actualBoundingBoxAscent - fitted.actualBoundingBoxDescent) / 2;
    pen.lineJoin = "round";
    if (hot) {
      for (const [color, wide] of [
        ["rgba(255,150,40,.16)", 22],
        ["rgba(255,166,54,.3)", 13],
        ["#ffb13d", 5.5],
      ] as const) {
        pen.strokeStyle = color;
        pen.lineWidth = wide;
        pen.strokeText(letter, 0, y);
      }
      pen.fillStyle = "#fff7da";
    } else {
      pen.fillStyle = "#8b93a8";
    }
    pen.fillText(letter, 0, y);
    wires.set(id, (picture = canvas));
    return picture;
  }

  function drawBulb(pen: Pen, { letter, x, y, size, swing, lit }: Bulb) {
    const light = clamp(lit.at);
    put(
      pen,
      x,
      0,
      () => {
        pen.strokeStyle = "#04091a";
        pen.lineWidth = Math.max(2, 5 * size);
        pen.beginPath();
        pen.moveTo(0, -20);
        pen.lineTo(0, y - 88 * size);
        pen.stroke();
        put(
          pen,
          0,
          y,
          () => {
            fill(pen, light > 0.5 ? "rgba(255,190,84,.3)" : "rgba(160,186,230,.13)", BULB);
            const box = 130;
            put(pen, 0, 24, () => {
              pen.drawImage(wire(letter, size, false), -box / 2, -box / 2, box, box);
              pen.globalAlpha = light;
              pen.drawImage(wire(letter, size, true), -box / 2, -box / 2, box, box);
              pen.globalAlpha = 1;
            });
            pen.strokeStyle = `rgba(255,255,255,${0.32 + light * 0.3})`;
            pen.lineWidth = 2.6;
            pen.stroke(shape(BULB));
            pen.strokeStyle = "rgba(255,255,255,.75)";
            pen.lineWidth = 5;
            pen.lineCap = "round";
            pen.beginPath();
            pen.arc(0, 26, 43, Math.PI * 0.86, Math.PI * 1.16);
            pen.stroke();
            // The brass cap
            pen.fillStyle = blend(pen.createLinearGradient(-20, 0, 20, 0), [
              "#7a4f14",
              "#f0c25e",
              "#b57d24",
              "#6a430e",
            ]);
            roundRect(pen, -20, -88, 40, 29, 5);
            pen.fill();
            pen.fillStyle = "rgba(60,30,0,.4)";
            for (const line of [-80, -73, -66]) pen.fillRect(-20, line, 40, 2.4);
          },
          { size },
        );
      },
      { turn: -swing.at },
    );
  }

  /** Hangs a bulb for every letter, in a space this wide and high. Returns how large they are. */
  function hang(wide: number, high: number) {
    const { free, narrow, h } = room;
    const lines = arrange(
      name,
      { leading: 1, lines: narrow ? 5 : 3, tallest: 0.55 },
      wide / (high * 0.62),
      (text) => split(text).length * 0.5,
    ).lines.map(split);
    const longest = Math.max(...lines.map((line) => line.length));
    // A bulb is 170 high with its cap and 108 across, but they hang at two heights and can be closer together.
    const size = Math.min(wide / (longest * 92 + 24), (high * 0.95) / (lines.length * 204), h * 0.0031);
    const rowHeight = 204 * size;
    const top = free.y + (high - rowHeight * lines.length) * (narrow ? 0.4 : 0.55);
    bulbs = [];
    lines.forEach((line, row) => {
      const step = Math.min(112 * size, (wide - 24 * size) / line.length);
      const left = free.x + (wide - step * line.length) / 2 + step / 2;
      line.forEach((letter, i) => {
        if (!letter.trim()) return;
        bulbs.push({
          letter,
          row,
          x: left + i * step,
          y: top + rowHeight * row + size * (92 + ((i + row) % 2) * 32 + Math.sin(i * 2.1) * 4),
          size,
          swing: new Spring(roll.between(-0.1, 0.1), 9, 0.55),
          lit: new Spring(0, 150, 14),
          wait: bulbs.length * 0.075 + roll() * 0.1,
        });
      });
    });
    return size;
  }

  function drawSwitch(pen: Pen) {
    const { x, y, size } = switchAt;
    put(
      pen,
      x,
      y,
      () => {
        pen.fillStyle = "rgba(2,6,20,.5)";
        roundRect(pen, -41, -61, 90, 132, 12);
        pen.fill();
        pen.fillStyle = "#f6f1e4";
        roundRect(pen, -45, -66, 90, 132, 12);
        pen.fill();
        for (const side of [-1, 1]) {
          disc(pen, 0, side * 49, 5, "#b9b2a0");
          pen.fillStyle = "#7f796a";
          pen.fillRect(-4, side * 49 - 0.8, 8, 1.6);
        }
        pen.fillStyle = "#d8d0bd";
        roundRect(pen, -14, -30, 28, 60, 5);
        pen.fill();
        const up = lever.at;
        pen.fillStyle = up > 0 ? "#ffb13d" : "#8d94a6";
        roundRect(pen, -10, up > 0 ? 2 : -26, 20, 24, 3);
        pen.fill();
        pen.fillStyle = "#fffdf7";
        roundRect(pen, -11, lerp(4, -32, (up + 1) / 2), 22, 28, 5);
        pen.fill();
        pen.fillStyle = "rgba(60,50,30,.28)";
        roundRect(pen, -11, lerp(26, -8, (up + 1) / 2), 22, 5, 2);
        pen.fill();
      },
      { size },
    );
  }
};

export default electric;
