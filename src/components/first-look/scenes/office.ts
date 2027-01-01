import { clamp } from "@/lib/ease";
import { dice, dyed, put, set, sheet, Spring, write, type Lettering, type MakeScene, type Pen, type Room } from "./kit";

/*
 * A name cut into stone. The light is where the hand is, so the letters turn as you go around them. Every dot of
 * the stone knows which way it faces, and how bright it is comes from that.
 */

/** The most dots of stone to light, sixty times a second. */
const DOTS = 330_000;

const office: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let stone: HTMLCanvasElement;
  let on: Pen;
  let image: ImageData;
  let pixels: Uint32Array;
  /** What color the stone is where the light falls straight on it. */
  let color = [0, 0, 0];
  /** Which way each dot faces, how light the stone is there, and whether gold leaf goes in it. */
  let across: Float32Array;
  let down: Float32Array;
  let tone: Float32Array;
  let deep: Float32Array;
  let clock = 0;
  let gold = 0;
  let gilded = true;
  let pour = 0;
  const lamp = { x: new Spring(0, 34, 9), y: new Spring(0, 34, 9) };
  let leaves: { x: number; y: number; turn: number; size: number; phase: number }[] = [];

  function carve() {
    const { w, h } = room;
    const { width, height } = stone;
    const small = width / w;
    // Letters with sloping sides: cut out smaller and smaller, each a little deeper
    const height_ = new Float32Array(width * height);
    const steps = 9;
    const bevel = Math.max(2.4, letters.size * 0.062);
    const [, pen] = sheet(w, h, small);
    pen.lineJoin = "miter";
    pen.miterLimit = 3;
    for (let i = 0; i < steps; i++) {
      pen.clearRect(0, 0, w, h);
      pen.globalCompositeOperation = "source-over";
      pen.fillStyle = "#000";
      write(pen, letters);
      if (i) {
        pen.globalCompositeOperation = "destination-out";
        pen.lineWidth = (i / steps) * bevel * 2;
        write(pen, letters, "stroke");
      }
      const { data } = pen.getImageData(0, 0, width, height);
      for (let at = 0; at < height_.length; at++) height_[at] -= data[at * 4 + 3] / 255 / steps;
    }
    const cut = height_.slice();
    // The rough face of the stone, and the joints between its blocks
    const grain = new Float32Array(width * height);
    for (let at = 0; at < grain.length; at++) grain[at] = roll();
    const soft = blur(blur(grain, width, height, 1), width, height, 1);
    const wide = blur(blur(grain, width, height, 5), width, height, 5);
    const course = height / (room.narrow ? 7 : 5);
    for (let y = 0; y < height; y++) {
      const row = Math.floor(y / course);
      const edge = Math.min(y % course, course - (y % course));
      for (let x = 0; x < width; x++) {
        const at = y * width + x;
        const long = width / (room.narrow ? 1.7 : 3.1);
        const along = (x + (row % 2 ? long * 0.5 : long * 0.13)) % long;
        const side = Math.min(along, long - along);
        height_[at] += (soft[at] - 0.5) * 0.2 + (wide[at] - 0.5) * 0.8;
        const joint = Math.min(edge, side);
        if (joint < 2.6 && cut[at] > -0.02) height_[at] -= (1 - joint / 2.6) * 0.42;
      }
    }
    const strength = 0.9 * (bevel * small * 0.36 + 1.4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const at = y * width + x;
        const [l, r] = [height_[y * width + Math.max(0, x - 1)], height_[y * width + Math.min(width - 1, x + 1)]];
        const [u, d] = [height_[Math.max(0, y - 1) * width + x], height_[Math.min(height - 1, y + 1) * width + x]];
        const [nx, ny] = [(l - r) * strength, (u - d) * strength];
        const long = 1 / Math.hypot(nx, ny, 1);
        across[at] = nx * long;
        down[at] = ny * long;
        tone[at] = 1 + (soft[at] - 0.5) * 0.42 + (wide[at] - 0.5) * 0.9;
        deep[at] = clamp(-cut[at] * 1.05);
      }
    }
  }

  /** Gold leaf goes in from the left: how much of it there is at this column. */
  function light() {
    const { width, height } = stone;
    const small = width / room.w;
    const [lx, ly] = [lamp.x.at * small, lamp.y.at * small];
    const lz = Math.min(width, height) * 0.42;
    const front = gold * (width * 1.3);
    const [red, green, blue] = color;
    for (let y = 0; y < height; y++) {
      const dy = ly - y;
      for (let x = 0; x < width; x++) {
        const at = y * width + x;
        const dx = lx - x;
        const near = 1 / Math.sqrt(dx * dx + dy * dy + lz * lz);
        const nx = across[at];
        const ny = down[at];
        const nz = Math.sqrt(1 - nx * nx - ny * ny);
        let bright = (dx * nx + dy * ny + lz * nz) * near;
        bright = bright < 0 ? 0 : bright;
        const fall = 0.62 + 0.52 * lz * near;
        const cut = deep[at];
        const shade = (0.44 + 0.72 * bright * fall) * tone[at] * (1 - cut * 0.34);
        let r = red * shade;
        let g = green * shade;
        let b = blue * shade;
        if (cut > 0.04 && x < front) {
          const much = Math.min(1, cut * 6) * Math.min(1, (front - x) / 60);
          const shine = bright ** 14 * 150;
          r += (250 * (0.3 + bright * 0.9) + shine - r) * much;
          g += (182 * (0.26 + bright * 0.9) + shine - g) * much;
          b += (58 * (0.2 + bright * 0.8) + shine * 0.7 - b) * much;
        }
        pixels[at] = 0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r);
      }
    }
    on.putImageData(image, 0, 0);
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h } = room;
      const small = Math.min(1, Math.sqrt((DOTS * room.effort) / (w * h)));
      [stone, on] = sheet(w, h, small);
      image = on.createImageData(stone.width, stone.height);
      pixels = new Uint32Array(image.data.buffer);
      const hex = parseInt(dyed("#f0e8d9", "#507c69").slice(1), 16);
      color = [hex >> 16, (hex >> 8) & 255, hex & 255];
      const count = stone.width * stone.height;
      [across, down, tone, deep] = [0, 0, 0, 0].map(() => new Float32Array(count));
      const box = { ...free, y: free.y + free.h * 0.06, h: free.h * 0.84 };
      letters = set(on, name.toUpperCase(), { font, box, lines: narrow ? 5 : 3, leading: 1.06, largest: h * 0.36 });
      carve();
      lamp.x.at = lamp.x.to = w * 0.1;
      lamp.y.at = lamp.y.to = h * 0.1;
      leaves = Array.from({ length: narrow ? 13 : 20 }, (_, i) => ({
        x: w * (narrow ? 0.9 : 0.96) - i * w * (narrow ? 0.045 : 0.021) + roll.between(-20, 20),
        y: -h * 0.02 + i * h * 0.012 + roll.between(-0.03, 0.1) * h,
        turn: roll.between(0.6, 2.2),
        size: Math.min(w, h) * roll.between(0.0017, 0.0027),
        phase: roll() * 6,
      }));
    },
    step({ now, dt, hand }) {
      clock = now;
      lamp.x.to = hand.x;
      lamp.y.to = hand.y;
      lamp.x.step(dt);
      lamp.y.step(dt);
      if (clock > 0.7) pour = clamp(pour + (gilded ? dt / 1.6 : -dt / 0.8));
      gold = pour;
    },
    draw(pen) {
      const { w, h, words } = room;
      light();
      pen.imageSmoothingQuality = "high";
      pen.drawImage(stone, 0, 0, w, h);
      // The shadow of a branch that hangs over it
      pen.fillStyle = "rgba(44,38,58,.17)";
      const sway = Math.sin(clock * 0.8) * 0.05;
      for (const { x, y, turn, size, phase } of leaves) {
        put(pen, x + Math.sin(clock * 0.8 + phase) * 6, y + Math.sin(clock * 1.1 + phase) * 4, () => leaf(pen), {
          turn: turn + sway + Math.sin(clock * 1.3 + phase) * 0.07,
          size,
        });
      }
      pen.fillStyle = "#1c2a24";
      pen.fillRect(0, words.y - h * 0.035, w, h);
      pen.fillStyle = "#c9a24a";
      pen.fillRect(0, words.y - h * 0.035, w, 3);
    },
    play() {
      gilded = !gilded;
      return gilded ? "Back to stone" : "Add gold leaf";
    },
  };
};

function leaf(pen: Pen) {
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.bezierCurveTo(-26, 24, -24, 66, 0, 96);
  pen.bezierCurveTo(24, 66, 26, 24, 0, 0);
  pen.fill();
}

/** Every dot becomes the average of the ones around it. */
function blur(from: Float32Array, width: number, height: number, r: number) {
  const pass = (source: Float32Array, length: number, rows: number, step: number, next: number) => {
    const to = new Float32Array(source.length);
    for (let row = 0; row < rows; row++) {
      let sum = 0;
      const start = row * next;
      const get = (i: number) => source[start + clamp(i, 0, length - 1) * step];
      for (let i = -r; i <= r; i++) sum += get(i);
      for (let i = 0; i < length; i++) {
        to[start + i * step] = sum / (r * 2 + 1);
        sum += get(i + r + 1) - get(i - r);
      }
    }
    return to;
  };
  return pass(pass(from, width, height, 1, width), height, width, width, 1);
}

export default office;
