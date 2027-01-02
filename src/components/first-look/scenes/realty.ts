import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  fill,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A house at dusk with its front off, like a dollhouse. The lights come on where the hand is. */

/** The rooms, in a house 600 wide that stands on 0, 0: x, y, width and height, and the color of the walls. */
type Place = {
  box: [number, number, number, number];
  wall: string;
  paper: string;
  draw: (pen: Pen, now: number) => void;
};

const block = (pen: Pen, color: string, x: number, y: number, w: number, h: number, r = 0) => {
  pen.fillStyle = color;
  if (!r) return pen.fillRect(x, y, w, h);
  roundRect(pen, x, y, w, h, r);
  pen.fill();
};

function lamp(pen: Pen, x: number, y: number, long: number, color = "#ffd257") {
  block(pen, "#2b2440", x - 1.2, y, 2.4, long);
  fill(pen, color, new Path2D(`M${x - 10} ${y + long}H${x + 10}L${x + 19} ${y + long + 17}H${x - 19}Z`));
  disc(pen, x, y + long + 18, 5, "#fffbe6");
}

const PLACES: Place[] = [
  // Living room
  {
    box: [-300, -170, 340, 170],
    wall: "#e8674a",
    paper: "#f07d60",
    draw(pen) {
      block(pen, "#fff0d2", -282, -142, 58, 44, 2);
      block(pen, "#4a9c8c", -277, -137, 48, 34);
      disc(pen, -245, -124, 7, "#ffd257");
      block(pen, "#fff0d2", -216, -128, 30, 38, 2);
      block(pen, "#2f4b9b", -212, -124, 22, 30);
      lamp(pen, -110, -170, 26);
      // A sofa, a rug, a bookcase, a plant
      block(pen, "#ffd257", -270, -8, 190, 8, 4);
      block(pen, "#1f6f78", -262, -72, 152, 50, 14);
      block(pen, "#2a8a92", -270, -46, 168, 34, 12);
      block(pen, "#1f6f78", -278, -56, 26, 48, 11);
      block(pen, "#1f6f78", -120, -56, 26, 48, 11);
      block(pen, "#ffd257", -238, -66, 28, 26, 6);
      block(pen, "#7a3d1f", -58, -140, 78, 140, 3);
      for (let shelf = 0; shelf < 4; shelf++) {
        block(pen, "#54270f", -53, -135 + shelf * 34, 68, 28);
        for (let i = 0; i < 9; i++)
          block(
            pen,
            ["#ffd257", "#e8674a", "#4a9c8c", "#fff0d2", "#2f4b9b"][(i * 3 + shelf) % 5],
            -51 + i * 7,
            -107 + shelf * 34 - 15 - ((i * 7 + shelf * 5) % 9),
            5.6,
            15 + ((i * 7 + shelf * 5) % 9),
          );
      }
    },
  },
  // Kitchen
  {
    box: [48, -170, 252, 170],
    wall: "#f3b53a",
    paper: "#ffc65a",
    draw(pen, now) {
      lamp(pen, 150, -170, 34, "#e8674a");
      lamp(pen, 212, -170, 34, "#e8674a");
      block(pen, "#ffffff", 262, -128, 34, 128, 4);
      block(pen, "#d9e3ea", 262, -84, 34, 3);
      block(pen, "#9fb0bd", 266, -74, 4, 22, 2);
      block(pen, "#1f6f78", 56, -56, 78, 56, 2);
      block(pen, "#fff6e2", 52, -62, 86, 8, 2);
      block(pen, "#17545c", 62, -48, 30, 42, 2);
      block(pen, "#17545c", 98, -48, 30, 42, 2);
      block(pen, "#1f6f78", 56, -138, 78, 34, 2);
      // Something's on the stove.
      block(pen, "#c2412b", 78, -80, 34, 18, 4);
      block(pen, "#2b2440", 74, -76, 6, 4, 2);
      pen.strokeStyle = "rgba(255,255,255,.75)";
      pen.lineWidth = 3.4;
      pen.lineCap = "round";
      pen.beginPath();
      for (let i = 0; i < 3; i++) {
        const x = 86 + i * 9;
        pen.moveTo(x, -86);
        pen.quadraticCurveTo(x + Math.sin(now * 2 + i) * 6, -95, x + Math.sin(now * 2 + i + 1) * 4, -103);
      }
      pen.stroke();
      // A table with two chairs
      block(pen, "#7a3d1f", 154, -50, 86, 8, 3);
      block(pen, "#7a3d1f", 162, -44, 6, 44);
      block(pen, "#7a3d1f", 226, -44, 6, 44);
      block(pen, "#fff6e2", 186, -62, 20, 12, 4);
      for (const [x, side] of [
        [146, 1],
        [246, -1],
      ]) {
        block(pen, "#c2412b", x - 3, -72, 6, 72, 2);
        block(pen, "#c2412b", x + (side > 0 ? -3 : -21), -32, 24, 6, 2);
        block(pen, "#c2412b", x + side * 18 - 3, -30, 5, 30, 2);
      }
    },
  },
  // Bedroom
  {
    box: [-300, -330, 250, 152],
    wall: "#5566d8",
    paper: "#6b7be6",
    draw(pen) {
      block(pen, "#fff0d2", -200, -306, 44, 34, 2);
      block(pen, "#f3b53a", -196, -302, 36, 26);
      block(pen, "#7a3d1f", -282, -262, 10, 84, 3);
      block(pen, "#7a3d1f", -278, -206, 156, 20, 4);
      block(pen, "#ffffff", -272, -226, 146, 26, 9);
      block(pen, "#ff8fa3", -222, -232, 100, 34, 10);
      block(pen, "#ffffff", -268, -238, 40, 18, 8);
      block(pen, "#7a3d1f", -106, -218, 34, 40, 3);
      block(pen, "#ffd257", -98, -244, 18, 16, 3);
      block(pen, "#2b2440", -91, -228, 4, 12);
    },
  },
  // Bathroom
  {
    box: [-42, -330, 134, 152],
    wall: "#4fb8a8",
    paper: "#6bcaba",
    draw(pen, now) {
      for (let row = 0; row < 3; row++) block(pen, "rgba(255,255,255,.3)", -42, -236 + row * 19, 134, 2);
      for (let i = 0; i < 7; i++) block(pen, "rgba(255,255,255,.3)", -42 + i * 19, -236, 2, 58);
      disc(pen, 56, -276, 22, "#ffffff");
      disc(pen, 56, -276, 17, "#c8eef5");
      block(pen, "#ffffff", -34, -222, 82, 38, 14);
      block(pen, "#d4e2e8", -26, -186, 8, 8, 2);
      block(pen, "#d4e2e8", 32, -186, 8, 8, 2);
      for (let i = 0; i < 6; i++)
        disc(pen, -24 + i * 12, -224 - ((i * 5) % 7) + Math.sin(now * 2 + i) * 1.4, 8, "#ffffff");
      block(pen, "#ffffff", 60, -216, 26, 8, 3);
      block(pen, "#ffffff", 68, -210, 10, 32, 3);
    },
  },
  // A room for the kids
  {
    box: [100, -330, 200, 152],
    wall: "#ff8fa3",
    paper: "#ffa6b6",
    draw(pen, now) {
      // Flags, a bunk bed, a ball
      ["#ffd257", "#5566d8", "#4fb8a8", "#ffffff", "#e8674a", "#ffd257"].forEach((color, i) =>
        fill(pen, color, new Path2D(`M${112 + i * 30} ${-318 + Math.sin(i * 0.9 + 0.4) * 5}h22l-11 20Z`)),
      );
      block(pen, "#7a3d1f", 206, -290, 7, 112, 2);
      block(pen, "#7a3d1f", 288, -290, 7, 112, 2);
      for (const [y, color] of [
        [-256, "#5566d8"],
        [-202, "#4fb8a8"],
      ] as const) {
        block(pen, "#7a3d1f", 206, y + 14, 88, 7);
        block(pen, "#ffffff", 212, y, 78, 15, 5);
        block(pen, color, 236, y - 3, 54, 18, 6);
      }
      disc(pen, 132 + Math.sin(now * 0.7) * 8, -190, 12, "#e8674a");
      block(pen, "#ffffff", 120 + Math.sin(now * 0.7) * 8, -191.5, 24, 3);
      block(pen, "#ffd257", 160, -198, 30, 20, 3);
    },
  },
  // The attic
  {
    box: [-190, -470, 380, 132],
    wall: "#b98a5a",
    paper: "#c99a68",
    draw(pen, now) {
      block(pen, "#7a5230", -120, -372, 52, 34, 2);
      block(pen, "#91663f", -120, -372, 52, 8, 2);
      block(pen, "#7a5230", -62, -360, 34, 22, 2);
      block(pen, "#91663f", -104, -396, 34, 24, 2);
      disc(pen, 0, -420, 17, "#2b2440");
      disc(pen, 0, -420, 13, "#a9d8ff");
      // Somebody's cat
      put(pen, 74, -338, () => {
        fill(
          pen,
          "#2b2440",
          "M-26 0C-30-22-20-34-4-34C2-34 6-32 10-28L12-44L20-36L28-36L35-44L37-26C38-16 30-10 26-8L28 0Z",
        );
        disc(pen, 20, -25, 2, "#ffd257");
        disc(pen, 30, -25, 2, "#ffd257");
        pen.strokeStyle = "#2b2440";
        pen.lineWidth = 6;
        pen.lineCap = "round";
        pen.beginPath();
        pen.moveTo(-24, -5);
        pen.quadraticCurveTo(-48, -6 + Math.sin(now * 1.6) * 6, -46, -26 + Math.sin(now * 1.6 + 0.6) * 7);
        pen.stroke();
      });
    },
  },
];

