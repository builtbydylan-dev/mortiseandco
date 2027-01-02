import {
  CanvasTexture,
  CircleGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  sRGBEncoding,
  type BufferGeometry,
  type Material,
} from "three";
import { centeredText, makeCanvas, roundedRect, type Fonts, type Pen } from "@/lib/canvas";
import { back, BADGE, CARD, front, JOINT, LABEL, RIM, SCREEN, SPEAKER, TAB, type KeyId, type Spot } from "./layout";
import { hole, outline, plate, slab } from "./shapes";

/*
 * The card itself: a pocket-size version of the computer on the homepage. It's two halves that fit into each other
 * like the two pieces of our logo. On the front are a screen, a name and four keys, on the back a label with a code to
 * scan, what it's made for, and four more keys.
 */

const FACE = CARD.depth / 2;
/** How far a key stands out, and how far it can go down. */
export const STANDS = 0.085;
export const GIVES = 0.055;
/** Pixels per unit for anything printed: about as many as a phone that's filled by the card has. */
const SHARP = 560;

const [CREAM, MUSTARD, DARK] = ["#eddcb8", "#cf8a1e", "#1c1510"];
const [ROSE, WALNUT, SAND] = ["#a3283a", "#5b3a26", "#f0e2c6"];
const [INK, PAPER, BALLPOINT] = ["#2b180c", "#fbf3e4", "#24408f"];

/** What's printed on it. */
export type Words = {
  name: string;
  role: string;
  line: string;
  /** Next to the code to scan, and under it. */
  scan: string;
  address: string;
  /** What it's made for, line by line. That changes with the name of the business on the screen. */
  specs: (name: string) => readonly (readonly [what: string, value: string])[];
};
/** What's printed on a key. */
type Cap = { color: string; ink: string; text: string[] | ((pen: Pen) => void) };

const caps: Record<KeyId, Cap> = {
  save: { color: ROSE, ink: PAPER, text: ["SAVE MY CONTACT"] },
  talk: { color: WALNUT, ink: PAPER, text: ["LET’S", "TALK"] },
  work: { color: SAND, ink: INK, text: ["SEE MY", "WORK"] },
  share: { color: WALNUT, ink: PAPER, text: ["SHARE", "CARD"] },
  send: { color: ROSE, ink: PAPER, text: ["SEND THE LINK"] },
  instagram: { color: WALNUT, ink: PAPER, text: drawInstagram },
  facebook: { color: WALNUT, ink: PAPER, text: drawFacebook },
  turn: { color: SAND, ink: INK, text: ["TURN", "OVER"] },
};

/* ---------- what it's made of ---------- */

const linear = (hex: string) => new Color(hex).convertSRGBToLinear();
const plastic = (hex: string, roughness: number) =>
  new MeshStandardMaterial({ color: linear(hex), roughness, envMapIntensity: 0.55 });

type Draw = (pen: Pen, w: number, h: number) => void;

/** Something printed, on a plane of its own. It's drawn in hundredths of a unit, from its top left corner. */
function print({ w, h }: Pick<Spot, "w" | "h">, draw: Draw) {
  const [canvas, pen] = makeCanvas(Math.round(w * SHARP), Math.round(h * SHARP));
  const map = new CanvasTexture(canvas);
  map.encoding = sRGBEncoding;
  map.anisotropy = 8;
  const material = new MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false });
  const printed = {
    mesh: new Mesh(new PlaneGeometry(w, h), material),
    draw(next: Draw) {
      pen.resetTransform();
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.scale(SHARP / 100, SHARP / 100);
      pen.save();
      next(pen, w * 100, h * 100);
      pen.restore();
      map.needsUpdate = true;
    },
  };
  printed.draw(draw);
  return printed;
}

