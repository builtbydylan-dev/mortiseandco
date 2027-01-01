import { clamp, smooth } from "@/lib/ease";
import {
  aside,
  blend,
  dice,
  disc,
  put,
  roundRect,
  set,
  sheet,
  soften,
  sweep,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Point,
  type Room,
} from "./kit";

/* A soapy window. The hand has the squeegee, and the name is behind the suds. */

const PASS = 0.7;

type Bubble = { x: number; y: number; r: number; speed: number; phase: number };

const cleaning: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let clean: HTMLCanvasElement;
  /** The suds all over, the suds that come back (not on the name), and what's on the glass now. */
  let suds: HTMLCanvasElement;
  let rest: HTMLCanvasElement;
  let glass: HTMLCanvasElement;
  let wipe: Pen;
  let blade = 100;
  let route: ReturnType<typeof sweep>;
  let clock = 0;
  let start = 0.35;
  let soaped = 0;
  const tool = { x: -400, y: 0, turn: 0 };
  let edge: [Point, Point] | undefined;
  let drips: { x: number; y: number; speed: number; r: number; until: number }[] = [];
  let bubbles: Bubble[] = [];
  let pops: { x: number; y: number; r: number; age: number }[] = [];
  let hand = { x: 0, y: 0 };

  function lather() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = "rgba(255,255,255,.94)";
    pen.fillRect(0, 0, w, h);
    const unit = Math.min(w, h) / 100;
    for (let i = 0; i < (w * h) / 700; i++) {
      const r = unit * (0.5 + roll() ** 3 * 5.2);
      const [x, y] = [roll() * w, roll() * h];
      const foam = pen.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      disc(pen, x, y, r, r > unit * 1.8 ? blend(foam, ["#ffffff", "#ffffff", "#d3eefa"]) : "rgba(255,255,255,.72)");
      pen.strokeStyle = roll() < 0.3 ? "#9ad4ef" : "#c4e6f5";
      pen.lineWidth = Math.max(0.8, r * 0.07);
      pen.stroke();
      if (r < unit * 1.4) continue;
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = r * 0.14;
      pen.beginPath();
      pen.arc(x, y, r * 0.7, Math.PI * 1.05, Math.PI * 1.45);
      pen.stroke();
    }
    suds = canvas;

    // Less and less toward the name
    const [kept, on] = sheet(w, h, scale);
    on.drawImage(suds, 0, 0, w, h);
    const [hole, cut] = sheet(w, h, 0.25);
    const { box, size } = letters;
    const pad = size * 0.24;
    roundRect(cut, box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2, size * 0.3);
    cut.fill();
    on.globalCompositeOperation = "destination-out";
    on.drawImage(soften(hole, 1, Math.max(3, size * 0.03)), 0, 0, w, h);
    rest = kept;
    [glass, wipe] = sheet(w, h, scale * 0.75);
    wipe.drawImage(suds, 0, 0, w, h);
  }

  function view() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, w * 0.3, h), ["#7fdcff", "#c3f1ff", "#e9fbff"]);
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = "#1238d6";
    write(pen, letters);
    clean = canvas;
  }

  const newBubble = (y = room.h + 80): Bubble => ({
    x: roll() * room.w,
    y,
    r: Math.min(room.w, room.h) * roll.between(0.018, 0.062),
    speed: roll.between(22, 58),
    phase: roll() * TAU,
  });

  return {
    busy: () => clock < start || !!route(clock - start),
    rest() {
      const { x, y } = aside(room);
      return { x: x + room.w * 0.09, y }; // its handle is at the left
    },
    fit(next) {
      room = next;
      const { free, narrow, h, w } = room;
      const [, pen] = sheet(1, 1);
      const box = { ...free, y: free.y + free.h * 0.06, h: free.h * 0.84 };
      letters = set(pen, name, { font, box, lines: narrow ? 5 : 3, leading: 1, largest: h * 0.4 });
      blade = Math.min(210, Math.min(w, h) * 0.27);
      route = sweep(letters.box, blade, PASS);
      view();
      lather();
      bubbles = Array.from({ length: narrow ? 8 : 13 }, () => newBubble(roll() * h));
      edge = undefined;
      start = clock + 0.35;
    },
    step({ now, dt, hand: at }) {
      clock = now;
      hand = at;
      const pass = route(clock - start);
      const before = { ...tool };
      if (pass) {
        Object.assign(tool, { x: pass.x, y: pass.y });
        tool.turn += ((pass.way > 0 ? 0 : Math.PI) - tool.turn) * Math.min(1, dt * 20);
      } else if (clock > start) {
        const quick = 1 - Math.exp(-dt * 16);
        tool.x += (at.x - tool.x) * quick;
        tool.y += (at.y - tool.y) * quick;
        const pace = Math.hypot(at.vx, at.vy);
        let off = Math.atan2(at.vy, at.vx) - tool.turn;
        off -= Math.round(off / TAU) * TAU;
        // A squeegee pulls either way, so it never turns further than it has to.
        if (Math.abs(off) > Math.PI / 2) off -= Math.sign(off) * Math.PI;
        if (pace > 60) tool.turn += off * Math.min(1, dt * 7);
      }
      pull(Math.hypot(tool.x - before.x, tool.y - before.y));

      for (const drip of drips) {
        drip.speed += (roll.between(20, 260) - drip.speed) * dt * 2;
        const from = drip.y;
        drip.y += drip.speed * dt;
        wipe.globalCompositeOperation = "destination-out";
        wipe.fillRect(drip.x - drip.r * 0.6, from, drip.r * 1.2, drip.y - from + 1);
        wipe.globalCompositeOperation = "source-over";
      }
      drips = drips.filter(({ y, until }) => y < until);

      soaped += dt;
      if (soaped > 0.3 && !pass) {
        soaped = 0;
        wipe.globalAlpha = 0.07;
        wipe.drawImage(rest, 0, 0, room.w, room.h);
        wipe.globalAlpha = 1;
      }
      for (const bubble of bubbles) {
        bubble.y -= bubble.speed * dt;
        bubble.x += Math.sin(clock * 0.9 + bubble.phase) * 16 * dt;
        // A breath of air when the hand goes by
        const near = Math.exp(-((bubble.x - at.x) ** 2 + (bubble.y - at.y) ** 2) / 26000);
        bubble.x += at.vx * near * dt * 0.35;
        bubble.y += at.vy * near * dt * 0.35;
        if (bubble.y < -bubble.r * 2) Object.assign(bubble, newBubble());
      }
      for (const pop of pops) pop.age += dt;
      pops = pops.filter(({ age }) => age < 0.4);
    },
    draw(pen) {
      const { w, h } = room;
      pen.drawImage(clean, 0, 0, w, h);
      // The light slides over clean glass.
      const slide = (hand.x / w - 0.5) * w * 0.22;
      pen.fillStyle = "rgba(255,255,255,.28)";
      for (const [x, wide] of [
        [0.16, 0.1],
        [0.29, 0.03],
        [0.7, 0.14],
      ]) {
        pen.beginPath();
        pen.moveTo(x * w + slide + h * 0.36, 0);
        pen.lineTo((x + wide) * w + slide + h * 0.36, 0);
        pen.lineTo((x + wide) * w + slide - h * 0.36, h);
        pen.lineTo(x * w + slide - h * 0.36, h);
        pen.fill();
      }
      pen.drawImage(glass, 0, 0, w, h);
      for (const { x, y, r } of drips) {
        pen.fillStyle = "rgba(94,196,240,.9)";
        pen.beginPath();
        pen.ellipse(x, y, r, r * 1.6, 0, 0, TAU);
        pen.fill();
        disc(pen, x - r * 0.3, y - r * 0.4, r * 0.3, "#fff");
      }
      put(pen, tool.x, tool.y, () => drawTool(pen), { turn: tool.turn, size: blade / 200 });
      for (const bubble of bubbles) drawBubble(pen, bubble);
      for (const { x, y, r, age } of pops) {
        pen.strokeStyle = `rgba(70,170,230,${1 - age / 0.4})`;
        pen.lineWidth = 3;
        pen.beginPath();
        for (let i = 0; i < 9; i++) {
          const angle = (i / 9) * TAU;
          const [from, to] = [r * (0.9 + age * 1.4), r * (1.15 + age * 2)];
          pen.moveTo(x + Math.cos(angle) * from, y + Math.sin(angle) * from);
          pen.lineTo(x + Math.cos(angle) * to, y + Math.sin(angle) * to);
        }
        pen.stroke();
      }
    },
    tap(x, y) {
      for (const bubble of bubbles) {
        if (Math.hypot(bubble.x - x, bubble.y - y) > bubble.r * 1.4) continue;
        pops.push({ x: bubble.x, y: bubble.y, r: bubble.r, age: 0 });
        Object.assign(bubble, newBubble());
      }
    },
    play() {
      wipe.drawImage(suds, 0, 0, room.w, room.h);
      drips = [];
      edge = undefined;
      start = clock + 0.4;
      for (let i = 0; i < 4; i++) bubbles[i] = { ...newBubble(), y: room.h * roll.between(0.5, 1) };
    },
  };

  /** Wipes what's between where the blade was and where it is. */
  function pull(moved: number) {
    const [dx, dy] = [(-Math.sin(tool.turn) * blade) / 2, (Math.cos(tool.turn) * blade) / 2];
    const next: [Point, Point] = [
      { x: tool.x + dx, y: tool.y + dy },
      { x: tool.x - dx, y: tool.y - dy },
    ];
    if (edge && moved > 0.3 && moved < blade * 3) {
      wipe.globalCompositeOperation = "destination-out";
      wipe.fillStyle = "#000";
      wipe.lineWidth = 3;
      wipe.lineJoin = "round";
      wipe.beginPath();
      for (const { x, y } of [edge[0], edge[1], next[1], next[0]]) wipe.lineTo(x, y);
      wipe.closePath();
      wipe.fill();
      wipe.stroke();
      wipe.globalCompositeOperation = "source-over";
      if (drips.length < 16 && roll() < moved / 260) {
        const low = next[0].y > next[1].y ? next[0] : next[1];
        const y = low.y + 4;
        drips.push({ x: low.x, y, speed: 60, r: roll.between(2.4, 4.6), until: y + roll.between(40, 260) });
      }
    }
    edge = next;
  }

  /** The blade stands upright at 0, 200 long, and its handle points back the way it came: to the left. */
  function drawTool(pen: Pen) {
    const block = (color: string | CanvasGradient, x: number, y: number, w: number, h: number, r: number) => {
      pen.fillStyle = color;
      roundRect(pen, x, y, w, h, r);
      pen.fill();
    };
    block("rgba(10,50,120,.18)", -18, -92, 24, 200, 8);
    block("rgba(10,50,120,.18)", -196, -6, 176, 26, 13);
    block("#ff5a36", -200, -14, 128, 28, 14);
    block("#ff8a6c", -192, -9, 108, 7, 3.5);
    block(blend(pen.createLinearGradient(0, -9, 0, 9), ["#ffffff", "#aab6c4"]), -80, -8, 64, 16, 4);
    block(blend(pen.createLinearGradient(-22, 0, -4, 0), ["#8f9dae", "#f3f6f9", "#a5b1bf"]), -22, -100, 18, 200, 5);
    block("#1c2333", -5, -100, 8, 200, 3);
    block("#3b465e", -34, -20, 18, 40, 6);
  }

  function drawBubble(pen: Pen, { x, y, r, phase }: Bubble) {
    const wobble = 1 + Math.sin(clock * 2.4 + phase) * 0.03;
    put(
      pen,
      x,
      y,
      () => {
        disc(pen, 0, 0, r, "rgba(255,255,255,.2)");
        pen.lineWidth = Math.max(1.6, r * 0.07);
        for (const [color, from, to] of [
          ["#ff9ad0", 0, 1.7],
          ["#ffe07a", 1.5, 3.1],
          ["#6fd8ff", 2.9, 4.8],
          ["#b59bff", 4.6, TAU],
        ] as const) {
          pen.strokeStyle = color;
          pen.beginPath();
          pen.arc(0, 0, r, from + phase, to + phase);
          pen.stroke();
        }
        pen.strokeStyle = "#fff";
        pen.lineCap = "round";
        pen.lineWidth = r * 0.12;
        pen.beginPath();
        pen.arc(0, 0, r * 0.72, Math.PI * 1.08, Math.PI * 1.42);
        pen.stroke();
      },
      { size: smooth(clamp((room.h + r * 2 - y) / 60)) / wobble, wide: wobble },
    );
  }
};

export default cleaning;
