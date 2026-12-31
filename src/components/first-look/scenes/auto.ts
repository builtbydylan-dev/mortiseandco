import { clamp, smooth } from "@/lib/ease";
import {
  blend,
  disc,
  fill,
  lerp,
  put,
  roundRect,
  set,
  sheet,
  shape,
  Spring,
  TAU,
  write,
  type Lettering,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A car that comes apart. Under the hand its parts lift off, and the button takes the whole thing to pieces. */

type Part = {
  /** What it's called, and where that label points to. */
  label?: string;
  at: [number, number];
  /** Which way it goes when the car's in pieces. */
  to: [number, number];
  turn?: number;
  draw: (pen: Pen, spin: number) => void;
};

/** The body, with its windows cut out. */
const BODY =
  "M-452-96C-462-150-440-176-392-184L-300-196C-262-262-212-300-128-304H42C112-304 164-262 214-202L372-184C432-176 458-150 458-104L452-74H392A78 78 0 00236-74H-190A78 78 0 00-346-74H-440ZM-262-196H-30V-282H-124C-190-280-232-246-262-196ZM-14-196H186C146-246 104-280 40-282H-14Z";

function wheel(pen: Pen, spin: number) {
  disc(pen, 0, 0, 62, "#15181d");
  disc(pen, 0, 0, 44, "#dfe5ec");
  disc(pen, 0, 0, 38, "#9aa6b4");
  put(
    pen,
    0,
    0,
    () => {
      pen.fillStyle = "#eef2f6";
      for (let i = 0; i < 5; i++) {
        pen.rotate(TAU / 5);
        roundRect(pen, -6, 6, 12, 33, 5);
        pen.fill();
      }
    },
    { turn: spin },
  );
  disc(pen, 0, 0, 10, "#e8361f");
}

/** Everything's drawn around 0, 0: the middle of the car, on the ground. The ones at the back come first. */
const PARTS: Part[] = [
  // What's under it all
  {
    at: [0, 0],
    to: [0, 0],
    draw(pen) {
      pen.fillStyle = "#2a3038";
      roundRect(pen, -430, -92, 868, 26, 10);
      pen.fill();
      roundRect(pen, -200, -104, 440, 20, 8);
      pen.fill();
    },
  },
  {
    label: "Exhaust",
    at: [-20, -70],
    to: [-90, 26],
    draw(pen) {
      pen.strokeStyle = "#8b97a5";
      pen.lineWidth = 11;
      pen.lineCap = "round";
      pen.beginPath();
      pen.moveTo(180, -74);
      pen.lineTo(-150, -66);
      pen.lineTo(-462, -62);
      pen.stroke();
      pen.fillStyle = "#b9c3ce";
      roundRect(pen, -330, -84, 122, 36, 17);
      pen.fill();
      pen.fillStyle = "#dfe6ed";
      roundRect(pen, -316, -78, 92, 8, 4);
      pen.fill();
    },
  },
  {
    label: "Engine",
    at: [300, -170],
    to: [34, -74],
    draw(pen) {
      const block = (color: string, x: number, y: number, w: number, h: number, r: number) => {
        pen.fillStyle = color;
        roundRect(pen, x, y, w, h, r);
        pen.fill();
      };
      block("#59636f", 238, -170, 128, 90, 10);
      block("#7a8694", 246, -182, 112, 40, 8);
      block("#e8361f", 252, -196, 100, 20, 7);
      for (let i = 0; i < 4; i++) block("#2a3038", 260 + i * 24, -204, 9, 14, 3);
      disc(pen, 262, -108, 20, "#2a3038");
      disc(pen, 262, -108, 9, "#b9c3ce");
      disc(pen, 336, -116, 14, "#2a3038");
      disc(pen, 336, -116, 6, "#b9c3ce");
      block("#3c4650", 292, -128, 26, 40, 5);
    },
  },
  {
    label: "Battery",
    at: [398, -150],
    to: [122, -44],
    draw(pen) {
      pen.fillStyle = "#1c5fd6";
      roundRect(pen, 374, -156, 50, 42, 5);
      pen.fill();
      pen.fillStyle = "#0f3f96";
      pen.fillRect(374, -156, 50, 12);
      pen.fillStyle = "#e8361f";
      pen.fillRect(382, -165, 9, 10);
      pen.fillStyle = "#15181d";
      pen.fillRect(406, -165, 9, 10);
    },
  },
  {
    label: "Seats",
    at: [-70, -230],
    to: [-26, -112],
    draw(pen) {
      for (const x of [-150, 6]) {
        put(pen, x, -96, () => {
          fill(pen, "#8a4b2a", "M-4 0C-20-60-34-112-30-140C-28-154-6-154-2-140L18-42H74C92-42 92 0 74 0Z");
          fill(pen, "#b56a3f", "M2-8C-12-60-24-108-20-132C-18-140-10-140-8-132L12-34H70C80-34 80-8 70-8Z");
          pen.fillStyle = "#8a4b2a";
          roundRect(pen, -32, -176, 28, 26, 9);
          pen.fill();
        });
      }
    },
  },
  {
    label: "Body",
    at: [-300, -210],
    to: [-20, -158],
    draw(pen) {
      fill(pen, blend(pen.createLinearGradient(0, -304, 0, -70), ["#ff5a3c", "#ef3a1f", "#c9280f"]), BODY);
      // Light along its side, and the lower edge
      fill(
        pen,
        "#ff8d74",
        "M-428-160C-300-176-120-180 60-178C200-176 330-172 434-158C330-164 200-168 60-169C-120-170-300-168-428-152Z",
      );
      pen.fillStyle = "#a81f0b";
      pen.fillRect(-190, -92, 426, 14);
      pen.fillStyle = "#fff1b8";
      roundRect(pen, 422, -156, 30, 26, 9);
      pen.fill();
      pen.fillStyle = "#ffb0a0";
      roundRect(pen, -454, -152, 16, 32, 6);
      pen.fill();
      pen.fillStyle = "#dfe5ec";
      roundRect(pen, 414, -104, 52, 16, 8);
      pen.fill();
      roundRect(pen, -464, -104, 50, 16, 8);
      pen.fill();
    },
  },
  {
    label: "Doors",
    at: [-20, -130],
    to: [-8, -40],
    draw(pen) {
      pen.strokeStyle = "#a81f0b";
      pen.lineWidth = 4;
      pen.lineJoin = "round";
      fill(pen, "#f2432a", "M-176-190H20V-92H-160C-176-120-182-150-176-190Z");
      pen.stroke(shape("M-176-190H20V-92H-160C-176-120-182-150-176-190Z"));
      fill(pen, "#f2432a", "M26-190H190C192-150 186-118 172-92H26Z");
      pen.stroke(shape("M26-190H190C192-150 186-118 172-92H26Z"));
      pen.fillStyle = "#dfe5ec";
      roundRect(pen, -22, -170, 32, 8, 4);
      pen.fill();
      roundRect(pen, 34, -170, 32, 8, 4);
      pen.fill();
    },
  },
  {
    label: "Hood",
    at: [330, -196],
    to: [150, -128],
    turn: -0.34,
    draw(pen) {
      fill(pen, "#ff6a4c", "M216-206L372-188C404-184 428-176 438-166L230-180Z");
    },
  },
  {
    at: [-268, -62],
    to: [-64, 8],
    draw: (pen) =>
      put(
        pen,
        -268,
        -62,
        () => (
          disc(pen, 0, 0, 34, "#aab4c0"),
          disc(pen, 0, 0, 14, "#59636f"),
          fill(pen, "#e8361f", "M10-38A40 40 0 0140-2L28 0A28 28 0 006-27Z")
        ),
      ),
  },
  {
    label: "Brakes",
    at: [314, -62],
    to: [40, 8],
    draw: (pen) =>
      put(
        pen,
        314,
        -62,
        () => (
          disc(pen, 0, 0, 34, "#aab4c0"),
          disc(pen, 0, 0, 14, "#59636f"),
          fill(pen, "#e8361f", "M10-38A40 40 0 0140-2L28 0A28 28 0 006-27Z")
        ),
      ),
  },
  { label: "Tires", at: [-268, -62], to: [-176, 14], draw: (pen, spin) => put(pen, -268, -62, () => wheel(pen, spin)) },
  { at: [314, -62], to: [150, 14], draw: (pen, spin) => put(pen, 314, -62, () => wheel(pen, spin)) },
];

const auto: MakeScene = ({ name, font }) => {
  let room: Room;
  let letters: Lettering;
  let title: HTMLCanvasElement;
  let ground = 0;
  let u = 1;
  let clock = 0;
  let spin = 0;
  let speed = 900;
  let apart = false;
  let entered = 0;
  /** How far apart the whole car is. The name moves up for the roof, and a car in a narrow window gets smaller. */
  const opened = new Spring(0, 62, 12);
  let up = 1;
  let small = 1;
  const loose = PARTS.map(() => new Spring(0, 62, 9.5));

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words, scale } = room;
      ground = words.y - h * 0.045;
      const all = ground - free.y;
      u = Math.min((w * (narrow ? 0.98 : 0.6)) / 960, (all * 0.62) / 330);
      const [canvas, pen] = sheet(w, h, scale);
      const box = { ...free, y: free.y + h * 0.012, h: all - (narrow ? 420 : 332) * u };
      letters = set(pen, name, { font, box, lines: narrow ? 4 : 2, leading: 0.94, largest: h * 0.36, sit: 0.4 });
      const { size } = letters;
      title = canvas;
      // Leaning a little more than it does by itself, and a stripe below it
      pen.fillStyle = "#a9d8f0";
      write(pen, letters, "fill", -size * 0.05, size * 0.05);
      pen.fillStyle = "#e8361f";
      write(pen, letters);
      small = Math.min(1, (w * 0.98) / (1150 * u));
      up = clamp((ground - 455 * u * small - letters.box.y) / letters.box.h, 0.4, 1);
      entered = 0;
    },
    step({ now, dt, hand }) {
      clock = now;
      entered = Math.min(1, entered + dt / 1.25);
      speed += ((apart ? 0 : 420) - speed) * Math.min(1, dt * 2.4);
      spin += ((speed * (entered < 1 ? 2.4 : 1)) / 62) * dt;
      opened.to = apart ? 1 : 0;
      opened.step(dt);
      const [hx, hy] = [(hand.x - room.w / 2) / u, (hand.y - ground) / u];
      loose.forEach((spring, i) => {
        const { at, to } = PARTS[i];
        const away = Math.hypot(at[0] + to[0] * spring.at - hx, (at[1] + to[1] * spring.at - hy) * 1.1);
        const near = entered === 1 && hand.here ? Math.exp(-((away / 150) ** 2)) : 0;
        spring.to = apart ? 1 : near * 0.42;
        spring.step(dt);
      });
    },
    draw(pen) {
      const { w, h, narrow } = room;
      pen.fillStyle = "#cdeefb";
      pen.fillRect(0, 0, w, h);
      // A garage floor, in tiles
      const side = 64 * u;
      pen.fillStyle = "#17324a";
      pen.fillRect(0, ground, w, h);
      pen.fillStyle = "#ffffff";
      for (let x = -side, i = 0; x < w + side; x += side, i++) if (i % 2) pen.fillRect(x, ground, side, 15 * u);
      const { box } = letters;
      put(pen, w / 2, box.y, () => pen.drawImage(title, -w / 2, -box.y, w, h), { size: lerp(1, up, opened.at) });

      const drive = 1 - (1 - entered) ** 3;
      const x = lerp(-w * 0.5 - 500 * u, w / 2, drive);
      const bounce = apart ? 0 : Math.sin(clock * 17) * 1.4;
      pen.fillStyle = "rgba(10,40,70,.22)";
      pen.beginPath();
      pen.ellipse(x, ground + 5 * u, 460 * u, 13 * u, 0, 0, TAU);
      pen.fill();
      put(
        pen,
        x,
        ground,
        () => {
          PARTS.forEach((part, i) => {
            const share = loose[i].at;
            const [dx, dy] = [part.to[0] * share, part.to[1] * share];
            const wobble = i > 7 ? 0 : bounce;
            if (share > 0.02 && part.label) {
              // Where it came from
              pen.strokeStyle = `rgba(23,50,74,${clamp(share * 2) * 0.5})`;
              pen.lineWidth = 2.4;
              pen.setLineDash([7, 7]);
              pen.beginPath();
              pen.moveTo(part.at[0], part.at[1]);
              pen.lineTo(part.at[0] + dx, part.at[1] + dy);
              pen.stroke();
              pen.setLineDash([]);
            }
            put(
              pen,
              part.at[0] + dx,
              part.at[1] + dy + wobble,
              () => {
                pen.translate(-part.at[0], -part.at[1]);
                part.draw(pen, spin);
              },
              { turn: (part.turn ?? 0) * share },
            );
          });
          // Their names, over all of it
          PARTS.forEach((part, i) => {
            const share = clamp((loose[i].at - 0.22) * 4);
            if (!part.label || share <= 0 || (narrow && !apart)) return;
            const [px, py] = [part.at[0] + part.to[0] * loose[i].at, part.at[1] + part.to[1] * loose[i].at];
            const text = narrow ? 34 : 25;
            pen.font = `800 ${text}px ${font(10, "nunito").split("px ")[1]}`;
            const wide = pen.measureText(part.label).width + 26;
            pen.globalAlpha = smooth(share);
            pen.fillStyle = "#17324a";
            roundRect(pen, px - wide / 2, py - 30, wide, text * 1.6, 8);
            pen.fill();
            pen.fillStyle = "#ffffff";
            pen.textAlign = "center";
            pen.textBaseline = "middle";
            pen.fillText(part.label, px, py - 30 + text * 0.84);
            pen.globalAlpha = 1;
          });
        },
        { size: u * lerp(1, small, opened.at) },
      );
    },
    tap(x, y) {
      const [hx, hy] = [(x - room.w / 2) / u, (y - ground) / u];
      loose.forEach((spring, i) => {
        const { at } = PARTS[i];
        spring.speed += Math.exp(-((Math.hypot(at[0] - hx, at[1] - hy) / 260) ** 2)) * 7;
      });
    },
    play() {
      apart = !apart;
      return apart ? "Put it back together" : "Take it apart";
    },
  };
};

export default auto;
