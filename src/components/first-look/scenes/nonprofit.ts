import { clamp } from "@/lib/ease";
import { fit as arrange } from "../fit";
import {
  dice,
  disc,
  fill,
  natural,
  put,
  roundRect,
  Spring,
  TAU,
  tiles,
  type MakeScene,
  type Pen,
  type Room,
} from "./kit";

/* A crowd holding up the name, one letter each. They do the wave when the hand goes by. */

const SKIN = ["#f8d6ba", "#efbd97", "#d99c6d", "#b87748", "#8c5330", "#5e3620"];
const HAIR = ["#1e1512", "#3b2416", "#6a3d1d", "#a9652b", "#dfae4c", "#9a9aa2", "#bd431d"];
const SHIRTS = ["#ee5a3c", "#1f8a8a", "#23408e", "#fffaf0", "#8a4fc4", "#2f9e5b", "#f59a23", "#e0447c"];
const HEARTS = ["#ff6f52", "#36b8b0", "#ff6f52", "#e0447c"];

/**
 * Somebody seen from the front, 100 wide. The chin is at 0, 0, the card is 92 high and its lower edge is at -72.
 */
type Person = {
  x: number;
  y: number;
  row: number;
  letter: string;
  skin: string;
  hair: string;
  style: number;
  shirt: string;
  stripes: boolean;
  /** The color of the card they're holding. The ones without one wave. */
  card?: string;
  glasses: boolean;
  phase: number;
  up: Spring;
  tilt: number;
};

