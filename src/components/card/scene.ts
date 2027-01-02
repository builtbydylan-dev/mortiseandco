import {
  ACESFilmicToneMapping,
  CanvasTexture,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  sRGBEncoding,
  WebGLRenderer,
  type Material,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { breathe, makeCanvas, type Fonts } from "@/lib/canvas";
import { clamp } from "@/lib/ease";
import { createPace } from "@/lib/pace";
import { BEHIND, CARD, DISTANCE, type KeyId } from "./layout";
import { buildCard, STANDS, type Words } from "./model";

/* Lights the card and draws it, one moment at a time. stage.ts decides what each moment looks like. */

export type Pose = {
  /** How far it has turned around, and how far its top leans toward whoever holds it, in radians. */
  turn: number;
  tilt: number;
  /** How far back it is, and how far its two halves are apart, in units. */
  away: number;
  apart: number;
};

/** The most pixels to draw, however big the window. */
const ENOUGH = 4e6;
const FACE = CARD.depth / 2;

/** Sets everything up, a piece at a time, so the page keeps responding meanwhile. */
export async function createScene({
  canvas,
  fonts,
  words,
  screen,
}: {
  canvas: HTMLCanvasElement;
  fonts: Fonts;
  words: Words;
  /** What the screen is made of (see screen.ts). */
  screen: Material;
}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.debug.checkShaderErrors = false; // checking makes it wait for each shader in turn
  renderer.outputEncoding = sRGBEncoding;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 1, 40);
  camera.position.z = DISTANCE + FACE;

  // A soft room to reflect. If the browser takes the graphics card away for a while, three.js puts everything else
  // back by itself, but this has to be made again.
  const reflectRoom = () => {
    scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  };
  reflectRoom();
  canvas.addEventListener("webglcontextrestored", reflectRoom);

  scene.add(new HemisphereLight(0xfff8ee, 0xd2c3a8, 0.34));
  const sun = new DirectionalLight(0xffeedb, 1.2);
  sun.position.set(-3, 5.5, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 16 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.012;
  scene.add(sun);
  const lamp = new PointLight(0xfff2dc, 0.5, 9, 1.6);
  lamp.position.set(-1.6, 2.6, 2.4);
  scene.add(lamp);

  await breathe();

  const { card, top, bottom, keys, light, speaker, label } = buildCard({ screen, fonts, words });
  const shadow = castShadow();
  scene.add(card, shadow);
  await breathe();

  // Hand it all to the graphics card: first the shaders, which it can work on by itself, then what's printed.
  renderer.compile(scene, camera);
  const prints = new Set<Texture>();
  card.traverse((object) => {
    const { map } = ((object as Mesh).material ?? {}) as MeshBasicMaterial;
    if (map) prints.add(map);
  });
  for (const texture of prints) {
    await breathe();
    renderer.initTexture(texture);
  }
  await breathe();

  let width = 1;
  let height = 1;
  /** The most pixels to draw per CSS pixel, lowered on devices that can't keep up. */
  let sharpness = 3;
  const tooSlow = createPace();

  function applySize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, sharpness, Math.sqrt(ENOUGH / (width * height))));
    renderer.setSize(width, height, false);
  }

  return {
    light,
    speaker,
    label,
    /** Prints something else on a key, or puts back what was on it. */
    say: (key: KeyId, text?: string[]) => keys[key].say(text),
    /** Puts a key as far down as this. */
    push(key: KeyId, down: number) {
      keys[key].mesh.position.z = FACE + STANDS - down;
    },

    /** The size of the canvas, and how many of its pixels go into one unit. */
    resize(w: number, h: number, unit: number) {
      width = w;
      height = h;
      camera.aspect = w / h;
      camera.fov = (Math.atan(h / unit / 2 / DISTANCE) * 360) / Math.PI;
      camera.updateProjectionMatrix();
      applySize();
    },

    draw(now: number, { turn, tilt, away, apart }: Pose) {
      if (tooSlow(now) && renderer.getPixelRatio() > 1) {
        sharpness = Math.max(1, renderer.getPixelRatio() * 0.75);
        applySize();
      }
      card.rotation.set(tilt, turn, 0);
      card.position.z = -away;
      top.position.y = apart / 2;
      bottom.position.y = -apart / 2;
      shadow.scale.x = clamp(Math.abs(Math.cos(turn)), 0.25);
      renderer.render(scene, camera);
    },
  };
}

/** The card's own shadow, on the wall behind it. */
function castShadow() {
  const [soft, pen] = makeCanvas(256, 352); // 64 of its pixels go into one unit
  pen.shadowColor = "#000";
  pen.shadowBlur = 44;
  pen.shadowOffsetX = 1000; // only the shadow lands on the canvas
  pen.fillRect(64 - 1000, 64, CARD.w * 64, CARD.h * 64);
  const material = new MeshBasicMaterial({
    map: new CanvasTexture(soft),
    color: 0x000000,
    transparent: true,
    opacity: 0.5,
    toneMapped: false,
    depthWrite: false,
  });
  const shadow = new Mesh(new PlaneGeometry(4, 5.5), material);
  shadow.position.set(0.16, -0.24, -BEHIND);
  return shadow;
}
