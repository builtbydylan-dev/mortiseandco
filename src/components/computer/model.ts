import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  ShadowMaterial,
  sRGBEncoding,
  type BufferGeometry,
  type Material,
  type MeshStandardMaterialParameters,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { centeredText, makeCanvas, type Fonts, type Pen } from "@/lib/canvas";
import { stickers } from "./stickers";

/*
 * The computer: a cream case with a walnut foot, a curved screen, three keys, a brass nameplate, a
 * ticker and a side full of stickers. It is about two units wide and faces +z.
 */

export type Key = "left" | "right" | "enter";

/** Where a key's face rests, along z. */
export const KEY_REST = 1.08;

const plain = (color: number, roughness = 0.5, more: MeshStandardMaterialParameters = {}) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0, envMapIntensity: 0.55, ...more });

const box = (w: number, h: number, d: number, radius = 0.04, smoothness = 3) =>
  new RoundedBoxGeometry(w, h, d, smoothness, radius);

/** Something drawn on a canvas, as a texture. */
function drawn(width: number, height: number, draw: (pen: Pen, w: number, h: number) => void) {
  const [canvas, pen] = makeCanvas(width, height);
  draw(pen, width, height);
  const texture = new CanvasTexture(canvas);
  texture.encoding = sRGBEncoding;
  texture.anisotropy = 4;
  return texture;
}

/** Adds a rounded rectangle, centered on zero, to a shape or a hole. */
function roundedOutline<T extends Path>(path: T, w: number, h: number, r: number) {
  const [x, y] = [-w / 2, -h / 2];
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

/** Walnut grain. The "random" numbers are the same every time, so it always matches the still picture. */
function grain(pen: Pen, w: number, h: number) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  pen.fillStyle = "#5b3a26";
  pen.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const [y, depth, wave, shift] = [random() * h, 2 + random() * 6, 0.004 + random() * 0.01, random() * 7];
    pen.strokeStyle = random() < 0.5 ? "rgba(40,22,12,.35)" : "rgba(132,90,58,.28)";
    pen.lineWidth = 0.6 + random() * 1.8;
    pen.beginPath();
    for (let x = 0; x <= w; x += 8) pen.lineTo(x, y + Math.sin(x * wave + shift) * depth);
    pen.stroke();
  }
}

/** Reflections and a soft dark rim, in front of the screen. */
function glass(pen: Pen, w: number, h: number) {
  const rim = pen.createRadialGradient(w / 2, h / 2, 98, w / 2, h / 2, 192);
  rim.addColorStop(0, "rgba(12,6,2,0)");
  rim.addColorStop(1, "rgba(12,6,2,.5)");
  pen.fillStyle = rim;
  pen.fillRect(0, 0, w, h);
  const shine = pen.createLinearGradient(0, 0, 200, 220);
  shine.addColorStop(0, "rgba(255,248,236,.18)");
  shine.addColorStop(0.42, "rgba(255,248,236,.04)");
  shine.addColorStop(0.43, "rgba(255,255,255,0)");
  pen.fillStyle = shine;
  pen.fillRect(0, 0, w, h);
}

function nameplate(pen: Pen, w: number, h: number, fonts: Fonts) {
  const brass = pen.createLinearGradient(0, 0, 0, h);
  brass.addColorStop(0, "#f0d28e");
  brass.addColorStop(0.5, "#c99a4a");
  brass.addColorStop(1, "#8a6528");
  pen.fillStyle = brass;
  pen.beginPath();
  pen.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, 7);
  pen.fill();
  pen.strokeStyle = "rgba(60,36,14,.55)";
  pen.lineWidth = 6;
  pen.beginPath();
  pen.ellipse(w / 2, h / 2, w / 2 - 30, h / 2 - 28, 0, 0, 7);
  pen.stroke();
  centeredText(pen, "M&Co.", w / 2, h / 2 + 8, `600 92px ${fonts.serif}`, "#3c2410");
}