export function buildCard({ screen, fonts, words }: { screen: Material; fonts: Fonts; words: Words }) {
  const card = new Group();
  const top = new Group();
  const bottom = new Group();
  card.add(top, bottom);
  // What's on the back is put together as if it were the front, and then turned around.
  const behindTop = new Group();
  const behindBottom = new Group();
  behindTop.rotation.y = behindBottom.rotation.y = Math.PI;
  top.add(behindTop);
  bottom.add(behindBottom);

  const cream = plastic(CREAM, 0.46);
  const mustard = plastic(MUSTARD, 0.42);
  const dark = plastic(DARK, 0.7);

  const put = (to: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    to.add(mesh);
    return mesh;
  };
  const stick = (to: Group, printed: Mesh, x: number, y: number, turned = 0) => {
    printed.position.set(x, y, FACE + 0.002);
    printed.rotation.z = turned;
    to.add(printed);
  };

  /* ---------- the two halves, each with a shell for the front and one for the back ---------- */

  const [x, y] = [CARD.w / 2, CARD.h / 2];
  const [R, r, slack] = [0.17, 0.05, 0.006];
  const [slot, tab] = [TAB.w / 2 + slack, TAB.w / 2 - slack];
  const upper = outline([
    [-x, JOINT + slack, r],
    [-slot, JOINT + slack, r],
    [-slot, JOINT + TAB.h + slack, r],
    [slot, JOINT + TAB.h + slack, r],
    [slot, JOINT + slack, r],
    [x, JOINT + slack, r],
    [x, y, R],
    [-x, y, R],
  ]);
  const lower = outline([
    [-x, -y, R],
    [x, -y, R],
    [x, JOINT - slack, r],
    [tab, JOINT - slack, r],
    [tab, JOINT + TAB.h - slack, r],
    [-tab, JOINT + TAB.h - slack, r],
    [-tab, JOINT - slack, r],
    [-x, JOINT - slack, r],
  ]);
  const openings = Object.values(front).map(({ x, y, w, h }) => hole(x, y, w + 0.035, h + 0.035, 0.1));
  const [edge, seam, rim] = [0.042, 0.006, 0.014];
  put(top, slab(upper, [hole(0, SCREEN.y, SCREEN.w, SCREEN.h, 0.12)], [0, FACE], edge, seam), cream);
  put(top, slab(upper, [], [-FACE, 0], seam, edge), cream);
  put(bottom, slab(lower, openings, [0, FACE], edge, seam, rim), mustard);
  put(behindBottom, slab(lower, openings, [0, FACE], edge, seam, rim), mustard);
  put(bottom, slab(plate(0, -1, 1.9, 1.3, 0.1), [], [-0.01, 0.01], 0.002, 0.002), dark);

  /* ---------- the screen ---------- */

  const { w, h } = SCREEN;
  const around = plate(0, SCREEN.y, w + 0.24, h + 0.24, 0.17);
  put(top, slab(around, [hole(0, SCREEN.y, w, h, 0.12)], [FACE - 0.03, FACE + 0.05], 0.045, 0.001), cream);
  const inside = hole(0, SCREEN.y, w - RIM * 2, h - RIM * 2, 0.085);
  put(top, slab(plate(0, SCREEN.y, w + 0.02, h + 0.02, 0.12), [inside], [0, 0.085], 0.016, 0.001), dark);
  const glass = new PlaneGeometry(w, h, 24, 16);
  const points = glass.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const [u, v] = [points.getX(i) / (w / 2), points.getY(i) / (h / 2)];
    points.setZ(i, 0.035 * (1 - u * u) * (1 - v * v));
  }
  put(top, glass, screen, 0, SCREEN.y, 0.045).castShadow = false;

  /* ---------- the keys ---------- */

  const keys = {} as Record<KeyId, { mesh: Mesh; say: (text?: string[]) => void }>;
  for (const [side, spots] of [
    [bottom, front],
    [behindBottom, back],
  ] as [Group, Record<string, Spot>][]) {
    for (const [id, { x, y, w, h }] of Object.entries(spots) as [KeyId, Spot][]) {
      const { color, ink, text } = caps[id];
      const shape = slab(plate(0, 0, w, h, 0.085), [], [-0.12, 0], 0.055, 0.002);
      const mesh = put(side, shape, plastic(color, 0.38), x, y, FACE + STANDS);
      const label = (text: Cap["text"]) => (pen: Pen, w: number, h: number) => {
        pen.fillStyle = pen.strokeStyle = ink;
        if (typeof text === "function") {
          pen.translate(w / 2, h / 2);
          return text(pen);
        }
        const size = text.length > 1 ? 9.6 : 13.4;
        text.forEach((line, i) => {
          const middle = h / 2 + (i - (text.length - 1) / 2) * size * 1.28;
          centeredText(pen, line, w / 2, middle, `600 ${size}px ${fonts.mono}`, ink);
        });
      };
      const printed = print({ w: w - 0.1, h: h - 0.1 }, label(text));
      printed.mesh.position.z = 0.002;
      mesh.add(printed.mesh);
      keys[id] = { mesh, say: (next) => printed.draw(label(next ?? text)) };
    }
  }

  /* ---------- printed on the front ---------- */

  const title = print({ w: 1.84, h: 0.56 }, (pen, w) => {
    pen.fillStyle = INK;
    headline(pen, words.name, w / 2, 28, 176, fonts);
    pen.textAlign = "center";
    pen.font = `600 8.4px ${fonts.sans}`;
    pen.fillText(words.role, w / 2, 41.5);
    pen.font = `500 7.3px ${fonts.sans}`;
    pen.fillText(words.line, w / 2, 52);
  });
  stick(bottom, title.mesh, 0, -0.265);

  const badge = print(BADGE, (pen, w, h) => {
    const shine = pen.createLinearGradient(0, 0, 0, h);
    shine.addColorStop(0, "#6d4630");
    shine.addColorStop(1, "#3f2819");
    pen.fillStyle = shine;
    pen.beginPath();
    pen.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0, 0, 7);
    pen.fill();
    pen.strokeStyle = "rgba(241, 220, 173, 0.7)";
    pen.lineWidth = 0.6;
    pen.beginPath();
    pen.ellipse(w / 2, h / 2, w / 2 - 2.6, h / 2 - 2.6, 0, 0, 7);
    pen.stroke();
    centeredText(pen, "M&Co.", w / 2, h / 2 + 0.5, `600 9.6px ${fonts.serif}`, "#f1dcad");
  });
  stick(bottom, badge.mesh, BADGE.x, BADGE.y);
  stick(behindBottom, badge.mesh.clone(), BADGE.x, BADGE.y);

  // A speaker that can be closed, and a light that says it's on.
  const slits = plastic(DARK, 0.7);
  const [open, shut] = [linear(DARK), linear("#c4ab7e")];
  for (let i = 0; i < 7; i++) {
    const slit = plate(SPEAKER.x + (i - 3) * 0.055, SPEAKER.y, 0.022, 0.12, 0.0109, 4);
    put(top, slab(slit, [], [FACE - 0.01, FACE + 0.0015], 0.001, 0.001), slits).castShadow = false;
  }
  const socket = plate(0.8, JOINT + 0.14, 0.088, 0.088, 0.0435, 8);
  put(top, slab(socket, [], [FACE - 0.01, FACE + 0.0015], 0.001, 0.001), dark).castShadow = false;
  const [lit, unlit] = [linear("#ff5a2e"), linear("#4a2216")];
  const bulb = new MeshBasicMaterial({ color: unlit, toneMapped: false });
  put(top, new CircleGeometry(0.029, 24), bulb, 0.8, JOINT + 0.14, FACE + 0.003).castShadow = false;

  /* ---------- printed on the back ---------- */

  const label = print(LABEL, () => {});
  stick(behindTop, label.mesh, LABEL.x, LABEL.y);

  const specs = print({ w: 1.74, h: 0.56 }, () => {});
  stick(behindBottom, specs.mesh, 0, -0.265);

  const scan = print({ w: 1.2, h: 0.12 }, (pen, w, h) =>
    centeredText(pen, words.scan.toUpperCase(), w / 2, h / 2, `600 7.6px ${fonts.mono}`, WALNUT),
  );
  stick(behindTop, scan.mesh, -0.795, LABEL.y, Math.PI / 2);

  const screw = print({ w: 0.13, h: 0.13 }, drawScrew);
  [-1, 1].forEach((side) =>
    [1.61, 0.24].forEach((y, i) => stick(behindTop, screw.mesh.clone(), side * 0.86, y, side * 0.7 + i * 1.1)),
  );

  return {
    card,
    top,
    bottom,
    keys,
    light: (on: boolean) => bulb.color.copy(on ? lit : unlit),
    speaker: (on: boolean) => slits.color.copy(on ? open : shut),

    /** Prints the code that opens this card, and who it's for, if it's for someone. */
    label(code: boolean[][], name: string) {
      label.draw((pen, w, h) => {
        pen.fillStyle = "#fffdf6";
        roundedRect(pen, 0.5, 0.5, w - 1, h - 1, 5);
        pen.fill();
        // In whole pixels, so that no light gets in between two squares.
        const size = Math.floor(((w - 13) * SHARP) / 100 / code.length);
        const margin = Math.round(((w * SHARP) / 100 - size * code.length) / 2);
        pen.save();
        pen.resetTransform();
        pen.fillStyle = DARK;
        code.forEach((row, y) =>
          row.forEach((on, x) => on && pen.fillRect(margin + x * size, margin + y * size, size, size)),
        );
        pen.restore();
        const foot = (w - (margin * 100) / SHARP + h) / 2;
        if (!name) return centeredText(pen, words.address, w / 2, foot, `600 7.6px ${fonts.mono}`, INK);
        // Written on it by hand, not too close to the code: that has to stay easy to scan.
        pen.font = fitting(pen, `for ${name}`, w - 12, (share) => `700 ${14.5 * share}px ${fonts.hand}`);
        pen.translate(w / 2, foot + 0.6);
        pen.rotate(-0.012);
        centeredText(pen, `for ${name}`, 0, 0, pen.font, BALLPOINT);
      });
      specs.draw((pen, w) => {
        pen.strokeStyle = "rgba(43, 24, 12, 0.34)";
        pen.lineWidth = 0.5;
        words.specs(name).forEach(([what, value], i) => {
          const y = 6 + i * 13.4;
          pen.textBaseline = "middle";
          pen.textAlign = "left";
          pen.fillStyle = INK;
          pen.font = `600 6.6px ${fonts.mono}`;
          pen.fillText(what.toUpperCase(), 1, y);
          pen.font = fitting(pen, value, w - 44, (share) => `600 ${8.4 * share}px ${fonts.sans}`);
          pen.fillText(value, 44, y);
          if (!i) return;
          pen.beginPath();
          pen.moveTo(0, y - 7);
          pen.lineTo(w, y - 7);
          pen.stroke();
        });
      });
    },
  };
}

