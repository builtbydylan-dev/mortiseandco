import { clamp, smooth } from "@/lib/ease";
import {
  dice,
  disc,
  fill,
  letters as apart,
  put,
  roundRect,
  set,
  sheet,
  Spring,
  stamp,
  TAU,
  MIDDLE,
  type Letter,
  type Lettering,
  type MakeScene,
  type Pen,
  type Press,
  type Room,
} from "./kit";

/* A clothes rail, and the letters are what's on it. The hand goes through them, the way you would. */

/** Paints a piece of cloth `s` large all around 0, 0. */
type Cloth = { seam: string; weave: (pen: Pen, s: number) => void };

const plain = (color: string) => (pen: Pen, s: number) => {
  pen.fillStyle = color;
  pen.fillRect(-s, -s, s * 2, s * 2);
};
const bars = (pen: Pen, s: number, color: string, gap: number, wide: number, down = false) => {
  pen.fillStyle = color;
  for (let at = -s; at < s; at += s * gap) {
    if (down) pen.fillRect(at, -s, s * wide, s * 2);
    else pen.fillRect(-s, at, s * 2, s * wide);
  }
};

const CLOTHS: Cloth[] = [
  // Breton stripes
  { seam: "#1d2c5e", weave: (pen, s) => (plain("#fff8ec")(pen, s), bars(pen, s, "#1d2c5e", 0.13, 0.055)) },
  // Red with white dots
  {
    seam: "#ffb9a8",
    weave(pen, s) {
      plain("#e8371f")(pen, s);
      for (let row = -8; row < 9; row++)
        for (let i = -8; i < 9; i++)
          disc(pen, (i + (row % 2 ? 0.5 : 0)) * s * 0.15, row * s * 0.13, s * 0.032, "#fff8ec");
    },
  },
  // Denim
  {
    seam: "#f0a63a",
    weave(pen, s) {
      plain("#2d5b9e")(pen, s);
      pen.strokeStyle = "rgba(255,255,255,.2)";
      pen.lineWidth = s * 0.008;
      pen.beginPath();
      for (let at = -s * 2; at < s * 2; at += s * 0.028) {
        pen.moveTo(at, -s);
        pen.lineTo(at + s, s);
      }
      pen.stroke();
    },
  },
  // Yellow and black tartan
  {
    seam: "#fff1b8",
    weave(pen, s) {
      plain("#ffc52e")(pen, s);
      for (const down of [false, true]) {
        bars(pen, s, "rgba(30,20,10,.55)", 0.3, 0.1, down);
        bars(pen, s, "rgba(255,255,255,.75)", 0.3, 0.018, down);
        bars(pen, s, "rgba(214,40,30,.6)", 0.3, 0.036, down);
      }
    },
  },
  // Pink with flowers
  {
    seam: "#c02a6c",
    weave(pen, s) {
      plain("#ff8fbf")(pen, s);
      for (let row = -5; row < 6; row++) {
        for (let i = -5; i < 6; i++) {
          const [x, y] = [(i + (row % 2 ? 0.5 : 0)) * s * 0.24, row * s * 0.2];
          for (let p = 0; p < 5; p++)
            disc(
              pen,
              x + Math.cos((p / 5) * TAU) * s * 0.036,
              y + Math.sin((p / 5) * TAU) * s * 0.036,
              s * 0.026,
              "#fff8ec",
            );
          disc(pen, x, y, s * 0.02, "#ffc52e");
        }
      }
    },
  },
  // Green corduroy
  {
    seam: "#9fd8a6",
    weave: (pen, s) => (
      plain("#1c7a4a")(pen, s),
      bars(pen, s, "rgba(255,255,255,.16)", 0.062, 0.022, true),
      bars(pen, s, "rgba(0,30,10,.3)", 0.062, 0.012, true)
    ),
  },
  // Leopard
  {
    seam: "#5a3212",
    weave(pen, s) {
      const roll = dice("spots");
      plain("#f0b458")(pen, s);
      for (let i = 0; i < 210; i++) {
        const [x, y, r] = [roll.between(-1, 1) * s, roll.between(-1, 1) * s, s * roll.between(0.02, 0.042)];
        pen.fillStyle = "#b9702a";
        pen.beginPath();
        pen.ellipse(x, y, r, r * 0.8, roll() * TAU, 0, TAU);
        pen.fill();
        pen.strokeStyle = "#3a1f0c";
        pen.lineWidth = r * 0.55;
        pen.beginPath();
        pen.arc(x, y, r, roll() * TAU, roll() * TAU + 2.6);
        pen.stroke();
      }
    },
  },
  // Black and white checks
  {
    seam: "#1a1720",
    weave(pen, s) {
      plain("#fffdf8")(pen, s);
      pen.fillStyle = "#1a1720";
      const side = s * 0.085;
      for (let row = -12; row < 13; row++)
        for (let i = -12; i < 13; i++) if ((row + i) % 2) pen.fillRect(i * side, row * side, side, side);
    },
  },
];