/** What is printed on a key: an arrow, or ENTER. */
function keyLabel(pen: Pen, w: number, h: number, key: Key, color: string, fonts: Fonts) {
  if (key === "enter") return centeredText(pen, "ENTER", w / 2, h / 2 + 2, `500 54px ${fonts.mono}`, color);
  const d = key === "right" ? 1 : -1;
  pen.strokeStyle = color;
  pen.lineWidth = 12;
  pen.lineCap = pen.lineJoin = "round";
  pen.beginPath();
  pen.moveTo(w / 2 - 40 * d, h / 2);
  pen.lineTo(w / 2 + 40 * d, h / 2);
  pen.moveTo(w / 2 + 12 * d, h / 2 - 28);
  pen.lineTo(w / 2 + 40 * d, h / 2);
  pen.lineTo(w / 2 + 12 * d, h / 2 + 28);
  pen.stroke();
}

export function buildComputer({
  screen,
  fonts,
  price,
  ticker,
}: {
  /** What the screen is made of (see screen.ts). */
  screen: Material;
  fonts: Fonts;
  /** For the price tag sticker, e.g. "$200". */
  price: string;
  /** What runs across the strip under the keys. */
  ticker: string;
}) {
  const group = new Group();
  const shell = plain(0xeee5d4, 0.48);
  const well = plain(0xd8cab3, 0.62);
  const dark = plain(0x17110c, 0.7);
  const walnut = plain(0xffffff, 0.55, { map: drawn(512, 256, grain) });

  function add(geometry: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  /** A flat picture: it doesn't cast a shadow of its own. */
  function addFlat(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
    const mesh = add(geometry, material, x, y, z);
    mesh.castShadow = false;
    return mesh;
  }

  /* The case, and its walnut foot. */
  add(box(2.2, 2.05, 2, 0.14, 6), shell, 0, 0.42, 0);
  add(box(2.12, 0.38, 1.9, 0.08, 4), walnut, 0, -0.8, -0.02);
  add(new BoxGeometry(2, 0.05, 1.8), dark, 0, -0.605, 0);

  /* The bezel with its deep opening, and the bulging screen inside it. */
  const bezel = roundedOutline(new Shape(), 1.86, 1.3, 0.14);
  bezel.holes.push(roundedOutline(new Path(), 1.56, 1.04, 0.1));
  const bezelGeometry = new ExtrudeGeometry(bezel, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 12,
  });
  add(bezelGeometry, [shell, well], 0, 0.64, 0.97);

  const bulge = new PlaneGeometry(1.56, 1.04, 24, 16);
  const points = bulge.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) / 0.78;
    const y = points.getY(i) / 0.52;
    points.setZ(i, 0.05 * (1 - x * x) * (1 - y * y));
  }
  bulge.computeVertexNormals();
  const display = addFlat(bulge, screen, 0, 0.64, 1.005);
  display.name = "enter" satisfies Key; // pressing the screen itself does the same as Enter
  const reflections = new MeshBasicMaterial({
    map: drawn(256, 256, glass),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  addFlat(bulge, reflections, 0, 0.64, 1.009);

  /* The keys: walnut, brass and rose, each in its own well. */
  const keys = {} as Record<Key, Mesh>;
  function addKey(key: Key, x: number, width: number, material: Material, ink: string) {
    add(box(width + 0.07, 0.33, 0.04, 0.03, 2), well, x, -0.2, 1);
    const cap = add(box(width, 0.26, 0.16, 0.05, 4), material, x, -0.2, KEY_REST);
    const labelWidth = Math.min(width * 0.8, 0.5);
    const label = new Mesh(
      new PlaneGeometry(labelWidth, labelWidth / 2),
      new MeshBasicMaterial({
        map: drawn(256, 128, (pen, w, h) => keyLabel(pen, w, h, key, ink, fonts)),
        transparent: true,
        toneMapped: false,
      }),
    );
    label.position.z = 0.081;
    cap.add(label);
    cap.name = key;
    keys[key] = cap;
  }
  addKey("left", -0.62, 0.3, plain(0x2e140a, 0.42), "#f5efe4");
  addKey("enter", -0.06, 0.72, plain(0x9a5a1a, 0.34, { metalness: 0.35 }), "#2a1a10");
  addKey("right", 0.5, 0.3, plain(0x6a0812, 0.38), "#f5efe4");

  /* The brass nameplate beside them. */
  const plate = new MeshStandardMaterial({
    map: drawn(512, 256, (pen, w, h) => nameplate(pen, w, h, fonts)),
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.3,
    metalness: 0.6,
    envMapIntensity: 1,
  });
  addFlat(new PlaneGeometry(0.26, 0.13), plate, 0.865, -0.2, 1.003);

  /* The ticker: its text, repeated to fill the strip exactly, so it can run round without a seam. */
  add(box(1.84, 0.15, 0.03, 0.02, 2), dark, 0, -0.43, 1);
  const tape = drawn(2048, 128, (pen, w) => {
    pen.font = `500 60px ${fonts.mono}`;
    const length = pen.measureText(ticker).width;
    const times = Math.max(1, Math.round(w / length));
    pen.scale(w / (times * length), 1);
    pen.fillStyle = "#efd9a8";
    pen.textBaseline = "middle";
    for (let i = 0; i < times; i++) pen.fillText(ticker, i * length, 68);
  });
  tape.wrapS = RepeatWrapping;
  tape.repeat.x = 1.78 / 0.1 / 16;
  addFlat(
    new PlaneGeometry(1.78, 0.1),
    new MeshBasicMaterial({ map: tape, transparent: true, toneMapped: false }),
    0,
    -0.43,
    1.017,
  );

  /* The stickers on its right side. */
  for (const { size, at, tilt, draw } of stickers(fonts, price)) {
    const [w, h] = size;
    const map = drawn(512, Math.round((512 * h) / w), draw);
    const material = new MeshStandardMaterial({ map, transparent: true, alphaTest: 0.05, roughness: 0.38 });
    const sticker = addFlat(new PlaneGeometry(w, h), material, 1.103, at[1], at[0]);
    sticker.rotation.y = Math.PI / 2;
    sticker.rotateZ(tilt);
  }

  /* Small things on the foot: a slanted grille, a disk slot, a power light and the side vents. */
  for (let i = 0; i < 15; i++) {
    add(new BoxGeometry(0.018, 0.08, 0.01), dark, 0.14 + i * 0.055, -0.7, 0.931).rotation.z = 0.35;
  }
  add(box(0.36, 0.17, 0.02, 0.02, 2), well, 0.64, -0.87, 0.93);
  add(new BoxGeometry(0.07, 0.07, 0.012), dark, 0.73, -0.87, 0.942);
  const light = plain(0xce480b, 0.3, { emissive: 0xce480b, emissiveIntensity: 1.2 });
  addFlat(new CircleGeometry(0.03, 20), light, -0.86, -0.85, 0.94);
  for (let i = 0; i < 9; i++) add(new BoxGeometry(0.012, 0.2, 0.025), dark, 1.058, -0.8, -0.55 + i * 0.07);

  /* What it stands on: nothing but a shadow. */
  const ground = addFlat(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.1 }), 0, -0.99, 0);
  ground.rotation.x = -Math.PI / 2;
  const contact = drawn(128, 128, (pen, w, h) => {
    const soft = pen.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    soft.addColorStop(0, "rgba(60,36,18,.5)");
    soft.addColorStop(1, "rgba(60,36,18,0)");
    pen.fillStyle = soft;
    pen.fillRect(0, 0, w, h);
  });
  const underneath = addFlat(
    new PlaneGeometry(3.3, 3),
    new MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false, toneMapped: false }),
    0,
    -0.985,
    0,
  );
  underneath.rotation.x = -Math.PI / 2;
  underneath.receiveShadow = false;

  return { group, keys, pressable: [display, ...Object.values(keys)], ticker: tape };
}