const realty: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let street: HTMLCanvasElement;
  let at = { x: 0, y: 0, u: 1 };
  let clock = 0;
  let all = false;
  const lights = PLACES.map(() => new Spring(0, 60, 12));
  /** When each room last had somebody in it. */
  const seen = PLACES.map(() => -9);
  let stars: { x: number; y: number; r: number; phase: number }[] = [];

  function drawStreet() {
    const { w, h, scale, narrow, words } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, at.y), ["#1a1a5e", "#57348f", "#c2557f", "#ff9a62"]);
    pen.fillRect(0, 0, w, h);
    // The neighbors. On a wide screen they're farther off, over a hedge that's dark enough to read on.
    const { u } = at;
    const hedge = narrow ? at.y : words.y - h * 0.03;
    const far = narrow ? 1 : 0.6;
    let x = -40;
    while (x < w + 40) {
      const wide = roll.between(110, 190) * u * far;
      const high = roll.between(110, 210) * u * far;
      const color = roll.one(["#3a2466", "#432a70", "#33205c"]);
      block(pen, color, x, hedge - high, wide, high + 20);
      pen.beginPath();
      pen.moveTo(x - 9 * u * far, hedge - high + 1);
      pen.lineTo(x + wide / 2, hedge - high - roll.between(40, 90) * u * far);
      pen.lineTo(x + wide + 9 * u * far, hedge - high + 1);
      pen.fill();
      for (let i = 0; i < 4; i++) {
        if (roll() < 0.5) continue;
        const [across, up] = [0.18 + (i % 2) * 0.4, 0.8 - Math.floor(i / 2) * 0.42];
        block(pen, "#ffc65a", x + wide * across, hedge - high * up, wide * 0.2, high * 0.2);
      }
      x += wide + roll.between(8, 60) * u * far;
    }
    if (!narrow) {
      pen.fillStyle = "#231850";
      pen.fillRect(0, hedge, w, h - hedge);
      for (let x = 0; x < w + 40; x += 26 * u) disc(pen, x, hedge + 8 * u, roll.between(17, 30) * u, "#231850");
    }
    pen.fillStyle = "#171238";
    pen.fillRect(0, at.y, w, h);
    const { size } = letters;
    pen.fillStyle = "rgba(20,8,60,.35)";
    write(pen, letters, "fill", size * 0.02, size * 0.035);
    pen.fillStyle = "#fff0d2";
    write(pen, letters);
    street = canvas;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      const [, pen] = sheet(1, 1);
      if (narrow) {
        const u = Math.min((w * 0.9) / 640, (free.h * 0.56) / 560);
        at = { u, x: w / 2, y: words.y - h * 0.035 };
      } else {
        // Next to the words, unless those go all the way across.
        const beside = w - words.x - words.w - 24;
        const u = Math.min((h * 0.8) / 560, (w * 0.4) / 640, beside > 80 ? beside / (424 + 322) : Infinity);
        at = { u, x: w - 424 * u, y: h * 0.93 };
      }
      const box = narrow
        ? { ...free, y: free.y + 4, h: at.y - 560 * at.u - free.y - 12 }
        : { x: free.x, y: free.y + free.h * 0.04, w: at.x - 372 * at.u - free.x, h: free.h * 0.86 };
      letters = set(pen, name, { font, box, lines: narrow ? 3 : 4, leading: 1, largest: h * 0.26, align: "left" });
      drawStreet();
      stars = Array.from({ length: Math.round(w / 22) }, () => ({
        x: roll() * w,
        y: roll() ** 1.6 * h * 0.5,
        r: roll.between(0.7, 2),
        phase: roll() * TAU,
      }));
    },
    step({ now, dt, hand }) {
      clock = now;
      const [x, y] = [(hand.x - at.x) / at.u, (hand.y - at.y) / at.u];
      PLACES.forEach(({ box: [bx, by, bw, bh] }, i) => {
        if (x > bx && x < bx + bw && y > by && y < by + bh) seen[i] = clock;
        // Somebody's home from the start, and the lights come on one after the other.
        const early = clock > 0.5 + i * 0.22 && clock < 3.4 + i * 0.5;
        lights[i].to = all || early || clock - seen[i] < 2.6 ? 1 : 0;
        lights[i].step(dt);
      });
    },
    draw(pen) {
      const { w, h } = room;
      pen.drawImage(street, 0, 0, w, h);
      for (const { x, y, r, phase } of stars)
        disc(pen, x, y, r, `rgba(255,240,210,${0.35 + 0.45 * Math.sin(clock * 1.3 + phase) ** 2})`);
      put(pen, at.x, at.y, () => drawHouse(pen), { size: at.u });
    },
    tap(x, y) {
      const [hx, hy] = [(x - at.x) / at.u, (y - at.y) / at.u];
      PLACES.forEach(({ box: [bx, by, bw, bh] }, i) => {
        if (hx > bx && hx < bx + bw && hy > by && hy < by + bh) seen[i] = clock + 6;
      });
    },
    play() {
      all = !all;
      if (!all) seen.fill(-9);
      return all ? "Lights out" : "Turn on the lights";
    },
  };

  function drawHouse(pen: Pen) {
    // Light that falls on the lawn
    const glow = (lights[0].at + lights[1].at) / 2;
    pen.fillStyle = `rgba(255,190,90,${0.25 * clamp(glow)})`;
    pen.beginPath();
    pen.moveTo(-300, 0);
    pen.lineTo(300, 0);
    pen.lineTo(420, 60);
    pen.lineTo(-420, 60);
    pen.fill();
    // The shell: chimney, roof, walls, floors
    block(pen, "#a33c2c", 168, -520, 46, 130);
    block(pen, "#7d2a1f", 162, -528, 58, 14, 2);
    for (let i = 0; i < 4; i++) {
      const age = (clock * 0.32 + i / 4) % 1;
      disc(
        pen,
        191 + Math.sin(age * 5 + i) * 12 + age * 30,
        -540 - age * 110,
        8 + age * 20,
        `rgba(255,235,225,${0.34 * (1 - age)})`,
      );
    }
    fill(pen, "#2b1b4d", "M-352-330L0-552L352-330Z");
    block(pen, "#fff0d2", -312, -338, 624, 338);
    PLACES.forEach((place, i) => {
      const [x, y, w, h] = place.box;
      const on = smooth(lights[i].at);
      const attic = i === PLACES.length - 1;
      pen.save();
      pen.beginPath();
      if (attic) {
        pen.moveTo(-292, -346);
        pen.lineTo(0, -531);
        pen.lineTo(292, -346);
      } else pen.rect(x, y, w, h);
      pen.clip();
      const wide = attic ? 600 : w;
      const [left, top, high] = attic ? [-300, -540, 200] : [x, y, h];
      block(pen, place.wall, left, top, wide, high);
      pen.fillStyle = place.paper;
      for (let at_ = left; at_ < left + wide; at_ += 22) pen.fillRect(at_, top, 11, high);
      block(pen, "#8a5430", left, attic ? -346 - 8 : y + h - 7, wide, 9);
      put(pen, 0, attic ? -8 : 0, () => place.draw(pen, clock));
      // Dark until the light's on
      if (on < 0.99) {
        pen.fillStyle = `rgba(24,16,74,${0.8 * (1 - clamp(on))})`;
        pen.fillRect(left, top, wide, high);
      }
      if (on > 0.01) {
        const [lx, ly] = [left + wide * 0.5, top + high * 0.28];
        pen.fillStyle = blend(pen.createRadialGradient(lx, ly, 4, lx, ly, wide * 0.62), [
          `rgba(255,226,140,${0.42 * clamp(on)})`,
          "rgba(255,226,140,0)",
        ]);
        pen.fillRect(left, top, wide, high);
      }
      pen.restore();
    });
    // The roof's edge, over the attic
    pen.strokeStyle = "#e8432e";
    pen.lineWidth = 17;
    pen.lineJoin = "round";
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(-346, -328);
    pen.lineTo(0, -546);
    pen.lineTo(346, -328);
    pen.stroke();
    if (room.narrow) return;
    // A sign on the lawn
    put(pen, 338, 0, () => {
      block(pen, "#fff0d2", -4, -112, 8, 116, 2);
      block(pen, "#fff0d2", -4, -112, 62, 7, 2);
      block(pen, "#e8432e", 8, -98, 52, 40, 3);
      pen.fillStyle = "#ffffff";
      pen.font = font(20);
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText("SOLD", 34, -77);
      pen.textAlign = "left";
      pen.textBaseline = "alphabetic";
    });
  }
};

export default realty;