/* ---------- drawing ---------- */

/** A line of text in the cut our serif has for headlines, `wide` from one side to the other. */
function headline(pen: Pen, text: string, x: number, y: number, wide: number, fonts: Fonts) {
  pen.save();
  pen.scale(0.1, 0.1); // the thin lines only get that thin in letters of this size
  pen.font = `500 300px ${fonts.serif}`;
  pen.font = `500 ${(3000 * wide) / pen.measureText(text).width}px ${fonts.serif}`;
  pen.textAlign = "center";
  pen.fillText(text, x * 10, y * 10);
  pen.restore();
}

/** A font as large as there's room for. It's given as a share of what it would be if there were plenty. */
function fitting(pen: Pen, text: string, room: number, font: (share: number) => string) {
  pen.font = font(1);
  return font(Math.min(1, room / pen.measureText(text).width));
}

/** The icons are the ones in ui.tsx, drawn around the middle. */
function icon(pen: Pen) {
  pen.translate(-11.4, -11.4);
  pen.scale(0.95, 0.95);
  pen.lineWidth = 1.9;
  pen.lineCap = pen.lineJoin = "round";
}

function drawInstagram(pen: Pen) {
  icon(pen);
  roundedRect(pen, 3.5, 3.5, 17, 17, 5);
  pen.stroke();
  pen.beginPath();
  pen.arc(12, 12, 4, 0, 7);
  pen.stroke();
  pen.beginPath();
  pen.arc(16.9, 7.1, 1.2, 0, 7);
  pen.fill();
}

