import { clamp, smooth } from "@/lib/ease";
import {
  dice,
  disc,
  fill,
  lerp,
  natural,
  put,
  set,
  sheet,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A pizza you can turn. The slice that points at the name is the one that comes out. */

const SLICES = 8;
const WEDGE = TAU / SLICES;
/** How far the plate reaches, for a pizza with a radius of 1. */
const PLATE = 1.09;

const pizza: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let picture: HTMLCanvasElement;
  let pie = { x: 0, y: 0, r: 200 };
  let turn = 0;
  let spin = 0.12;
  let gone: number[] = [];
  /** The slice that's coming out, and for how long it has been. */
  let taking: { slice: number; age: number; sags: number[] } | undefined;
  /** A new one drops in when it's all gone. */
  let fresh = 0;

  function bake() {
    const { r } = pie;
    const side = r * 2.06;
    const [canvas, pen] = sheet(side, side, Math.min(room.scale, 1500 / side));
    pen.translate(side / 2, side / 2);
    pen.scale(r / 500, r / 500);
    const blob = (far: number, rough: number, color: string) => {
      pen.fillStyle = color;
      pen.beginPath();
      const seed = roll() * 10;
      for (let i = 0; i <= 90; i++) {
        const angle = (i / 90) * TAU;
        const at = far + Math.sin(angle * 9 + seed) * rough + Math.sin(angle * 5 - seed) * rough * 0.8;
        pen.lineTo(Math.cos(angle) * at, Math.sin(angle) * at);
      }
      pen.fill();
    };
    blob(492, 5, "#a85a1c");
    blob(482, 6, "#d98a3a");
    // Browned spots on the crust
    for (let i = 0; i < 46; i++) {
      const angle = roll() * TAU;
      const far = roll.between(452, 474);
      pen.fillStyle = roll.one(["rgba(122,58,12,.5)", "rgba(255,206,130,.6)", "rgba(150,78,22,.42)"]);
      pen.beginPath();
      pen.ellipse(
        Math.cos(angle) * far,
        Math.sin(angle) * far,
        roll.between(8, 26),
        roll.between(5, 11),
        angle + Math.PI / 2,
        0,
        TAU,
      );
      pen.fill();
    }
    blob(436, 8, "#b3220f");
    blob(424, 11, "#d53a1c");
    blob(410, 15, "#f6b63a");
    blob(396, 17, "#ffcb55");
    for (let i = 0; i < 54; i++) {
      const [angle, far] = [roll() * TAU, Math.sqrt(roll()) * 372];
      pen.fillStyle = roll.one(["#ffdd84", "#ffe6a0", "#f3a52c", "#e8862a"]);
      pen.globalAlpha = 0.75;
      pen.beginPath();
      pen.ellipse(
        Math.cos(angle) * far,
        Math.sin(angle) * far,
        roll.between(12, 44),
        roll.between(10, 28),
        roll() * TAU,
        0,
        TAU,
      );
      pen.fill();
    }
    pen.globalAlpha = 1;
    // Two or three pepperoni to a slice, so every one looks good by itself
    for (let slice = 0; slice < SLICES; slice++) {
      for (const [far, off, size] of [
        [318, -0.2, 56],
        [226, 0.17, 52],
        [348, 0.24, 46],
        [128, -0.06, 44],
      ]) {
        const angle = (slice + 0.5) * WEDGE + off * roll.between(0.7, 1.1);
        const at = far * roll.between(0.94, 1.05);
        put(pen, Math.cos(angle) * at, Math.sin(angle) * at, () => {
          disc(pen, 5, 7, size, "rgba(140,50,0,.4)");
          disc(pen, 0, 0, size, "#8f1a12");
          disc(pen, 0, 0, size * 0.92, "#cf3325");
          disc(pen, -size * 0.1, -size * 0.12, size * 0.7, "#dd4a36");
          for (let i = 0; i < 7; i++) {
            const spot = roll() * TAU;
            const out = roll() * size * 0.7;
            disc(pen, Math.cos(spot) * out, Math.sin(spot) * out, roll.between(3, 7), roll.one(["#f08a6a", "#a3231a"]));
          }
        });
      }
      const leaf = (slice + 0.5) * WEDGE + roll.between(-0.2, 0.2);
      const at = roll.between(170, 290);
      put(
        pen,
        Math.cos(leaf) * at,
        Math.sin(leaf) * at,
        () => {
          fill(pen, "#1f7a35", "M0 34C-30 20-32-22 0-46C32-22 30 20 0 34Z");
          fill(pen, "#38a04c", "M0 30C-22 14-24-18 0-42Z");
        },
        { turn: roll() * TAU, size: roll.between(0.7, 1) },
      );
      const olive = (slice + 0.5) * WEDGE + roll.between(-0.28, 0.28);
      const out = roll.between(250, 380);
      put(pen, Math.cos(olive) * out, Math.sin(olive) * out, () => {
        pen.strokeStyle = "#2a2430";
        pen.lineWidth = 11;
        disc(pen, 0, 0, 14);
        pen.stroke();
      });
    }
    picture = canvas;
  }

  /** The part of the plate that slices `from` to `to` take up. */
  function wedge(pen: Pen, from: number, to: number) {
    pen.moveTo(0, 0);
    pen.arc(0, 0, pie.r * 1.03, from * WEDGE, to * WEDGE);
    pen.closePath();
  }
  const lay = (pen: Pen) => pen.drawImage(picture, -pie.r * 1.03, -pie.r * 1.03, pie.r * 2.06, pie.r * 2.06);
  /** Where a slice goes when it's taken: toward the name. */
  const away = () => (room.narrow ? -Math.PI / 2 - 0.35 : Math.PI);

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      const [, pen] = sheet(1, 1);
      if (narrow) {
        const r = Math.min(w * 0.44, free.h * 0.33);
        pie = { r, x: w - r * 0.86, y: words.y - h * 0.02 - r };
      } else {
        // As large as it gets without the plate going under the last button
        const [x, y] = [words.x + words.w + 16, words.y + words.h - h * 0.11];
        let r = Math.min(h * 0.56, w * 0.36);
        while (r > h * 0.34 && Math.hypot(w - r * 0.8 - x, h * 0.5 - y) < r * PLATE) r *= 0.98;
        pie = { r, x: w - r * 0.8, y: h * 0.5 };
      }
      const box = narrow
        ? { ...free, y: free.y + 6, h: pie.y - pie.r - free.y - 16 }
        : { x: free.x, y: free.y + free.h * 0.03, w: pie.x - pie.r * 1.15 - free.x, h: free.h * 0.9 };
      letters = set(pen, name, { font, box, lines: narrow ? 3 : 4, leading: 0.98, largest: h * 0.34, align: "left" });
      natural(bake);
    },
    step({ dt, hand }) {
      fresh = Math.min(1, fresh + dt / 0.55);
      const [dx, dy] = [hand.x - pie.x, hand.y - pie.y];
      const far = Math.hypot(dx, dy);
      if (hand.here && far < pie.r * 1.06 && far > pie.r * 0.08) {
        // The part under the hand goes along with it.
        const along = (dx * hand.vy - dy * hand.vx) / (far * far);
        spin += (clamp(along, -7, 7) - spin) * Math.min(1, dt * (hand.down ? 20 : 4));
      } else {
        spin += (0.12 - spin) * Math.min(1, dt * 0.9);
      }
      turn += spin * dt;
      if (taking) {
        taking.age += dt;
        // It holds still for the one who's taking a slice.
        spin *= 1 - Math.min(1, dt * 6);
        if (taking.age > 1.25) {
          gone.push(taking.slice);
          taking = undefined;
          if (gone.length === SLICES) {
            gone = [];
            fresh = 0;
          }
        }
      }
    },
    draw(pen) {
      const { w, h, narrow } = room;
      pen.fillStyle = "#0f5a36";
      pen.fillRect(0, 0, w, h);
      const { size } = letters;
      pen.fillStyle = "#0a3f25";
      write(pen, letters, "fill", size * 0.045, size * 0.055);
      pen.fillStyle = "#fff3da";
      write(pen, letters);

      const { x, y, r } = pie;
      disc(pen, x + r * 0.02, y + r * 0.05, r * 1.1, "rgba(4,34,18,.42)");
      disc(pen, x, y, r * PLATE, "#cfd6d9");
      disc(pen, x, y, r * 1.06, "#eef2f3");
      disc(pen, x, y, r * 1.02, "#dbe1e4");
      const drop = 1 - (1 - fresh) ** 3;
      put(
        pen,
        x,
        y,
        () => {
          pen.globalAlpha = Math.min(1, fresh * 3);
          const out = taking ? [...gone, taking.slice] : gone;
          pen.save();
          if (out.length) {
            pen.beginPath();
            for (let i = 0; i < SLICES; i++) if (!out.includes(i)) wedge(pen, i, i + 1);
            pen.clip();
          }
          lay(pen);
          pen.restore();
          // Where it's been cut
          natural(() => (pen.strokeStyle = "rgba(120,40,0,.5)"));
          pen.lineWidth = Math.max(1.5, r * 0.008);
          pen.beginPath();
          for (let i = 0; i < SLICES; i++) {
            if (out.includes(i) && out.includes((i + SLICES - 1) % SLICES)) continue;
            pen.moveTo(0, 0);
            pen.lineTo(Math.cos(i * WEDGE) * r * 0.97, Math.sin(i * WEDGE) * r * 0.97);
          }
          pen.stroke();
          pen.globalAlpha = 1;
        },
        { turn, size: lerp(1.5, 1, drop) },
      );
      const slice = taking;
      if (slice) natural(() => drawSlice(pen, slice, narrow));
    },
    tap(tx, ty) {
      if (Math.hypot(tx - pie.x, ty - pie.y) < pie.r) take(Math.atan2(ty - pie.y, tx - pie.x));
    },
    play: () => take(away()),
  };

  function take(angle: number) {
    if (taking) return;
    const at = (((angle - turn) % TAU) + TAU) % TAU;
    const nearest = Math.floor(at / WEDGE);
    // The nearest one that's still there
    for (let i = 0; i < SLICES; i++) {
      const slice = (nearest + (i % 2 ? (i + 1) / 2 : -i / 2) + SLICES * 2) % SLICES;
      if (gone.includes(slice)) continue;
      taking = { slice, age: 0, sags: Array.from({ length: 6 }, () => roll.between(0.3, 1)) };
      break;
    }
    return gone.length === SLICES - 1 ? "Take a slice" : gone.length === SLICES - 2 ? "Take the last one" : undefined;
  }

  function drawSlice(pen: Pen, { slice, age, sags }: { slice: number; age: number; sags: number[] }, narrow: boolean) {
    const { x, y, r } = pie;
    const out = smooth(age / 0.85);
    const middle = turn + (slice + 0.5) * WEDGE;
    // It lifts straight out, then swings toward the name and leaves.
    const far = r * (0.1 + 0.42 * out);
    const leave = smooth((age - 0.8) / 0.45);
    const to = away();
    const [sx, sy] = [
      x + Math.cos(middle) * far + Math.cos(to) * leave * r * (narrow ? 2.4 : 3),
      y + Math.sin(middle) * far + Math.sin(to) * leave * r * (narrow ? 2.4 : 3),
    ];
    const cheese = clamp(1 - (age - 0.55) / 0.3);
    if (cheese > 0) {
      pen.lineCap = "round";
      sags.forEach((sag, i) => {
        const side = i % 2 ? 1 : -1;
        const along = r * (0.24 + (i / sags.length) * 0.56);
        const edge = middle + (side * WEDGE) / 2;
        const from = [x + Math.cos(edge) * along, y + Math.sin(edge) * along];
        const inner = middle + side * WEDGE * 0.4;
        const end = [sx + Math.cos(inner) * along * 0.96, sy + Math.sin(inner) * along * 0.96];
        pen.strokeStyle = i % 3 ? "#ffd766" : "#ffe9a6";
        pen.lineWidth = r * 0.034 * cheese * sag;
        pen.beginPath();
        pen.moveTo(from[0], from[1]);
        pen.quadraticCurveTo((from[0] + end[0]) / 2, (from[1] + end[1]) / 2 + r * 0.16 * sag * out, end[0], end[1]);
        pen.stroke();
      });
    }
    put(
      pen,
      sx,
      sy,
      () => {
        pen.save();
        pen.beginPath();
        wedge(pen, slice, slice + 1);
        pen.clip();
        lay(pen);
        pen.restore();
      },
      { turn: turn + leave * -0.5, size: 1 + out * 0.09 },
    );
  }
};

export default pizza;
