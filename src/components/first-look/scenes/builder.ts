import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  fill,
  natural,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* The same house twice: drawn on blueprint paper, and built. The hand pulls a tape measure, and what's measured is built. */

const [PAPER, LINE] = ["#1749c9", "#ffffff"];

const builder: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let plan: HTMLCanvasElement;
  let built: HTMLCanvasElement;
  let ground = 0;
  let u = 1;
  let clock = 0;
  let start = 0.35;
  const tape = new Spring(-60, 90, 15);
  let dust: { x: number; y: number; vx: number; vy: number; age: number; r: number }[] = [];

  /** Everything about the house that both pictures share. Its middle is at 0, 0 on the ground, and it's 1000 wide. */
  const house = {
    walls: [
      [-420, -262, 520, 262],
      [100, -206, 330, 206],
    ],
    roofs: ["M-462-250L-160-428L142-250Z", "M84-196L118-296H412L462-196Z"],
    windows: [
      [-370, -186, 96, 104],
      [-20, -186, 86, 104],
      [-208, -352, 96, 62],
    ],
    door: [-222, -172, 104, 172],
    garage: [146, -160, 240, 160],
    chimney: [-10, -420, 52, 118],
  };

  function drawPlan() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = PAPER;
    pen.fillRect(0, 0, w, h);
    const step = 30 * Math.max(0.7, u);
    for (const [gap, color] of [
      [step, "rgba(255,255,255,.09)"],
      [step * 5, "rgba(255,255,255,.17)"],
    ] as const) {
      pen.fillStyle = color;
      for (let x = (w / 2) % gap; x < w; x += gap) pen.fillRect(x, 0, 1.2, h);
      for (let y = ground % gap; y < h; y += gap) pen.fillRect(0, y, w, 1.2);
    }
    pen.strokeStyle = LINE;
    pen.lineJoin = "round";

    // The house, in lines
    put(
      pen,
      w / 2,
      ground,
      () => {
        pen.lineWidth = 3.4;
        const { walls, roofs, windows, door, garage, chimney } = house;
        for (const [x, y, ww, hh] of [chimney, ...walls]) pen.strokeRect(x, y, ww, hh);
        for (const roof of roofs) {
          fill(pen, PAPER, roof);
          pen.stroke(new Path2D(roof));
        }
        pen.lineWidth = 2.4;
        for (const [x, y, ww, hh] of [...windows, door, garage]) {
          pen.strokeRect(x, y, ww, hh);
          pen.strokeRect(x + 7, y + 7, ww - 14, hh - 14);
        }
        for (const [x, y, ww, hh] of windows) {
          pen.beginPath();
          pen.moveTo(x + ww / 2, y);
          pen.lineTo(x + ww / 2, y + hh);
          pen.moveTo(x, y + hh / 2);
          pen.lineTo(x + ww, y + hh / 2);
          pen.stroke();
        }
        pen.beginPath();
        for (let i = 1; i < 4; i++) {
          pen.moveTo(garage[0], garage[1] + (garage[3] / 4) * i);
          pen.lineTo(garage[0] + garage[2], garage[1] + (garage[3] / 4) * i);
        }
        // How a door opens, the way plans show it
        pen.moveTo(-118, -172);
        pen.lineTo(-170, -86);
        pen.lineTo(-118, 0);
        pen.stroke();
        pen.setLineDash([12, 9]);
        pen.beginPath();
        pen.moveTo(-160, -470);
        pen.lineTo(-160, 0);
        pen.moveTo(-500, -262);
        pen.lineTo(520, -262);
        pen.stroke();
        pen.setLineDash([]);
        pen.font = font(25);
        measured(pen, -420, 100, -494, `24'-0"`);
        measured(pen, 100, 430, -336, `16'-6"`);
      },
      { size: u },
    );
    pen.fillStyle = LINE;
    pen.fillRect(0, ground, w, 3);

    // The name, in outlines, with how high and how wide it is
    const { size, box } = letters;
    pen.save();
    const [hatch, on] = sheet(w, h, scale);
    on.strokeStyle = "rgba(255,255,255,.36)";
    on.lineWidth = 1.4;
    on.beginPath();
    for (let x = box.x - box.h; x < box.x + box.w + size; x += size * 0.075) {
      on.moveTo(x, box.y + box.h + 10);
      on.lineTo(x + box.h + 20, box.y - 10);
    }
    on.stroke();
    on.globalCompositeOperation = "destination-in";
    const [mask, cut] = sheet(w, h, scale);
    write(cut, letters);
    on.drawImage(mask, 0, 0, w, h);
    pen.drawImage(hatch, 0, 0, w, h);
    pen.lineWidth = Math.max(1.8, size * 0.014);
    write(pen, letters, "stroke");
    pen.restore();
    pen.fillStyle = LINE;
    pen.strokeStyle = "rgba(255,255,255,.55)";
    pen.lineWidth = 1.4;
    pen.setLineDash([9, 7]);
    pen.beginPath();
    for (const { y } of letters.lines) {
      pen.moveTo(0, y);
      pen.lineTo(w, y);
    }
    pen.stroke();
    pen.setLineDash([]);
    plan = canvas;
  }

  /** A length with an arrow at either end */
  function measured(pen: Pen, from: number, to: number, y: number, text: string) {
    pen.lineWidth = 2;
    pen.beginPath();
    for (const x of [from, to]) {
      pen.moveTo(x, y - 12);
      pen.lineTo(x, y + 26);
    }
    pen.moveTo(from, y);
    pen.lineTo(to, y);
    pen.stroke();
    pen.fillStyle = LINE;
    for (const [x, side] of [
      [from, 1],
      [to, -1],
    ]) {
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + side * 15, y - 6);
      pen.lineTo(x + side * 15, y + 6);
      pen.fill();
    }
    const wide = pen.measureText(text).width + 20;
    pen.fillStyle = PAPER;
    pen.fillRect((from + to) / 2 - wide / 2, y - 14, wide, 28);
    pen.fillStyle = LINE;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(text, (from + to) / 2, y + 1);
    pen.textAlign = "left";
    pen.textBaseline = "alphabetic";
  }

  function drawBuilt() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, ground), ["#ffb52e", "#ffd46b", "#ffeec2"]);
    pen.fillRect(0, 0, w, h);
    disc(pen, w * 0.83, ground * 0.42, Math.min(w, h) * 0.15, "#fff6da");
    // Trees behind it
    for (const [x, s, color] of [
      [-0.47, 1.1, "#3f8f4a"],
      [-0.4, 0.8, "#57a85a"],
      [0.41, 1, "#3f8f4a"],
      [0.48, 1.3, "#57a85a"],
    ] as const) {
      put(
        pen,
        w * (0.5 + x),
        ground,
        () =>
          natural(() => {
            pen.fillStyle = "#6b4426";
            pen.fillRect(-8, -90, 16, 90);
            for (const [cx, cy, r] of [
              [0, -170, 74],
              [-42, -118, 52],
              [44, -120, 54],
            ])
              disc(pen, cx, cy, r, color);
          }),
        { size: u * s },
      );
    }
    put(
      pen,
      w / 2,
      ground,
      () => {
        const { walls, roofs, windows, door, garage, chimney } = house;
        const box = (color: string, [x, y, ww, hh]: number[]) => {
          pen.fillStyle = color;
          pen.fillRect(x, y, ww, hh);
        };
        box("#b04a32", chimney);
        pen.fillStyle = "#d9745a";
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 3; j++)
            pen.fillRect(chimney[0] + 3 + j * 17 + (i % 2 ? 6 : 0), chimney[1] + 6 + i * 14, 13, 9);
        walls.forEach((wall, i) => {
          box(i ? "#f6efe2" : "#ffffff", wall);
          pen.fillStyle = "rgba(30,60,120,.13)";
          for (let y = wall[1] + 16; y < 0; y += 18) pen.fillRect(wall[0], y, wall[2], 2.4);
        });
        pen.fillStyle = "rgba(20,30,70,.16)";
        pen.fillRect(-420, -262, 520, 20);
        pen.fillRect(100, -206, 330, 18);
        for (const roof of roofs) fill(pen, "#26324a", roof);
        fill(pen, "#ffffff", "M-160-392L-392-256H72Z");
        pen.fillStyle = "rgba(30,60,120,.13)";
        for (let y = -372; y < -262; y += 18) pen.fillRect(-160 - (y + 392) * 1.7, y, (y + 392) * 3.4, 2.4);
        box("#3a4964", [-470, -256, 620, 12]);
        box("#3a4964", [76, -202, 394, 12]);
        for (const [x, y, ww, hh] of windows) {
          box("#26324a", [x - 9, y - 9, ww + 18, hh + 18]);
          pen.fillStyle = blend(pen.createLinearGradient(x, y, x + ww, y + hh), ["#a9e2ff", "#e3f7ff", "#7cc6ee"]);
          pen.fillRect(x, y, ww, hh);
          box("#ffffff", [x + ww / 2 - 3, y, 6, hh]);
          box("#ffffff", [x, y + hh / 2 - 3, ww, 6]);
        }
        box("#26324a", [door[0] - 10, door[1] - 10, door[2] + 20, door[3] + 10]);
        box("#e8432e", door);
        box("#c5301d", [door[0] + 14, door[1] + 16, 32, 56]);
        box("#c5301d", [door[0] + 58, door[1] + 16, 32, 56]);
        box("#c5301d", [door[0] + 14, door[1] + 88, 76, 66]);
        disc(pen, door[0] + 90, door[1] + 84, 5.5, "#ffd46b");
        box("#26324a", [garage[0] - 9, garage[1] - 9, garage[2] + 18, garage[3] + 9]);
        box("#e9edf3", garage);
        pen.fillStyle = "#c3ccd8";
        for (let i = 1; i < 4; i++) pen.fillRect(garage[0], garage[1] + i * 40, garage[2], 4);
        // Bushes
        for (const [x, r] of [
          [-400, 34],
          [-352, 28],
          [-300, 32],
          [20, 30],
          [66, 34],
        ])
          natural(() => disc(pen, x, -r * 0.55, r, "#3f8f4a"));
      },
      { size: u },
    );
    natural(() => (pen.fillStyle = "#57a63c"));
    pen.fillRect(0, ground, w, h);

    // The name, built out of blocks that stand out from the wall
    const { size } = letters;
    const deep = size * 0.075;
    pen.fillStyle = "#a81f10";
    for (let i = Math.ceil(deep); i > 0; i--) write(pen, letters, "fill", i * 0.8, i);
    pen.fillStyle = "#e8432e";
    write(pen, letters);
    built = canvas;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      ground = words.y - h * 0.035;
      const all = ground - free.y;
      u = Math.min((w * (narrow ? 1.12 : 0.62)) / 1000, (all * (narrow ? 0.44 : 0.5)) / 500);
      const [, pen] = sheet(1, 1);
      const box = { ...free, y: free.y + h * 0.045, h: all - 505 * u - h * 0.055 };
      letters = set(pen, name.toUpperCase(), { font, box, lines: narrow ? 4 : 2, leading: 0.94, largest: h * 0.42 });
      drawPlan();
      drawBuilt();
      start = clock + 0.35;
      tape.at = tape.to = -70;
    },
    step({ now, dt, hand }) {
      clock = now;
      const since = clock - start;
      // It measures all of it once, and then goes along with the hand.
      if (since < 1.5) tape.at = tape.to = -70 + (room.w * 0.92 + 70) * smooth(since / 1.5);
      else tape.to = hand.here ? hand.x : room.w * (0.62 + 0.3 * Math.sin((since - 1.5) * 0.55 + 1.35));
      const before = tape.at;
      tape.step(dt);
      if (tape.at - before > 1.2 && roll() < 0.8) {
        dust.push({
          x: tape.at - 10,
          y: roll.between(letters.box.y, ground),
          vx: roll.between(-120, 40),
          vy: roll.between(-90, 20),
          age: 0,
          r: roll.between(2, 6),
        });
      }
      for (const bit of dust) {
        bit.age += dt;
        bit.vy += 420 * dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
      }
      dust = dust.filter(({ age }) => age < 0.9);
    },
    draw(pen) {
      const { w, h } = room;
      const x = clamp(tape.at, -80, w + 80);
      pen.drawImage(plan, 0, 0, w, h);
      if (x > 0) {
        const share = Math.min(1, x / w);
        pen.drawImage(built, 0, 0, built.width * share, built.height, 0, 0, w * share, h);
      }
      pen.fillStyle = "#ffffff";
      pen.fillRect(x - 1.5, 0, 3, h);
      // The words have ground of their own, whatever's been built.
      pen.fillStyle = "#0e1c3f";
      pen.fillRect(0, ground + h * 0.014, w, h);
      pen.fillRect(0, 0, w, room.free.y + 4);
      pen.fillStyle = "#ffd21f";
      pen.fillRect(0, room.free.y + 4, w, 4);
      for (const bit of dust) {
        pen.fillStyle = `rgba(232,196,140,${1 - bit.age / 0.9})`;
        pen.fillRect(bit.x, bit.y, bit.r, bit.r);
      }
      drawTape(pen, x, letters.box.y + letters.box.h + (ground - 505 * u - letters.box.y - letters.box.h) * 0.5 + 10);
    },
    tap() {
      tape.speed += 500;
    },
    play() {
      start = clock + 0.1;
      tape.at = tape.to = -70;
    },
  };

  /** From the left edge to `x`, and the case at the end of it */
  function drawTape(pen: Pen, x: number, y: number) {
    const s = Math.max(0.62, Math.min(1.1, u * 1.35));
    const high = 27 * s;
    pen.fillStyle = "rgba(10,20,60,.28)";
    pen.fillRect(0, y + 7 * s, x, high);
    pen.fillStyle = "#ffd21f";
    pen.fillRect(0, y, x, high);
    pen.fillStyle = "#fff1a6";
    pen.fillRect(0, y, x, 4 * s);
    pen.fillStyle = "#16181d";
    const inch = 13 * s;
    pen.font = font(17 * s);
    pen.textBaseline = "alphabetic";
    pen.textAlign = "right";
    // Counted from its loose end, at the left
    for (let i = 1; i * inch < x - 20; i++) {
      pen.fillRect(i * inch, y, 1.6, i % 4 === 0 ? 15 * s : 8 * s);
      if (i % 4 === 0) {
        pen.fillStyle = (i / 4) % 12 === 0 ? "#d3271a" : "#16181d";
        pen.fillText(String(i / 4), i * inch - 3 * s, y + 24 * s);
        pen.fillStyle = "#16181d";
      }
    }
    pen.textAlign = "left";
    put(
      pen,
      x,
      y + high / 2,
      () => {
        pen.fillStyle = "rgba(10,20,60,.28)";
        roundRect(pen, -16, -62, 128, 104, 26);
        pen.fill();
        pen.fillStyle = "#16181d";
        roundRect(pen, -20, -72, 128, 104, 26);
        pen.fill();
        pen.fillStyle = "#ffd21f";
        roundRect(pen, -12, -64, 112, 70, 20);
        pen.fill();
        disc(pen, 44, -26, 27, "#16181d");
        disc(pen, 44, -26, 18, "#e8432e");
        pen.fillStyle = "#e8432e";
        roundRect(pen, 60, -82, 32, 14, 6);
        pen.fill();
      },
      { size: s },
    );
  }
};

export default builder;