function drawFacebook(pen: Pen) {
  icon(pen);
  pen.stroke(
    new Path2D("M17 3.2h-2.4a4.1 4.1 0 0 0-4.1 4.1V10H7.6v3.7h2.9v7.1h3.7v-7.1h2.7l.8-3.7h-3.5V7.7c0-.5.4-.9.9-.9H17z"),
  );
}

function drawScrew(pen: Pen, w: number) {
  const steel = pen.createRadialGradient(w * 0.38, w * 0.34, 0.5, w / 2, w / 2, w / 2);
  steel.addColorStop(0, "#f2e6c8");
  steel.addColorStop(0.55, "#b9a47c");
  steel.addColorStop(1, "#6d5a3c");
  pen.fillStyle = steel;
  pen.beginPath();
  pen.arc(w / 2, w / 2, w / 2 - 1.2, 0, 7);
  pen.fill();
  pen.strokeStyle = "#3a2a18";
  pen.lineWidth = 1.3;
  pen.beginPath();
  pen.moveTo(w / 2 - 3.4, w / 2);
  pen.lineTo(w / 2 + 3.4, w / 2);
  pen.moveTo(w / 2, w / 2 - 3.4);
  pen.lineTo(w / 2, w / 2 + 3.4);
  pen.stroke();
}
