import { clamp, smooth } from "@/lib/ease";
import {
  around,
  blend,
  dice,
  disc,
  fill,
  filled,
  patch,
  put,
  roundRect,
  set,
  sheet,
  soften,
  Spring,
  TAU,
  write,
  type Filled,
  type Lettering,
  type MakeScene,
  type Patch,
  type Pen,
  type Room,
} from "./kit";

/* A shop window with the name on it in gold leaf. The light on the gold goes with the hand, and so does the cat. */

const CREAM = "#fff3da";

/** What its woodwork is painted: the front, the edges that catch light, the sides, and the shadow over the awning. */
type Paint = { front: string; edge: string; side: string; deep: string };

/** It opens after this many seconds. */
export const shopWindow = (
  { name, font }: Parameters<MakeScene>[0],
  { paint, opens = 0 }: { paint: Paint; opens?: number },
): ReturnType<MakeScene> => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  /** The shop by day and by night, seen through the glass */
  let inside: Patch;
  let dark: Patch;
  /** The shade and the edges the gold is on */
  let under: Patch;
  let inGold: Filled;
  let glass = { x: 0, y: 0, w: 0, h: 0 };
  let awning = { y: 0, h: 60, count: 20 };
  let u = 1;
  let clock = 0;
  let hand = { x: 0, y: 0 };
  let open = true;
  const lights = new Spring(0, 30, 9);
  const flip = new Spring(1, 60, 7);
  const swing = new Spring(0.25, 30, 1.6);
  const gaze = new Spring(0, 40, 9);
  let walkers: { x: number; speed: number; size: number; which: number }[] = [];

  /** What's behind the glass, a little out of focus */
  function drawInside() {
    const { w, h } = room;
    const { y, h: gh } = glass;
    const [sharp, pen] = sheet(w, h, 0.7);
    pen.fillStyle = blend(pen.createLinearGradient(0, y, 0, y + gh), ["#7a3a14", "#c26a25", "#8a4317"]);
    pen.fillRect(0, y, w, gh);
    // Shelves of all sorts of things
    const colors = ["#e8432e", "#f4b63f", "#2f8f83", "#fff0d2", "#35589f", "#d86a8a", "#5a2a12"];
    const rows = 3;
    for (let row = 0; row < rows; row++) {
      const floor = y + gh * (0.36 + row * 0.27);
      let x = -10;
      while (x < w) {
        const [wide, tall] = [roll.between(16, 46) * u, roll.between(28, gh / u / rows / 1.25) * u];
        pen.fillStyle = roll.one(colors);
        const what = roll();
        if (what < 0.3) {
          roundRect(pen, x, floor - tall, wide, tall, wide * 0.24);
          pen.fill();
          pen.fillRect(x + wide * 0.26, floor - tall - 7 * u, wide * 0.48, 9 * u);
        } else if (what < 0.62) {
          for (let i = 0; i < 4; i++) {
            pen.fillStyle = roll.one(colors);
            pen.fillRect(x + i * wide * 0.25, floor - tall * roll.between(0.7, 1), wide * 0.23, tall);
          }
        } else if (what < 0.8) {
          disc(pen, x + wide / 2, floor - wide / 2, wide / 2, roll.one(colors));
        } else {
          pen.fillStyle = "#d8793a";
          pen.fillRect(x + wide * 0.2, floor - wide * 0.5, wide * 0.6, wide * 0.5);
          for (let i = 0; i < 6; i++) {
            put(
              pen,
              x + wide / 2,
              floor - wide * 0.45,
              () => fill(pen, "#3d8a4a", "M0 0C-8-14-8-34 0-46C8-34 8-14 0 0Z"),
              { turn: (i - 2.5) * 0.42, size: u },
            );
          }
        }
        x += wide + roll.between(4, 22) * u;
      }
      pen.fillStyle = "#4d220c";
      pen.fillRect(0, floor, w, 9 * u);
    }
    inside = patch(glass, 0.7);
    const on = inside.pen;
    on.drawImage(soften(sharp, 1, 2), 0, 0, w, h);
    // Lamps, in focus enough to count
    const count = Math.max(2, Math.round(w / (330 * u)));
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count) * w;
      const ly = y + gh * 0.3;
      on.fillStyle = "rgba(40,16,4,.7)";
      on.fillRect(x - 1.5, y, 3, gh * 0.2);
      on.fillStyle = blend(on.createRadialGradient(x, ly, 4, x, ly, 230 * u), [
        "rgba(255,226,150,.75)",
        "rgba(255,196,96,.22)",
        "rgba(255,190,90,0)",
      ]);
      on.fillRect(x - 240 * u, y, 480 * u, gh);
      put(
        on,
        x,
        y + gh * 0.2,
        () => {
          fill(on, "#1b1410", "M-9 0H9L12 12C36 18 46 34 48 46H-48C-46 34-36 18-12 12Z");
          disc(on, 0, 48, 13, "#fff6d8");
        },
        { size: u },
      );
    }

    dark = patch(glass, 0.7);
    const off = dark.pen;
    inside.lay(off);
    off.fillStyle = "rgba(6,20,44,.86)";
    off.fillRect(0, 0, w, h);
    off.fillStyle = blend(off.createLinearGradient(0, y, 0, y + gh), ["rgba(70,110,180,.28)", "rgba(70,110,180,0)"]);
    off.fillRect(0, 0, w, h);
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words, scale } = room;
      u = Math.min(1.2, Math.max(0.55, Math.min(w, h) / 820));
      const count = Math.round(w / (narrow ? 34 : 62) / 2) * 2 + 1;
      awning = { y: free.y - 2, h: Math.min(h * 0.12, narrow ? 74 : 96), count };
      const bottom = words.y - h * 0.05;
      glass = { x: 0, y: free.y, w, h: bottom - free.y };
      const [, pen] = sheet(1, 1);
      const top = awning.y + awning.h * 1.36;
      const box = {
        x: free.x + w * 0.012,
        y: top + h * 0.018,
        w: free.w - w * 0.024,
        h: bottom - top - (narrow ? 130 : 124) * u, // the cat fits in under it
      };
      letters = set(pen, name, {
        font,
        box,
        lines: narrow ? 4 : 3,
        leading: 1,
        largest: h * 0.34,
        sit: narrow ? 0.4 : 0.35,
      });
      const { size } = letters;

      // The way sign painters do it: a shade to one side, a dark edge, and a thin line of gold around that
      under = patch(around(letters, 0.12), scale);
      const on = under.pen;
      on.lineJoin = "round";
      on.strokeStyle = on.fillStyle = "rgba(20,6,0,.8)";
      on.lineWidth = size * 0.05;
      for (let i = size * 0.075; i > 0; i -= Math.max(1, size * 0.01)) write(on, letters, "stroke", -i, i);
      on.strokeStyle = "#f3c559";
      on.lineWidth = size * 0.062;
      write(on, letters, "stroke");
      on.strokeStyle = "#2a0d02";
      on.lineWidth = size * 0.036;
      write(on, letters, "stroke");
      inGold = filled(letters, scale);
      drawInside();
      walkers = [0, 1, 2].map((which) => ({
        which,
        x: roll() * w,
        speed: (which % 2 ? -1 : 1) * roll.between(46, 92) * u,
        size: u * roll.between(0.9, 1.15),
      }));
    },
    step({ now, dt, hand: at }) {
      clock = now;
      hand = at;
      const isOpen = open && now >= opens;
      lights.to = isOpen ? 1 : 0;
      lights.step(dt);
      flip.to = isOpen ? 0 : 1;
      flip.step(dt);
      const sign = signAt();
      const near = Math.exp(-((at.x - sign.x) ** 2 + (at.y - sign.y - 40 * u) ** 2) / (120 * u) ** 2);
      swing.speed -= near * clamp(at.vx / 300, -4, 4) * dt * 12;
      swing.step(dt);
      gaze.to = clamp((at.x - catAt().x) / (room.w * 0.3), -1, 1);
      gaze.step(dt);
      for (const it of walkers) {
        it.x += it.speed * dt;
        if (it.x > room.w + 160 || it.x < -160) it.x = it.speed > 0 ? -150 : room.w + 150;
      }
    },
    draw(pen) {
      const { w, h } = room;
      const { size, box } = letters;
      const on = clamp(lights.at);
      pen.fillStyle = paint.front;
      pen.fillRect(0, 0, w, h);
      if (on < 1) dark.lay(pen);
      pen.globalAlpha = smooth(on);
      if (on > 0) inside.lay(pen);
      pen.globalAlpha = 1;

      drawShelf(pen);

      // The street, in the glass
      pen.save();
      pen.beginPath();
      pen.rect(glass.x, glass.y, glass.w, glass.h);
      pen.clip();
      for (const walker of walkers) drawWalker(pen, walker);
      const slide = (hand.x / w - 0.5) * w * -0.16;
      pen.fillStyle = "rgba(255,255,255,.1)";
      for (const [x, wide] of [
        [0.1, 0.13],
        [0.26, 0.03],
        [0.66, 0.17],
        [0.88, 0.04],
      ]) {
        pen.beginPath();
        pen.moveTo(x * w + slide + glass.h * 0.5, glass.y);
        pen.lineTo((x + wide) * w + slide + glass.h * 0.5, glass.y);
        pen.lineTo((x + wide) * w + slide, glass.y + glass.h);
        pen.lineTo(x * w + slide, glass.y + glass.h);
        pen.fill();
      }
      pen.restore();

      // Gold leaf: bands of light and dark that move when you do
      under.lay(pen);
      const reach = Math.max(w * 0.5, 420);
      const gx = hand.x + Math.sin(clock * 0.5) * 30;
      const leaf = Math.max(26, size * 0.3);
      inGold(pen, (on) => {
        const gold = on.createLinearGradient(gx - reach, box.y, gx + reach, box.y + box.h);
        on.fillStyle = blend(gold, [
          "#b87717",
          "#f3c559",
          "#d1922a",
          "#ffe08a",
          "#fffbe0",
          "#ffd86f",
          "#c98820",
          "#f6cc63",
          "#a96a12",
        ]);
        on.fillRect(0, 0, w, h);
        // Leaf comes in squares, and you can just tell.
        on.fillStyle = "rgba(120,60,0,.16)";
        for (let x = box.x - (box.x % leaf); x < box.x + box.w; x += leaf) on.fillRect(x, 0, 1, h);
        for (let y = box.y; y < box.y + box.h; y += leaf) on.fillRect(0, y, w, 1);
      });

      drawSill(pen);
      drawAwning(pen);
    },
    tap(x, y) {
      const sign = signAt();
      if (Math.hypot(x - sign.x, y - sign.y - 40 * u) < 90 * u) return void turnSign();
      swing.speed += x > sign.x ? -3 : 3;
    },
    play() {
      turnSign();
      return "Flip the sign";
    },
  };

  function turnSign() {
    open = !open;
    swing.speed += 2.4;
  }

  function signAt() {
    const bottom = glass.y + glass.h;
    return room.narrow
      ? { x: room.w - 74, y: bottom - 122 * u }
      : { x: room.w - room.free.x - 92 * u, y: bottom - 118 * u };
  }
  function catAt() {
    return { x: room.narrow ? 66 : room.free.x + 86 * u, y: glass.y + glass.h - 2 };
  }

  function drawWalker(pen: Pen, { x, speed, size, which }: { x: number; speed: number; size: number; which: number }) {
    const step = Math.sin(clock * 5 + which);
    put(
      pen,
      x,
      glass.y + glass.h + 30 * u + Math.abs(step) * -4,
      () => {
        pen.fillStyle = pen.strokeStyle = "rgba(4,18,30,.2)";
        disc(pen, 0, -268, 27, "rgba(4,18,30,.2)");
        roundRect(pen, -34, -234, 68, 130, 26);
        pen.fill();
        pen.lineWidth = 24;
        pen.lineCap = "round";
        pen.beginPath();
        pen.moveTo(-6, -116);
        pen.lineTo(-6 + step * 34, 0);
        pen.moveTo(6, -116);
        pen.lineTo(6 - step * 34, 0);
        pen.stroke();
        if (which === 1) {
          // An umbrella
          pen.beginPath();
          pen.arc(16, -300, 84, Math.PI, TAU);
          pen.fill();
        }
      },
      { size, wide: size * Math.sign(speed) },
    );
  }

  function drawAwning(pen: Pen) {
    const { w } = room;
    const { y, h, count } = awning;
    const each = w / count;
    const drop = h * 0.36;
    pen.fillStyle = "rgba(6,14,10,.36)";
    pen.fillRect(0, y + h, w, drop * 1.3);
    for (let i = 0; i < count; i++) {
      const x = i * each;
      const flutter =
        Math.sin(clock * 1.9 + i * 0.7) * 2.4 +
        Math.exp(-(((hand.x - x) / 150) ** 2) - ((hand.y - y - h) / 120) ** 2) * -9;
      const [top, low] = i % 2 ? [CREAM, "#e5d2ac"] : ["#d2392a", "#a82318"];
      pen.fillStyle = blend(pen.createLinearGradient(0, y, 0, y + h), [low, top]);
      pen.fillRect(x, y, each + 0.7, h);
      pen.fillStyle = top;
      pen.beginPath();
      pen.moveTo(x, y + h - 0.5);
      pen.lineTo(x + each + 0.7, y + h - 0.5);
      pen.lineTo(x + each + 0.7, y + h + drop * 0.45 + flutter * 0.5);
      pen.quadraticCurveTo(x + each / 2, y + h + drop * 1.35 + flutter, x, y + h + drop * 0.45 + flutter * 0.5);
      pen.fill();
    }
    pen.fillStyle = "rgba(60,10,0,.2)";
    pen.fillRect(0, y + h - 2, w, 3);
    pen.fillStyle = paint.deep;
    pen.fillRect(0, y - 5, w, 7);
  }

  /** Plants, and the cat. They're inside, behind the letters on the glass. */
  function drawShelf(pen: Pen) {
    const { w, narrow } = room;
    const bottom = glass.y + glass.h;
    const pots: [number, number, number][] = narrow
      ? [
          [0.42, 0.8, 0],
          [0.56, 0.62, 1],
        ]
      : [
          [0.185, 0.72, 0],
          [0.225, 0.56, 1],
          [0.77, 0.6, 1],
          [0.805, 0.76, 0],
        ];
    for (const [x, s, kind] of pots) {
      put(
        pen,
        w * x,
        bottom,
        () => {
          for (let i = 0; i < 9; i++) {
            const lean = (i - 4) * (kind ? 0.3 : 0.2) + Math.sin(clock * 0.9 + i) * 0.02;
            put(
              pen,
              0,
              -36,
              () =>
                fill(
                  pen,
                  i % 2 ? "#2f8a4c" : "#1f6b3a",
                  kind ? "M0 0C-14-18-15-38 0-54C15-38 14-18 0 0Z" : "M0 0C-8-26-7-64 0-86C7-64 8-26 0 0Z",
                ),
              { turn: lean },
            );
          }
          fill(pen, kind ? CREAM : "#c4552c", "M-24-42H24L18 0H-18Z");
          pen.fillStyle = "rgba(0,0,0,.14)";
          pen.fillRect(-24, -42, 48, 8);
        },
        { size: s * u },
      );
    }
    const cat = catAt();
    put(pen, cat.x, cat.y, () => drawCat(pen), { size: u * 0.72 });
  }

  function drawSill(pen: Pen) {
    const { w, h, narrow } = room;
    const bottom = glass.y + glass.h;

    // The sign on its chain
    const sign = signAt();
    put(
      pen,
      sign.x,
      sign.y,
      () => {
        pen.strokeStyle = "#e6c06a";
        pen.lineWidth = 2.6;
        pen.beginPath();
        pen.moveTo(-48, 34);
        pen.lineTo(0, 0);
        pen.lineTo(48, 34);
        pen.stroke();
        disc(pen, 0, 0, 4.5, "#e6c06a");
        const face = Math.cos(flip.at * Math.PI);
        put(
          pen,
          0,
          58,
          () => {
            const says = face > 0;
            pen.fillStyle = "rgba(10,4,0,.4)";
            roundRect(pen, -65, -23, 136, 56, 7);
            pen.fill();
            pen.fillStyle = says ? "#d2392a" : "#13294d";
            roundRect(pen, -68, -27, 136, 54, 7);
            pen.fill();
            pen.strokeStyle = CREAM;
            pen.lineWidth = 2.4;
            roundRect(pen, -62, -21, 124, 42, 4);
            pen.stroke();
            pen.fillStyle = CREAM;
            pen.font = font(29);
            pen.textAlign = "center";
            pen.textBaseline = "middle";
            pen.fillText(says ? "OPEN" : "CLOSED", 0, 2.4, 108);
            pen.textAlign = "left";
            pen.textBaseline = "alphabetic";
          },
          { wide: Math.max(0.03, Math.abs(face)) },
        );
      },
      { turn: swing.at, size: u },
    );

    // The frame, and the panels under it that the words are on
    pen.fillStyle = paint.front;
    pen.fillRect(0, bottom, w, h - bottom);
    pen.fillStyle = paint.edge;
    pen.fillRect(0, bottom, w, Math.max(8, 13 * u));
    pen.fillStyle = "#e6c06a";
    pen.fillRect(0, bottom + Math.max(8, 13 * u), w, 2.4);
    pen.fillStyle = paint.front;
    pen.fillRect(0, 0, w, awning.y);
    pen.fillStyle = paint.side;
    const side = narrow ? 7 : room.free.x * 0.42;
    pen.fillRect(0, awning.y, side, bottom - awning.y);
    pen.fillRect(w - side, awning.y, side, bottom - awning.y);
    if (!narrow) pen.fillStyle = paint.edge;
    if (!narrow) for (const x of [side - 5, w - side]) pen.fillRect(x, awning.y, 5, bottom - awning.y);
  }

  /** Sits on 0, 0 with its back half turned, and looks at the hand. */
  function drawCat(pen: Pen) {
    const [fur, light] = ["#f08c2e", "#ffc078"];
    pen.strokeStyle = fur;
    pen.lineWidth = 15;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(38, -10);
    pen.bezierCurveTo(78, -6, 84 + Math.sin(clock * 1.7) * 8, -44, 66 + Math.sin(clock * 1.7 + 0.5) * 12, -58);
    pen.stroke();
    fill(pen, fur, "M-44 0C-54-52-38-104 0-108C38-104 56-52 48 0Z");
    fill(pen, "#d8701a", "M30-74C38-70 44-62 46-54L30-56ZM38-46C44-42 48-36 49-28L34-32Z");
    fill(pen, light, "M-24 0C-30-34-22-70 0-74C20-70 26-34 20 0Z");
    for (const x of [-17, 13]) {
      pen.fillStyle = light;
      roundRect(pen, x - 11, -14, 24, 15, 7);
      pen.fill();
    }
    const look = gaze.at;
    put(
      pen,
      look * 9,
      -122,
      () => {
        fill(pen, fur, "M-42-18L-37-54L-13-37H13L37-54L42-18C50 14 24 30 0 30S-50 14-42-18Z");
        fill(pen, "#ffb3a0", "M-34-40L-32-25L-22-31ZM34-40L32-25L22-31Z");
        put(pen, look * 5, 0, () => {
          fill(pen, light, "M-20 10C-20-2-8 0 0 4C8 0 20-2 20 10C20 24 8 27 0 27S-20 24-20 10Z");
          const blink = Math.sin(clock * 0.8) > 0.985 ? 0.12 : 1;
          for (const side of [-1, 1]) {
            pen.fillStyle = "#fff8d8";
            pen.beginPath();
            pen.ellipse(side * 18, -8, 10, 11 * blink, 0, 0, TAU);
            pen.fill();
            pen.fillStyle = "#1b1410";
            pen.beginPath();
            pen.ellipse(side * 18 + look * 4.4, -8, 4.4, 8.6 * blink, 0, 0, TAU);
            pen.fill();
          }
          fill(pen, "#c9442f", "M-6 4H6L0 11Z");
          pen.strokeStyle = "#7a3208";
          pen.lineWidth = 2.4;
          pen.beginPath();
          pen.moveTo(0, 11);
          pen.quadraticCurveTo(-3, 18, -9, 16);
          pen.moveTo(0, 11);
          pen.quadraticCurveTo(3, 18, 9, 16);
          pen.stroke();
        });
        pen.fillStyle = "#d8701a";
        for (const x of [-11, -2.5, 6]) pen.fillRect(x, -38, 5, 13);
      },
      { turn: look * 0.07 },
    );
  }
};

const other: MakeScene = (shop) =>
  shopWindow(shop, { paint: { front: "#0d4435", edge: "#17644f", side: "#0a382b", deep: "#07291f" } });

export default other;