/** What else is on the rail: drawn from 0, 0, the middle of its neck, and about 300 long. */
const CLOTHES = [
  // A dress
  "M-34 4C-20 16 20 16 34 4L46 14C44 40 42 62 38 88C60 150 82 230 92 292C40 310-40 310-92 292C-82 230-60 150-38 88C-42 62-44 40-46 14Z",
  // A shirt
  "M-30 2C-16 12 16 12 30 2L74 22L112 92L82 112L66 88V236H-66V88L-82 112L-112 92L-74 22Z",
  // Overalls
  "M-40 4H-22V56H22V4H40V60L56 90V300H8L0 150L-8 300H-56V90L-40 60Z",
  // A coat
  "M-32 2L0 60L32 2L78 24L104 180L74 188L64 120L74 290H-74L-64 120L-74 188L-104 180L-78 24Z",
];

type Hung = {
  x: number;
  /** Where it's hanging now, along the rail, and how it swings. */
  slide: Spring;
  swing: Spring;
  rail: number;
  /** From the rail to the hanger's bar, and that bar's width. */
  drop: number;
  bar: number;
  reach: number;
  letter?: Letter;
  what?: number;
  put: (pen: Pen) => void;
};

const shop: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let letters: Lettering;
  let hung: Hung[] = [];
  let rails: number[] = [];
  let season = 0;
  /** Seconds since everything started going off to the side for something new. */
  let changing: number | undefined;

  const cloth = (at: number) => CLOTHS[(at * 3 + season * 5 + Math.floor(at / 8)) % CLOTHS.length];

  /** A shape cut out of cloth: `cut` draws it once in black, and once as an outline to sew along. */
  function sew(
    { pen, layer, lay }: Press,
    { seam, weave }: Cloth,
    s: number,
    cut: (pen: Pen, stitch: boolean) => void,
  ) {
    const piece = layer((press) => {
      cut(press.pen, false);
      press.pen.globalCompositeOperation = "source-in";
      press.lay(layer((bolt) => weave(bolt.pen, s)));
    });
    pen.globalAlpha = 0.24;
    lay(
      layer((press) => {
        press.pen.fillStyle = "#3a2470";
        cut(press.pen, false);
      }),
      s * 0.03,
      s * 0.045,
    );
    pen.globalAlpha = 1;
    lay(piece);
    // Its hem: inside the shape only
    lay(
      layer((press) => {
        press.pen.setLineDash([s * 0.026, s * 0.02]);
        press.pen.lineCap = "butt";
        press.pen.strokeStyle = seam;
        press.pen.lineWidth = s * 0.012;
        cut(press.pen, true);
        press.pen.globalCompositeOperation = "destination-in";
        press.lay(piece);
      }),
    );
  }

  function dress(it: Hung, at: number) {
    const { size } = letters;
    const { letter, what = 0 } = it;
    if (letter) {
      it.put = stamp(letter, letters, room.scale, (press) =>
        sew(press, cloth(at), size, (pen, stitch) => {
          pen.font = letters.font;
          pen.textBaseline = "alphabetic";
          const [x, y] = [-letter.w / 2, size * MIDDLE];
          if (!stitch) return pen.fillText(letter.text, x, y);
          // Sewn a little inside its edge
          pen.save();
          pen.translate(0, -size * 0.004);
          pen.scale(0.93, 0.95);
          pen.strokeText(letter.text, x, y);
          pen.restore();
        }),
      );
    } else {
      const s = (size * 1.02) / 300;
      it.put = stamp({ text: "", w: size * 0.9 }, letters, room.scale, (press) =>
        sew(press, cloth(at + 3), size, (pen, stitch) => {
          pen.save();
          pen.translate(0, -150 * s);
          pen.scale(s, s);
          if (stitch) {
            pen.lineWidth = 4;
            pen.setLineDash([9, 7]);
            pen.translate(0, 8);
            pen.scale(0.93, 0.95);
            pen.stroke(new Path2D(CLOTHES[what]));
          } else fill(pen, "#000", CLOTHES[what]);
          pen.restore();
        }),
      );
    }
  }

  return {
    fit(next) {
      room = next;
      const { free, narrow, w, h } = room;
      const [, pen] = sheet(1, 1);
      // Every line has a rail above it.
      const box = { ...free, x: free.x + 4, w: free.w - 8, y: free.y + free.h * 0.13, h: free.h * 0.83 };
      letters = set(pen, name, { font, box, lines: narrow ? 4 : 2, leading: 1.34, largest: h * 0.36 });
      const { size, lines } = letters;
      rails = lines.map(({ y }) => y - size * 0.99);
      hung = [];
      for (const letter of apart(pen, letters)) {
        const top = pen.measureText(letter.text).actualBoundingBoxAscent;
        const x = letter.x + letter.w / 2;
        hung.push({
          x,
          slide: new Spring(0, 40, 9),
          swing: new Spring(roll.between(-0.2, 0.2), 38, 1.8),
          rail: rails[letter.line],
          drop: letter.y - top - rails[letter.line] + size * 0.02,
          bar: Math.max(letter.w * 0.62, size * 0.2),
          reach: letter.w,
          letter,
          put: () => {},
        });
      }
      // Real clothes from there to both ends, a little way off so the name stays clear of them
      lines.forEach((line, row) => {
        const wide = size * 0.72;
        for (const side of [-1, 1]) {
          const from = side < 0 ? line.x : line.x + line.w;
          for (let i = 0; i < 9; i++) {
            const x = from + side * (wide * 1.15 + i * wide);
            if (x < -wide || x > w + wide) break;
            hung.push({
              x,
              slide: new Spring(0, 40, 9),
              swing: new Spring(roll.between(-0.2, 0.2), 38, 1.8),
              rail: rails[row],
              drop: size * 0.24,
              bar: size * 0.34,
              reach: wide,
              what: Math.floor(roll() * CLOTHES.length),
              put: () => {},
            });
          }
        }
      });
      hung.forEach(dress);
    },
    step({ dt, hand }) {
      if (changing !== undefined) {
        const before = changing;
        changing += dt;
        if (before < 0.55 && changing >= 0.55) {
          season++;
          hung.forEach(dress);
        }
        for (const it of hung) it.swing.speed += (changing < 0.5 ? 3.4 : changing < 1 ? -2 : 0) * dt * 3;
        if (changing > 1.15) changing = undefined;
      }
      const { size } = letters;
      for (const it of hung) {
        const [dx, dy] = [it.x + it.slide.at - hand.x, it.rail + size * 0.62 - hand.y];
        const near = Math.exp(-((dx / (it.reach * 0.8)) ** 2) - (dy / (size * 0.6)) ** 2);
        // They make way, and swing the way the hand goes.
        it.slide.to = near * Math.sign(dx) * size * 0.07;
        it.swing.speed -= near * clamp(hand.vx / 300, -5, 5) * dt * 9;
        it.slide.step(dt);
        it.swing.step(dt);
      }
    },
    draw(pen) {
      const { w, h } = room;
      const { size } = letters;
      pen.fillStyle = "#cdbdf5";
      pen.fillRect(0, 0, w, h);
      const away =
        changing === undefined
          ? 0
          : changing < 0.55
            ? -smooth(changing / 0.55) * w * 1.25
            : (1 - smooth((changing - 0.55) / 0.6)) * w * 1.25;
      rails.forEach((y) => {
        const thick = Math.max(5, size * 0.04);
        pen.fillStyle = "rgba(58,36,112,.2)";
        pen.fillRect(0, y + thick * 1.6, w, thick);
        pen.fillStyle = "#8d8a99";
        pen.fillRect(0, y - thick / 2, w, thick);
        pen.fillStyle = "#f7f5ff";
        pen.fillRect(0, y - thick / 2 + thick * 0.16, w, thick * 0.26);
      });
      for (const it of hung) {
        const { x, slide, swing, rail, drop, bar, letter } = it;
        put(
          pen,
          x + slide.at + away,
          rail,
          () => {
            hanger(pen, drop, bar, !!letter);
            if (letter) put(pen, 0, letter.y - rail - size * MIDDLE, () => it.put(pen));
            else put(pen, 0, drop + size * 0.51, () => it.put(pen));
          },
          { turn: swing.at },
        );
      }
    },
    tap(x, y) {
      for (const it of hung) {
        const near = Math.exp(
          -(((it.x - x) / it.reach) ** 2) - ((it.rail + letters.size * 0.6 - y) / letters.size) ** 2,
        );
        it.swing.speed += near * (it.x > x ? -4 : 4);
      }
    },
    play() {
      changing ??= 0;
    },
  };

  /** Its hook is over the rail at 0, 0. Letters are held by two clips. */
  function hanger(pen: Pen, drop: number, bar: number, clips: boolean) {
    const { size } = letters;
    const hook = size * 0.045;
    pen.strokeStyle = "#5c5470";
    pen.lineWidth = Math.max(2, size * 0.014);
    pen.lineCap = pen.lineJoin = "round";
    pen.beginPath();
    pen.arc(0, 0, hook, Math.PI, TAU + 0.6);
    pen.quadraticCurveTo(0, hook * 1.8, 0, hook * 2.6);
    if (clips) {
      pen.lineTo(0, drop - size * 0.05);
      pen.moveTo(-bar / 2, drop - size * 0.05);
      pen.lineTo(bar / 2, drop - size * 0.05);
      pen.stroke();
      for (const side of [-1, 1]) {
        pen.fillStyle = "#e84a2f";
        roundRect(pen, side * bar * 0.42 - size * 0.02, drop - size * 0.075, size * 0.04, size * 0.085, size * 0.008);
        pen.fill();
      }
    } else {
      pen.lineTo(0, drop - size * 0.02);
      pen.moveTo(-bar * 0.62, drop + size * 0.075);
      pen.lineTo(0, drop - size * 0.02);
      pen.lineTo(bar * 0.62, drop + size * 0.075);
      pen.stroke();
    }
  }
};

export default shop;
