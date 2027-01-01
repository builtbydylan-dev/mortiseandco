import { clamp } from "@/lib/ease";
import {
  blend,
  disc,
  fill,
  filled,
  patch,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  TAU,
  write,
  type Filled,
  type Lettering,
  type MakeScene,
  type Patch,
  type Room,
} from "./kit";

/* A postcard with a view in its letters. It tips toward the hand, and there's something written on the back. */

const inn: MakeScene = ({ name, font }) => {
  let room: Room;
  /** The name, on a card whose upper left corner is at 0, 0. */
  let letters: Lettering;
  let card = { x: 0, y: 0, w: 800, h: 460, u: 1 };
  let front: HTMLCanvasElement;
  /** The words over the name */
  let greeted: Patch;
  let throughLetters: Filled;
  let view: HTMLCanvasElement;
  let back: HTMLCanvasElement;
  let clock = 0;
  const tip = { x: new Spring(0, 60, 9), y: new Spring(0, 60, 9) };
  const turn = new Spring(1.4, 46, 8.6);
  let over = false;

  /** Mountains, a lake, an inn with its lights on. As wide as the card and a bit more. */
  function drawView() {
    const { w, h } = card;
    const [wide, high] = [w * 1.12, h * 1.08];
    const [canvas, pen] = sheet(wide, high, room.scale);
    const lake = high * 0.66;
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, lake), ["#1f6fd1", "#58b8ea", "#ffd9a0", "#ff9d6b"]);
    pen.fillRect(0, 0, wide, high);
    disc(pen, wide * 0.68, high * 0.34, high * 0.11, "#fff3c4");
    const u = high / 460;
    for (const [x, y, s] of [
      [0.14, 0.13, 1],
      [0.46, 0.09, 0.8],
      [0.9, 0.18, 1.1],
    ])
      put(
        pen,
        wide * x,
        high * y,
        () => fill(pen, "#ffffff", "M-90 20C-104-4-74-18-58-10C-50-44-6-46 6-20C22-38 58-26 56-4C84-10 98 12 84 20Z"),
        { size: s * u },
      );
    const range = (
      color: string,
      snow: string | undefined,
      base: number,
      tall: number,
      count: number,
      shift: number,
    ) => {
      for (let i = -1; i <= count; i++) {
        const x = ((i + shift) / count) * wide;
        const top = base - tall * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.3 + shift * 5)));
        const half = (wide / count) * 0.95;
        pen.fillStyle = color;
        pen.beginPath();
        pen.moveTo(x - half, base);
        pen.lineTo(x, top);
        pen.lineTo(x + half, base);
        pen.fill();
        if (!snow) continue;
        const cap = (base - top) * 0.34;
        const side = (half * cap) / (base - top);
        pen.fillStyle = snow;
        pen.beginPath();
        pen.moveTo(x, top);
        pen.lineTo(x + side, top + cap);
        for (let j = 1; j < 5; j++) pen.lineTo(x + side - (side * 2 * j) / 5, top + cap * (j % 2 ? 0.66 : 1.04));
        pen.lineTo(x - side, top + cap);
        pen.fill();
      }
    };
    range("#6c6fc0", "#ffffff", lake, high * 0.44, 5, 0.3);
    range("#3f4c9c", "#dfe8ff", lake, high * 0.3, 7, 0.75);
    range("#1f7a6a", undefined, lake, high * 0.13, 9, 0.2);
    // The lake, with the evening in it
    pen.fillStyle = blend(pen.createLinearGradient(0, lake, 0, high), ["#ffb67d", "#3aa0c9", "#14679e"]);
    pen.fillRect(0, lake, wide, high);
    pen.fillStyle = "rgba(255,246,214,.7)";
    for (let i = 0; i < 26; i++) {
      const y = lake + 3 + ((i * 37) % 100) * 0.01 * (high - lake);
      pen.fillRect(wide * (0.62 + (((i * 53) % 100) / 100) * 0.13) - i, y, (16 + ((i * 29) % 40)) * u, 2.4 * u);
    }
    // A shore with trees, and the inn on it
    pen.fillStyle = "#1c5a3a";
    pen.beginPath();
    pen.moveTo(0, high);
    pen.lineTo(0, lake - 4 * u);
    pen.bezierCurveTo(wide * 0.16, lake - 12 * u, wide * 0.36, lake + 6 * u, wide * 0.5, lake + 60 * u);
    pen.quadraticCurveTo(wide * 0.56, high * 0.86, wide * 0.6, high);
    pen.fill();
    pen.beginPath();
    pen.moveTo(wide, high);
    pen.lineTo(wide, lake + 10 * u);
    pen.quadraticCurveTo(wide * 0.9, lake + 26 * u, wide * 0.78, high);
    pen.fill();
    const pine = (x: number, y: number, s: number, color: string) =>
      put(
        pen,
        x,
        y,
        () => {
          pen.fillStyle = "#5a3418";
          pen.fillRect(-4, -14, 8, 16);
          fill(pen, color, "M0-124L22-84H12L32-50H18L42-10H-42L-18-50H-32L-12-84H-22Z");
        },
        { size: s * u },
      );
    for (let i = 0; i < 17; i++) {
      const x = (i / 16) * wide * 0.5;
      if (x > wide * 0.17 && x < wide * 0.33) continue;
      pine(x, lake + (10 + ((i * 31) % 30)) * u, 0.8 + ((i * 17) % 10) / 18, i % 2 ? "#0f4a30" : "#176b41");
    }
    for (let i = 0; i < 6; i++)
      pine(
        wide * (0.86 + i * 0.028),
        lake + (24 + ((i * 31) % 26)) * u,
        0.9 + ((i * 17) % 10) / 20,
        i % 2 ? "#0f4a30" : "#176b41",
      );
    put(
      pen,
      wide * 0.25,
      lake + 34 * u,
      () => {
        pen.fillStyle = "#8c3b1f";
        pen.fillRect(-74, -70, 148, 72);
        pen.fillRect(34, -138, 18, 50);
        fill(pen, "#3b1b2e", "M-90-66L-46-120H46L90-66Z");
        pen.fillStyle = "#ffd35c";
        for (const x of [-60, -30, 20, 48]) pen.fillRect(x, -50, 15, 21);
        for (const x of [-22, 8]) pen.fillRect(x, -98, 13, 15);
        pen.fillStyle = "#fff0d2";
        pen.fillRect(-8, -44, 20, 46);
      },
      { size: u * 1.05 },
    );
    view = canvas;
  }

  function drawFront() {
    const { w, h, u } = card;
    const { scale } = room;
    const { size } = letters;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = "#fffaf0";
    roundRect(pen, 0, 0, w, h, 10 * u);
    pen.fill();
    const edge = Math.max(8, 16 * u);
    pen.save();
    roundRect(pen, edge, edge, w - edge * 2, h - edge * 2, 5 * u);
    pen.clip();
    pen.fillStyle = "#ffc63b";
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = "#ff9f2e";
    for (let i = 0; i < 36; i += 2) {
      const [a, b] = [i, i + 1].map((n) => (n / 36) * TAU);
      const far = Math.hypot(w, h);
      pen.beginPath();
      pen.moveTo(w / 2, h * 0.94);
      pen.lineTo(w / 2 + Math.cos(a) * far, h * 0.94 + Math.sin(a) * far);
      pen.lineTo(w / 2 + Math.cos(b) * far, h * 0.94 + Math.sin(b) * far);
      pen.fill();
    }
    pen.restore();
    pen.lineJoin = "round";
    const deep = size * 0.13;
    for (const [color, extra] of [
      ["#5a0f1c", 0.012],
      ["#d3232f", 0],
    ] as const) {
      pen.fillStyle = pen.strokeStyle = color;
      pen.lineWidth = size * (0.11 + extra * 2);
      for (let i = deep + extra * size * 1.6; i > 0; i -= Math.max(1, size * 0.012)) {
        write(pen, letters, "stroke", i * 0.8, i);
      }
    }
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = size * 0.11;
    write(pen, letters, "stroke");
    front = canvas;

    // "Greetings from", on a slope over the first line
    const tall = greeting();
    greeted = patch({ x: 0, y: letters.box.y - tall * 2, w: w * 0.8, h: tall * 3 }, scale);
    const on = greeted.pen;
    on.font = font(greeting(), "lily");
    on.lineJoin = "round";
    on.textAlign = "left";
    put(
      on,
      edge + 26 * u,
      letters.box.y - greeting() * 0.12,
      () => {
        on.strokeStyle = "#d3232f";
        on.lineWidth = greeting() * 0.26;
        on.strokeText("Greetings from", 0, 0);
        on.fillStyle = "#ffffff";
        on.fillText("Greetings from", 0, 0);
      },
      { turn: -0.055 },
    );

    throughLetters = filled(letters, scale);
  }
  const greeting = () => Math.min(card.h * 0.17, card.w * 0.1);

  function drawBack() {
    const { w, h, u } = card;
    const [canvas, pen] = sheet(w, h, room.scale);
    pen.fillStyle = "#fff6e2";
    roundRect(pen, 0, 0, w, h, 10 * u);
    pen.fill();
    // On a card that stands up, the note goes over the address instead of beside it.
    const tall = h > w;
    const pad = w * (tall ? 0.08 : 0.055);
    pen.fillStyle = "#c9b591";
    if (tall) pen.fillRect(pad, h * 0.6, w - pad * 2, 2);
    else pen.fillRect(w * 0.56, h * 0.12, 2, h * 0.76);
    pen.fillStyle = "#2a3b7c";
    const text = tall ? w * 0.076 : Math.min(h * 0.098, w * 0.048);
    pen.font = font(text, "kalam");
    [
      "Dear you,",
      "the pancakes are worth the",
      "drive, and nobody has asked",
      "us to check our email.",
      "Stay an extra night.",
      "Love, us",
    ].forEach((line, i) =>
      pen.fillText(
        line,
        pad + (i === 5 ? w * 0.2 : 0),
        (tall ? h * 0.13 : h * 0.2) + i * text * 1.42,
        w * (tall ? 0.86 : 0.49),
      ),
    );
    // Who it's for: on the right, or under the note
    const to = tall
      ? { x: pad, y: h * 0.73, w: w * 0.42, step: h * 0.06, stamp: Math.min(h * 0.17, w * 0.22), top: h * 0.645 }
      : { x: w * 0.61, y: h * 0.56, w: w * 0.33, step: h * 0.1, stamp: Math.min(h * 0.32, w * 0.17), top: h * 0.08 };
    pen.fillStyle = "#c9b591";
    for (let i = 0; i < 4; i++) pen.fillRect(to.x, to.y + i * to.step, to.w, 2);
    pen.fillStyle = "#2a3b7c";
    pen.font = font(text * (tall ? 0.9 : 1.02), "kalam");
    pen.fillText("You, at home", to.x + to.w * 0.04, to.y - h * 0.01, to.w * 0.96);
    // A stamp with a pine on it, and the mark across it
    const s = to.stamp;
    const left = w - (tall ? pad : w * 0.055) - s * 0.84;
    put(pen, left, to.top, () => {
      pen.fillStyle = "#ffffff";
      pen.fillRect(0, 0, s * 0.84, s);
      for (let i = 0; i <= 8; i++) {
        for (const [x, y] of [
          [(i / 8) * s * 0.84, 0],
          [(i / 8) * s * 0.84, s],
          [0, (i / 8) * s],
          [s * 0.84, (i / 8) * s],
        ])
          disc(pen, x, y, s * 0.028, "#fff6e2");
      }
      pen.fillStyle = "#1c8a7a";
      pen.fillRect(s * 0.08, s * 0.08, s * 0.68, s * 0.84);
      disc(pen, s * 0.55, s * 0.3, s * 0.1, "#ffd35c");
      put(
        pen,
        s * 0.36,
        s * 0.8,
        () => fill(pen, "#fff6e2", "M0-124L22-84H12L32-50H18L42-10H-42L-18-50H-32L-12-84H-22Z"),
        { size: s * 0.0046 },
      );
    });
    pen.strokeStyle = "rgba(40,30,60,.55)";
    pen.lineWidth = Math.max(1.6, h * 0.005);
    for (const r of [0.44, 0.31]) {
      disc(pen, left - s * 0.56, to.top + s * 0.5, s * r);
      pen.stroke();
    }
    pen.beginPath();
    for (let i = 0; i < 4; i++) {
      const [x, y] = [left - s * 0.13, to.top + s * (0.28 + i * 0.14)];
      pen.moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        const over = x + j * s * 0.225;
        pen.quadraticCurveTo(over + s * 0.11, y + (j % 2 ? 1 : -1) * s * 0.06, over + s * 0.225, y);
      }
    }
    pen.stroke();
    back = canvas;
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      const high = words.y - h * 0.045 - free.y;
      const cw = Math.min(free.w * (narrow ? 1 : 0.94), high * 2.5);
      const ch = narrow ? Math.min(high * 0.96, cw * 1.36) : high * 0.98;
      card = { w: cw, h: ch, x: w / 2, y: free.y + high / 2, u: Math.min(cw / 1000, ch / 420) };
      const [, pen] = sheet(1, 1);
      const pad = cw * 0.06;
      const top = greeting() * 1.32 + ch * 0.05;
      letters = set(pen, name.toUpperCase(), {
        font,
        box: { x: pad, y: top, w: cw - pad * 2.3, h: ch - top - ch * 0.13 },
        lines: narrow ? 5 : 3,
        leading: 0.98,
        largest: ch * 0.6,
        sit: 0.4,
      });
      drawFront();
      drawView();
      drawBack();
    },
    step({ now, dt, hand }) {
      clock = now;
      tip.x.to = clamp((hand.x - card.x) / card.w, -0.7, 0.7);
      tip.y.to = clamp((hand.y - card.y) / card.h, -0.7, 0.7);
      tip.x.step(dt);
      tip.y.step(dt);
      turn.to = over ? 1 : 0;
      turn.step(dt);
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#17857f";
      pen.fillRect(0, 0, w, h);
      // Stripes, like an old suitcase
      pen.fillStyle = "#1b9089";
      const gap = Math.min(w, h) * 0.075;
      for (let x = 0; x < w; x += gap) pen.fillRect(x, 0, gap * 0.5, h);

      const angle = turn.at * Math.PI;
      const flat = Math.cos(angle);
      const { w: cw, h: ch } = card;
      const { at: tx } = tip.x;
      const { at: ty } = tip.y;
      const lean = -0.024 + Math.sin(clock * 0.7) * 0.004;
      const lift = 1 - Math.abs(flat);
      pen.save();
      pen.translate(card.x + 10 + tx * 14 + lift * 20, card.y + 18 + ty * 12 + lift * 46);
      pen.rotate(lean);
      pen.scale(Math.max(0.02, Math.abs(flat)), 1);
      pen.fillStyle = `rgba(2,50,50,${0.4 - lift * 0.2})`;
      roundRect(pen, -cw / 2, -ch / 2, cw, ch, 12 * card.u);
      pen.fill();
      pen.restore();

      pen.save();
      pen.translate(card.x + tx * 8, card.y + ty * 6 - lift * 24);
      pen.rotate(lean);
      // It can't really tip in here, so it slants a little.
      pen.transform(
        Math.max(0.02, Math.abs(flat)) * (1 - Math.abs(tx) * 0.02),
        tx * ty * 0.03,
        -tx * ty * 0.03,
        1 - Math.abs(ty) * 0.03,
        0,
        0,
      );
      pen.translate(-cw / 2, -ch / 2);
      if (flat > 0) {
        pen.drawImage(front, 0, 0, cw, ch);
        throughLetters(pen, (on) =>
          on.drawImage(view, -cw * 0.06 - tx * cw * 0.075, -ch * 0.04 - ty * ch * 0.05, cw * 1.12, ch * 1.08),
        );
        greeted.lay(pen);
      } else {
        pen.drawImage(back, 0, 0, cw, ch);
      }
      // Light that slides over it
      const at = clamp(0.5 - tx * 0.9 + lift * 0.4);
      pen.fillStyle = blend(pen.createLinearGradient(0, 0, cw, ch * 0.5), [
        [clamp(at - 0.2), "rgba(255,255,255,0)"],
        [at, "rgba(255,255,255,.2)"],
        [clamp(at + 0.2), "rgba(255,255,255,0)"],
      ]);
      roundRect(pen, 0, 0, cw, ch, 10 * card.u);
      pen.fill();
      pen.restore();
    },
    tap(x, y) {
      tip.x.speed += (x < card.x ? 1 : -1) * 3;
      tip.y.speed += (y < card.y ? 1 : -1) * 3;
    },
    play() {
      over = !over;
      turn.speed += (over ? 1 : -1) * 2;
      return over ? "Turn it back" : "Turn it over";
    },
  };
};

export default inn;
