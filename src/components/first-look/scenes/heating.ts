import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  dice,
  disc,
  ink,
  lerp,
  put,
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

/* A thermostat as large as the page. The hand sets it, and the snow on the name melts or comes back. */

/** The lowest and the highest it goes, in degrees. */
const [COLDEST, WARMEST] = [56, 80];

type Icicle = { x: number; y: number; long: number; wide: number; drop: number };

const heating: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let [cold, warm]: (HTMLCanvasElement | undefined)[] = [];
  let snow: { x: number; y: number; r: number }[] = [];
  let icicles: Icicle[] = [];
  let flakes: { x: number; y: number; r: number; speed: number; phase: number }[] = [];
  let splashes: { x: number; y: number; vy: number; age: number }[] = [];
  let arc = { x: 0, y: 0, rx: 400, ry: 400, knob: 40 };
  let clock = 0;
  /** From 0 (freezing) to 1. */
  const heat = new Spring(0.04, 26, 9);
  let pressed: { to: number; until: number; x: number } | undefined;

  function page(colors: Parameters<typeof blend>[1], letter: string, shade: string) {
    const { w, h, scale } = room;
    const [canvas, pen] = sheet(w, h, scale);
    pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, h), colors);
    pen.fillRect(0, 0, w, h);
    const { size } = letters;
    pen.fillStyle = shade;
    write(pen, letters, "fill", size * 0.03, size * 0.045);
    pen.fillStyle = letter;
    write(pen, letters);
    return canvas;
  }

  const onArc = (share: number) => {
    const angle = Math.PI * (1.06 + share * 0.88);
    return { x: arc.x + Math.cos(angle) * arc.rx, y: arc.y + Math.sin(angle) * arc.ry, angle };
  };

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      const knob = Math.min(w, h) * (narrow ? 0.085 : 0.058);
      const low = words.y - h * 0.07;
      const rx = w * (narrow ? 0.4 : 0.42);
      const ry = narrow ? Math.min(rx, (low - free.y - knob) * 0.62) : words.y - h * 0.02 - free.y - knob;
      arc = { x: w / 2, y: free.y + knob + ry, rx, ry, knob };
      const [, pen] = sheet(1, 1);
      const place = (top: number, wide: number) =>
        set(pen, name, {
          font,
          box: { x: w / 2 - wide / 2, y: top, w: wide, h: low - top },
          lines: narrow ? 5 : 3,
          leading: 1.16,
          largest: h * 0.3,
          sit: narrow ? 0.45 : 0.55,
        });
      if (narrow) {
        const top = free.y + knob + ry * 0.62;
        letters = place(top, free.w);
        // The ends of the dial come down on both sides of the name. It goes in between them, or under them.
        const inside = (rx * 0.92 - knob * 0.76) * 2;
        const ends = arc.y - ry * 0.19 + knob * 0.7;
        if (letters.lines.some((line) => line.w > inside && line.y - letters.size * 0.75 < ends)) {
          const [between, under] = [place(top, inside), place(ends, free.w)];
          letters = between.size > under.size ? between : under;
        }
      } else {
        letters = place(arc.y - ry * 0.64, rx * 1.34);
      }
      // Hottest in the middle, and dark enough at both ends for white words
      const foot = words.y / h;
      cold = page(
        [
          [0, "#0a2fae"],
          [foot * 0.78, "#3a80ea"],
          [foot, "#2c70d8"],
          [1, "#2668cf"],
        ],
        "#eaf5ff",
        "#0a2a94",
      );
      warm = page(
        [
          [0, "#c62c05"],
          [foot * 0.64, "#ff7a1a"],
          [foot * 0.84, "#f2600e"],
          [foot, "#c73d05"],
          [1, "#b53003"],
        ],
        "#fff3dc",
        "#a82404",
      );

      const { size } = letters;
      const step = Math.max(2, size * 0.026);
      const { tops, points, has } = ink(letters, step);
      // Snow stays on what's flat, and slides off what's steep.
      const all = tops().filter(({ x, y }) => ![1, 2, 3, 4, 5].some((i) => has(x, y - step * i * 1.6)));
      snow = [];
      all.forEach(({ x, y }) => {
        const steep =
          !all.some((it) => Math.abs(it.x - x - step) < 0.1 && Math.abs(it.y - y) < step * 1.7) ||
          !all.some((it) => Math.abs(it.x - x + step) < 0.1 && Math.abs(it.y - y) < step * 1.7);
        const lump = 0.6 + 0.4 * Math.sin(x / (size * 0.075)) * Math.sin(x / (size * 0.19) + 1);
        snow.push({ x, y, r: size * (steep ? 0.026 : 0.045 + 0.035 * lump) });
      });
      const under = points().filter(
        ({ x, y }) =>
          !has(x, y + step) && !has(x, y + step * 3) && has(x - step * 2, y - step) && has(x + step * 2, y - step),
      );
      icicles = [];
      for (let i = 0; i < 400 && icicles.length < name.length * 2.6; i++) {
        const at = roll.one(under);
        if (!at || icicles.some((it) => Math.hypot(it.x - at.x, it.y - at.y) < size * 0.07)) continue;
        icicles.push({
          x: at.x,
          y: at.y - size * 0.012,
          long: size * roll.between(0.07, 0.27),
          wide: size * roll.between(0.03, 0.055),
          drop: roll.between(0, 1.5),
        });
      }
      flakes = Array.from({ length: Math.round((w * h) / 9000) }, () => ({
        x: roll() * w,
        y: roll() * h,
        r: roll.between(1.4, 5),
        speed: roll.between(38, 120),
        phase: roll() * TAU,
      }));
    },
    step({ now, dt, hand }) {
      clock = now;
      if (pressed && (clock > pressed.until || (hand.here && Math.abs(hand.x - pressed.x) > 90))) pressed = undefined;
      const at = clamp((hand.x / room.w - 0.14) / 0.72);
      heat.to = pressed ? pressed.to : clock < 0.9 ? 0.04 : at;
      heat.step(dt);
      heat.at = clamp(heat.at);
      const freezing = clamp(1 - heat.at * 1.9);
      for (const flake of flakes) {
        flake.y += flake.speed * dt;
        flake.x += Math.sin(clock * 0.8 + flake.phase) * 22 * dt;
        if (flake.y > room.h + 8) Object.assign(flake, { y: -8, x: roll() * room.w });
      }
      // It drips while it's melting.
      if (freezing > 0.02 && freezing < 0.8 && heat.speed > 0.02) {
        for (const it of icicles) {
          it.drop -= dt;
          if (it.drop > 0) continue;
          it.drop = roll.between(0.3, 1.6);
          splashes.push({ x: it.x, y: it.y + it.long * freezing, vy: 0, age: 0 });
        }
      }
      for (const drop of splashes) {
        drop.vy += 1500 * dt;
        drop.y += drop.vy * dt;
        drop.age += dt;
      }
      splashes = splashes.filter(({ y }) => y < room.h);
    },
    draw(pen) {
      const { w, h } = room;
      const { size } = letters;
      const share = smooth(heat.at);
      pen.drawImage(cold!, 0, 0, w, h);
      if (share > 0.004) {
        pen.globalAlpha = share;
        pen.drawImage(warm!, 0, 0, w, h);
        pen.globalAlpha = 1;
      }
      drawDial(pen);

      const freezing = smooth(1 - heat.at * 1.9);
      if (freezing > 0.01) {
        pen.fillStyle = blend(
          pen.createLinearGradient(0, letters.box.y, 0, letters.box.y + letters.box.h + size * 0.3),
          ["#ffffff", "#bfe2ff"],
        );
        pen.beginPath();
        for (const { x, y, long, wide } of icicles) {
          const down = long * freezing;
          pen.moveTo(x - wide / 2, y);
          pen.quadraticCurveTo(x - wide * 0.12, y + down * 0.45, x, y + down);
          pen.quadraticCurveTo(x + wide * 0.12, y + down * 0.45, x + wide / 2, y);
        }
        pen.fill();
        pen.fillStyle = "#9cc9f5";
        pen.beginPath();
        for (const { x, y, r } of snow) {
          const lump = r * freezing;
          pen.moveTo(x + lump, y + lump * 0.4);
          pen.arc(x, y + lump * 0.4, lump, 0, TAU);
        }
        pen.fill();
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        for (const { x, y, r } of snow) {
          const lump = r * freezing;
          pen.moveTo(x + lump, y);
          pen.arc(x, y - lump * 0.12, lump, 0, TAU);
        }
        pen.fill();
        pen.fillStyle = `rgba(255,255,255,${freezing * 0.9})`;
        pen.beginPath();
        for (const { x, y, r } of flakes) {
          pen.moveTo(x + r, y);
          pen.arc(x, y, r, 0, TAU);
        }
        pen.fill();
      }
      pen.fillStyle = "#d9f0ff";
      for (const { x, y, vy } of splashes) {
        pen.beginPath();
        pen.ellipse(x, y, size * 0.013, size * 0.02 + vy * 0.006, 0, 0, TAU);
        pen.fill();
      }
    },
    play() {
      const to = heat.at > 0.5 ? 0 : 1;
      pressed = { to, until: clock + 5, x: 0 };
      return to ? "Cool it down" : "Warm it up";
    },
  };

  function drawDial(pen: Pen) {
    const { knob, rx, ry, x, y } = arc;
    const count = 72;
    pen.lineCap = "round";
    for (let i = 0; i <= count; i++) {
      const { angle } = onArc(i / count);
      const long = i % 6 === 0 ? 0.56 : 0.34;
      const on = i / count <= heat.at;
      pen.strokeStyle = on ? "#ffffff" : "rgba(255,255,255,.34)";
      pen.lineWidth = Math.max(2.4, knob * (on ? 0.1 : 0.075));
      pen.beginPath();
      for (const far of [-long, long]) {
        pen.lineTo(x + Math.cos(angle) * (rx + knob * far), y + Math.sin(angle) * (ry + knob * far));
      }
      pen.stroke();
    }
    const at = onArc(heat.at);
    disc(pen, at.x + knob * 0.07, at.y + knob * 0.12, knob * 1.06, "rgba(20,10,60,.3)");
    disc(pen, at.x, at.y, knob * 1.06, "#ffffff");
    pen.fillStyle = heat.at > 0.5 ? "#d8380a" : "#0d3bc4";
    pen.font = font(knob * 0.74);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    put(pen, at.x + knob * 0.09, at.y + knob * 0.04, () =>
      pen.fillText(`${Math.round(lerp(COLDEST, WARMEST, heat.at))}°`, 0, 0),
    );
    pen.textBaseline = "alphabetic";
  }
};

export default heating;