const nonprofit: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let people: Person[] = [];
  let u = 1;
  let clock = 0;
  let wave: number | undefined = -0.3;
  let ledge = 0;

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h, words } = room;
      ledge = words.y - h * 0.035;
      const high = ledge - free.y;
      // A row needs 172 for its cards and faces; the last one also shows its shoulders.
      const tall = (rows: number) => rows * 172 + 38;
      const lines = arrange(
        name,
        { leading: 1, lines: narrow ? 5 : 3, tallest: 0.6 },
        free.w / high,
        (text) => (tiles(text).length * 100) / 185,
      ).lines.map(tiles);
      const longest = Math.max(...lines.map((line) => line.length));
      u = Math.min(free.w / (longest * 100), high / tall(lines.length), h * 0.0036);
      const step = 100 * u;
      people = [];
      // More of them behind the ones with letters, where there's room
      const more = Math.min(3, Math.floor((high * 0.94 - tall(lines.length) * u) / (172 * u)));
      for (let i = 0; i < more; i++) lines.unshift(Array(lines[0].length).fill(""));
      lines.forEach((line, row) => {
        const y = ledge - (38 + (lines.length - 1 - row) * 172) * u;
        const left = w / 2 - (line.length * step) / 2 + step / 2;
        const extra = Math.ceil((left + step) / step);
        for (let i = -extra; i < line.length + extra; i++) {
          const letter = line[i]?.trim() ?? "";
          people.push({
            x: left + i * step,
            y,
            row,
            letter,
            skin: roll.one(SKIN),
            hair: roll.one(HAIR),
            style: Math.floor(roll() * 9),
            shirt: roll.one(SHIRTS),
            stripes: roll() < 0.22,
            card: letter ? "#fffdf6" : row >= more ? roll.one(HEARTS) : undefined,
            glasses: roll() < 0.16,
            phase: roll() * TAU,
            up: new Spring(0, 120, 8),
            tilt: roll.between(-0.05, 0.05),
          });
        }
      });
    },
    step({ now, dt, hand }) {
      clock = now;
      if (wave !== undefined) {
        wave += dt * 0.85;
        if (wave > 1.4) wave = undefined;
      }
      for (const person of people) {
        const near = Math.exp(-(((person.x - hand.x) / (120 * u)) ** 2)) * (hand.here ? 1 : 0.7);
        const passing = wave === undefined ? 0 : Math.exp(-(((person.x / room.w - wave) / 0.09) ** 2));
        person.up.to = near * 20 + passing * 34;
        person.up.step(dt);
      }
    },
    draw(pen) {
      const { w, h } = room;
      pen.fillStyle = "#ffcf33";
      pen.fillRect(0, 0, w, h);
      // Rays behind them
      pen.fillStyle = "#ffdb62";
      const [cx, cy] = [w / 2, ledge];
      for (let i = 0; i < 24; i += 2) {
        const [a, b] = [i, i + 1].map((n) => (n / 24) * TAU + clock * 0.025);
        const far = Math.hypot(w, h);
        pen.beginPath();
        pen.moveTo(cx, cy);
        pen.lineTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far);
        pen.lineTo(cx + Math.cos(b) * far, cy + Math.sin(b) * far);
        pen.fill();
      }
      for (const person of people) {
        const bob = Math.sin(clock * 2.2 + person.phase) * 2.2;
        put(pen, person.x, person.y - (person.up.at + bob) * u, () => drawPerson(pen, person), {
          size: u,
          turn: person.tilt * 0.4 + Math.sin(clock * 1.7 + person.phase) * 0.012,
        });
      }
      pen.fillStyle = "#0d3f47";
      pen.fillRect(0, ledge, w, h - ledge);
      pen.fillStyle = "#ee5a3c";
      pen.fillRect(0, ledge, w, Math.max(6, h * 0.011));
    },
    tap(x) {
      wave = x / room.w - 0.12;
      for (const person of people) person.up.speed += Math.exp(-(((person.x - x) / (160 * u)) ** 2)) * 260;
    },
    play: () => void (wave = -0.15),
  };

  function drawPerson(pen: Pen, person: Person) {
    const { skin, hair, style, shirt, stripes, letter, tilt, card } = person;
    // Hair that falls behind the shoulders
    natural(() => {
      if (style === 1) fill(pen, hair, "M-32-34C-34-66 34-66 32-34C36 0 36 26 30 44H-30C-36 26-36 0-32-34Z");
      if (style === 2) disc(pen, 0, -36, 42, hair);
      if (style === 3) disc(pen, 0, -66, 15, hair);
    });
    if (style === 6)
      fill(
        pen,
        shirt === "#fffaf0" ? "#36b8b0" : "#2b4a9b",
        "M-34-30C-36-70 36-70 34-30C38 4 44 26 46 52H-46C-44 26-38 4-34-30Z",
      );

    pen.lineCap = "round";
    for (const side of [-1, 1]) {
      // Arms: the sleeve first, then the rest
      const [ex, ey] = [side * 47, -18];
      const hand = card ? [side * 38, -74] : [side * (43 + Math.sin(clock * 5 + person.phase) * 7), -82];
      natural(() => (pen.strokeStyle = skin));
      pen.lineWidth = 15;
      pen.lineJoin = "round";
      pen.beginPath();
      pen.moveTo(side * 38, 44);
      pen.lineTo(ex, ey);
      pen.lineTo(hand[0], hand[1]);
      pen.stroke();
      pen.strokeStyle = shirt;
      pen.lineWidth = 21;
      pen.beginPath();
      pen.moveTo(side * 35, 46);
      pen.lineTo(side * 43, 14);
      pen.stroke();
    }
    fill(pen, shirt, "M-46 260V56C-46 32-28 20 0 20S46 32 46 56V260Z");
    if (stripes) {
      pen.fillStyle = "rgba(0,0,0,.2)";
      for (const y of [44, 62, 80, 98]) pen.fillRect(-46, y, 92, 7);
    }
    natural(() => drawHead(pen, person));
    if (style === 5) fill(pen, "#ee5a3c", "M-27-32C-28-60 28-60 27-32H44C46-26 40-26 34-27H-27Z");
    if (style === 6)
      fill(
        pen,
        shirt === "#fffaf0" ? "#36b8b0" : "#2b4a9b",
        "M-30-20C-34-64 34-64 30-20C26-48-26-48-30-20ZM-30-20C-26 10 26 10 30-20C34 16 14 20 0 20S-34 16-30-20Z",
      );
    natural(() => drawFace(pen, person));

    if (!card) {
      for (const side of [-1, 1]) {
        natural(() => disc(pen, side * (43 + Math.sin(clock * 5 + person.phase) * 7), -85, 10, skin));
      }
      return;
    }
    // The card, and the fingers that hold it
    put(
      pen,
      0,
      -118,
      () => {
        pen.fillStyle = "rgba(90,50,0,.25)";
        roundRect(pen, -43, -42, 92, 92, 5);
        pen.fill();
        pen.fillStyle = card;
        roundRect(pen, -46, -46, 92, 92, 5);
        pen.fill();
        if (letter) {
          pen.fillStyle = "#0d3f47";
          pen.font = font(82);
          pen.textAlign = "center";
          pen.textBaseline = "alphabetic";
          const { width, actualBoundingBoxAscent: high, actualBoundingBoxDescent: low } = pen.measureText(letter);
          const size = Math.min(1, 80 / width, 78 / (high + low));
          if (size < 1) pen.font = font(82 * size);
          pen.fillText(letter, 0, ((high - low) / 2) * size);
        } else {
          fill(pen, "#fffdf6", "M0 28C-44 0-34-30-14-28C-4-27 0-18 0-14C0-18 4-27 14-28C34-30 44 0 0 28Z");
        }
      },
      { turn: tilt },
    );
    for (const side of [-1, 1]) {
      natural(() => (pen.fillStyle = skin));
      roundRect(pen, side * 38 - 8, -86, 16, 20, 7);
      pen.fill();
    }
  }

  function drawHead(pen: Pen, { skin, hair, style }: Person) {
    pen.fillStyle = skin;
    roundRect(pen, -10, -12, 20, 40, 9);
    pen.fill();
    pen.fillStyle = "rgba(60,20,0,.16)";
    pen.beginPath();
    pen.ellipse(0, 7, 13, 6, 0, 0, TAU);
    pen.fill();
    pen.fillStyle = skin;
    pen.beginPath();
    pen.ellipse(0, -24, 25, 28, 0, 0, TAU);
    pen.fill();
    for (const side of [-1, 1]) disc(pen, side * 25, -22, 5.4, skin);

    // The rest of the hair
    if (style === 0) fill(pen, hair, "M-27-24C-32-62 32-62 27-24C24-40 12-42 0-42S-24-40-27-24Z");
    if (style === 1) fill(pen, hair, "M-28-18C-32-60 32-60 28-18C24-36 10-42-6-44C-14-36-24-30-28-18Z");
    if (style === 2) fill(pen, hair, "M-28-26C-30-56 30-56 28-26C18-40-18-40-28-26Z");
    if (style === 3) fill(pen, hair, "M-27-22C-32-60 32-60 27-22C22-42-22-42-27-22Z");
    if (style === 4) fill(pen, hair, "M-26-14C-24 14 24 14 26-14C20-6 10-10 0-10S-20-6-26-14Z");
  }

  /** The eyes and the mouth, and hair that hangs over them. */
  function drawFace(pen: Pen, { hair, style, glasses, phase, up }: Person) {
    const joy = clamp(up.at / 20);
    if (style === 7)
      for (const [x, y] of [
        [-24, -38],
        [-13, -50],
        [1, -54],
        [15, -50],
        [25, -38],
      ])
        disc(pen, x, y, 11, hair);
    if (style === 8)
      fill(pen, hair, "M-28-20C-34-58 10-66 28-46C34-38 28-28 28-20C22-34 4-34-8-42C-16-34-24-34-28-20Z");

    // The face
    const ink = "#2a1712";
    pen.strokeStyle = pen.fillStyle = ink;
    pen.lineWidth = 3.2;
    const blink = Math.sin(clock * 0.9 + phase * 3) > 0.985;
    for (const side of [-1, 1]) {
      pen.beginPath();
      if (joy > 0.5 || blink) pen.arc(side * 9.5, -21, 4.4, Math.PI * 1.1, Math.PI * 1.9);
      else pen.arc(side * 9.5, -24, 0.6, 0, TAU);
      pen.stroke();
    }
    if (glasses) {
      pen.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        disc(pen, side * 10, -24, 8);
        pen.stroke();
      }
    }
    if (joy > 0.5) {
      fill(pen, "#8f1d22", "M-9-12H9C9-1-9-1-9-12Z");
      pen.fillStyle = "#fff";
      pen.fillRect(-7, -12, 14, 3);
    } else {
      pen.lineWidth = 3;
      pen.beginPath();
      pen.arc(0, -15, 8, 0.35, Math.PI - 0.35);
      pen.stroke();
    }
  }
};

export default nonprofit;
