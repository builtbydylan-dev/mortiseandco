import { clamp, smooth } from "@/lib/ease";
import { blend, dice, lerp, set, sheet, soften, write, type Lettering, type MakeScene, type Room } from "./kit";

/*
 * The name is a row of stained glass windows in a white chapel, and the sun comes through them onto the floor.
 * The hand is the sun.
 */

const LEAD = "#1d2147";
const GLASS = [
  ["#1f49d6", "#1f49d6", "#2f7bf0", "#0e9a66", "#12b37a", "#ffcf1f", "#ffcf1f", "#ff7a45", "#7cc5ff"],
  ["#d4213d", "#ee4b3a", "#ff8a2a", "#ffc51f", "#ffc51f", "#b0175a", "#ff9fae", "#f26a2e", "#8a1148"],
  ["#0e8a86", "#17b3a6", "#1d5fb8", "#1d5fb8", "#7b4bd1", "#a7e0ff", "#f2c230", "#ef6b8d", "#0c5f7a"],
];

const church: MakeScene = ({ name, font }) => {
  let room: Room;
  let letters: Lettering;
  let floor = 0;
  let walls: HTMLCanvasElement;
  let panes: { window: HTMLCanvasElement; light: HTMLCanvasElement; bounce: HTMLCanvasElement }[] = [];
  /** Which glass is in, which one is on its way out, and how far along that is. */
  let now = 0;
  let before = 0;
  let change = 1;
  let day = 0;
  let clouds = 1;
  const sun = { across: 1.5, up: 0.5 };

  /** Panes in rings around a sun that's just coming up, cut to the shape of the letters. */
  function glaze(colors: string[]) {
    const { box, size } = letters;
    const pad = size * 0.2;
    const [w, h] = [box.w + pad * 2, box.h + pad * 2];
    const [canvas, pen] = sheet(w, h, room.scale);
    const roll = dice(name + colors[0]);
    const [cx, cy] = [w * 0.5, h + size * 0.55];
    const ring = size * 0.3;
    let last = "";
    for (let r = ring * 0.6; r < Math.hypot(w / 2, cy); r += ring) {
      const count = Math.max(7, Math.round((r * Math.PI) / (size * 0.36)));
      const turn = roll() * 0.3;
      for (let i = 0; i < count + 1; i++) {
        const [a, b] = [i - turn, i + 1 - turn].map((n) => Math.PI + (n / count) * Math.PI);
        let color = roll.one(colors);
        while (color === last) color = roll.one(colors);
        last = color;
        pen.beginPath();
        pen.arc(cx, cy, r + ring, a, b);
        pen.arc(cx, cy, r, b, a, true);
        pen.closePath();
        pen.fillStyle = color;
        pen.fill();
        pen.fillStyle = roll() < 0.5 ? `rgba(255,255,255,${roll() * 0.24})` : `rgba(10,10,50,${roll() * 0.16})`;
        pen.fill();
        pen.strokeStyle = LEAD;
        pen.lineWidth = Math.max(1.6, size * 0.017);
        pen.stroke();
      }
    }
    const [mask, cut] = sheet(w, h, room.scale);
    cut.translate(pad - box.x, pad - box.y);
    write(cut, letters);
    pen.globalCompositeOperation = "destination-in";
    pen.drawImage(mask, 0, 0, w, h);
    pen.globalCompositeOperation = "source-over";
    pen.translate(pad - box.x, pad - box.y);
    // The light has no lead in it yet to blur, only color.
    const light = soften(canvas, 0.3 / room.scale, Math.max(2, size * 0.012));
    pen.strokeStyle = LEAD;
    pen.lineWidth = Math.max(2, size * 0.026);
    pen.lineJoin = "round";
    write(pen, letters, "stroke");
    // What the wall catches of it spreads a letter's height past the glass on every side.
    const [wide, air] = sheet(w + size * 2, h + size * 2, 0.12);
    air.drawImage(light, size, size, w, h);
    return { window: canvas, light, bounce: soften(wide, 1, size * 0.035) };
  }

  function build() {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    walls = canvas;
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, floor), ["#f6f0e4", "#fffdf8"]);
    pen.fillRect(0, 0, w, floor);
    pen.fillStyle = blend(pen.createLinearGradient(0, floor, 0, h), ["#ece3d1", "#f8f2e6"]);
    pen.fillRect(0, floor, w, h);
    // Floorboards, running away from us
    pen.strokeStyle = "rgba(120,96,60,.17)";
    pen.lineWidth = 1.5;
    pen.beginPath();
    const far = floor - h * 0.42;
    for (let i = -16; i <= 16; i++) {
      const x = w / 2 + i * w * 0.045;
      pen.moveTo(x, floor);
      pen.lineTo(w / 2 + ((x - w / 2) * (h - far)) / (floor - far), h);
    }
    pen.stroke();
    pen.fillStyle = "#d9ccb2";
    pen.fillRect(0, floor - 5, w, 5);
  }

  /** The letters lie on the floor upside down, the way a window's light does. */
  function shine(pen: CanvasRenderingContext2D, light: HTMLCanvasElement, strength: number) {
    const { box, size } = letters;
    const pad = size * 0.2;
    const foot = box.y + box.h;
    pen.save();
    pen.globalCompositeOperation = "multiply";
    pen.transform(1, 0, -sun.across, -sun.up, sun.across * foot, sun.up * foot + floor + size * 0.03);
    pen.globalAlpha = strength;
    pen.drawImage(light, box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2);
    pen.restore();
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, h } = room;
      const [, pen] = sheet(1, 1);
      const box = { ...free, y: free.y + free.h * 0.03, h: free.h * (narrow ? 0.6 : 0.66) };
      letters = set(pen, name, { font, box, lines: narrow ? 4 : 3, leading: 0.98, largest: h * 0.4, sit: 0.75 });
      floor = letters.box.y + letters.box.h + letters.size * 0.16;
      build();
      panes = GLASS.map(glaze);
    },
    step({ now: seconds, dt, hand }) {
      day = Math.min(1, day + dt / 1.8);
      change = Math.min(1, change + dt / 0.9);
      clouds = 0.9 + 0.1 * Math.sin(seconds * 0.45);
      const rise = smooth(day);
      const across = (0.5 - hand.x / room.w) * 2.1;
      const up = lerp(0.42, 1.1, clamp(hand.y / room.h));
      sun.across += (lerp(1.6, across, rise) - sun.across) * Math.min(1, dt * 5);
      sun.up += (up - sun.up) * Math.min(1, dt * 5);
    },
    draw(pen) {
      const { w, h, scale, words } = room;
      const { box, size } = letters;
      const pad = size * 0.2;
      const place = [box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2] as const;
      pen.drawImage(walls, 0, 0, walls.width / scale, walls.height / scale);
      const lit = smooth(day) * clouds;
      const swap = smooth(change);
      for (const [which, share] of [
        [before, 1 - swap],
        [now, swap],
      ]) {
        if (share <= 0) continue;
        const { window, light, bounce } = panes[which];
        // Color in the air around the windows
        pen.globalCompositeOperation = "multiply";
        pen.globalAlpha = 0.42 * lit * share;
        pen.drawImage(bounce, place[0] - size, place[1] - size, place[2] + size * 2, place[3] + size * 2);
        pen.globalCompositeOperation = "source-over";
        shine(pen, light, 0.86 * lit * share);
        pen.globalAlpha = share;
        pen.drawImage(window, ...place);
      }
      pen.globalAlpha = 1;
      // It spreads out on its way to us. By the time it gets to the words, there isn't much of it left.
      pen.fillStyle = blend(pen.createLinearGradient(0, lerp(floor, words.y, 0.35), 0, words.y), [
        "rgba(246,240,228,0)",
        "rgba(246,240,228,.52)",
      ]);
      pen.fillRect(0, floor, w, h);
      // Outside it's still dark at first.
      if (day < 1) {
        pen.globalAlpha = (1 - smooth(day)) * 0.62;
        pen.fillStyle = "#23264f";
        pen.fillRect(0, 0, w, h);
        pen.globalAlpha = 1;
      }
    },
    tap: () => void changeGlass(),
    play: () => changeGlass(),
  };

  function changeGlass() {
    before = now;
    now = (now + 1) % GLASS.length;
    change = 0;
  }
};

export default church;
