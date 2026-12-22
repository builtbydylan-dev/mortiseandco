import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  sRGBEncoding,
  Vector2,
  WebGLRenderer,
  type Material,
  type Mesh,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { breathe, type Fonts } from "./draw";
import { mix, swoop } from "@/lib/ease";
import { buildComputer, KEY_REST, type Key } from "./model";
import type { Screen } from "./player";
import { createScreen } from "./screen";
import type { Site } from "./sites";

/*
 * Draws the computer in 3D, one moment at a time. Loaded only once the page is up (three.js is big);
 * stage.ts decides what each moment looks like.
 */

export type Moment = {
  /** Milliseconds, as from performance.now(). */
  now: number;
  screen: Screen;
  /** How far the computer has turned to face the front, and how far the camera has moved in (0 to 1). */
  turn: number;
  dive: number;
  /** Where the mouse is, from the middle of the window (-0.5 to 0.5). The computer leans toward it. */
  leanX: number;
  leanY: number;
  /** Seconds of idle movement so far (floating, the ticker). */
  clock: number;
};

export type ComputerScene = Awaited<ReturnType<typeof createScene>>;

const FIELD_OF_VIEW = 30;
/** Half the height the camera sees, one unit away from it. */
const SPREAD = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
/** The height the camera moves in at: the middle of the screen. */
const SCREEN_HEIGHT = 0.41;

/** Sets everything up, a piece at a time, so the page keeps responding meanwhile. */
export async function createScene({
  canvas,
  sites,
  fonts,
  price,
  ticker,
}: {
  canvas: HTMLCanvasElement;
  sites: Site[];
  fonts: Fonts;
  price: string;
  ticker: string;
}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.debug.checkShaderErrors = false; // checking makes it wait for each shader in turn
  renderer.outputEncoding = sRGBEncoding;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  await breathe();

  const scene = new Scene();
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 60);

  // A soft room to reflect. If the browser takes the graphics card away for a while, three.js puts
  // everything else back by itself, but this has to be made again.
  const reflectRoom = () => {
    scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  };
  reflectRoom();
  canvas.addEventListener("webglcontextrestored", reflectRoom);
  await breathe();

  scene.add(new HemisphereLight(0xfff8ee, 0xd2c3a8, 0.3));
  const sun = new DirectionalLight(0xffeedb, 1.25);
  sun.position.set(-2.5, 7, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const screen = createScreen(renderer, sites, fonts);
  const computer = buildComputer({ screen: screen.material, fonts, price, ticker });
  const keys = Object.values(computer.keys);
  scene.add(computer.group);
  await breathe();

  // Hand it all to the graphics card: first the shaders, which it can work on by itself, then every
  // texture in turn.
  renderer.compile(scene, camera);
  const textures = new Set<Texture>();
  computer.group.traverse((object) => {
    for (const material of [(object as Mesh).material ?? []].flat() as (Material & { map?: Texture | null })[]) {
      if (material.map) textures.add(material.map);
    }
  });
  for (const texture of textures) {
    await breathe();
    renderer.initTexture(texture);
  }
  await breathe();

  /* ---------- size and sharpness ---------- */

  let width = 1;
  let height = 1;
  /** How far back the camera starts, how close it gets, and how far down it looks in a tall window. */
  let far = 9;
  let near = 3;
  let drop = 0;
  /** The most pixels to draw per CSS pixel, lowered on devices that can't keep up. */
  let sharpness = 2;
  let pace = 16;
  let frames = 0;
  let last = 0;

  function applySize() {
    // No more than about six million pixels in all, however big the window.
    const enough = Math.sqrt(6e6 / (width * height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, sharpness, enough));
    renderer.setSize(width, height, false);
  }

  function keepUp(now: number) {
    const gap = now - last;
    last = now;
    if (gap > 200) return; // it was resting, not struggling
    pace += (gap - pace) * 0.05;
    if (++frames < 60 || pace < 34 || renderer.getPixelRatio() <= 0.75) return;
    sharpness = Math.max(0.75, renderer.getPixelRatio() * 0.75);
    frames = 0;
    pace = 16;
    applySize();
  }

  /* ---------- keys ---------- */

  const pressedAt = { left: -1e4, right: -1e4, enter: -1e4 };
  const pointer = new Raycaster();

  return {
    /** Loads the pictures of the sites (smaller ones for a phone). */
    load: screen.load,

    resize(w: number, h: number) {
      width = w;
      height = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Wide windows are filled from top to bottom, tall ones (narrower than 0.839 to 1) from side to
      // side, with the computer higher up. .hero-still in globals.css has to switch at the same point.
      far = Math.max(2.45 / 0.52, 3.4 / 0.86 / camera.aspect) / (2 * SPREAD);
      near = 1.05 + (0.87 * Math.min(1.04, 1.56 / camera.aspect)) / (2 * SPREAD);
      drop = camera.aspect < 0.839 ? -0.6 : 0;
      applySize();
    },

    /** Pushes a key down; it comes back up by itself. */
    press(key: Key) {
      pressedAt[key] = performance.now();
    },

    /** The key under a point on the canvas, given from its top left corner (0 to 1). */
    keyAt(x: number, y: number) {
      pointer.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera);
      return pointer.intersectObjects(keys, false)[0]?.object.name as Key | undefined;
    },

    /** Draws one moment. Returns true while a key is still on its way back up. */
    draw({ now, screen: showing, turn, dive, leanX, leanY, clock }: Moment) {
      keepUp(now);

      const loose = 1 - turn; // it stops leaning and floating as it turns to the front
      const { group } = computer;
      group.rotation.y = (-0.62 + leanX * 0.5) * loose;
      group.rotation.x = leanY * 0.16 * loose;
      group.position.y = -0.23 + Math.sin(clock * 0.9) * 0.02 * loose;
      computer.ticker.offset.x = (clock * 0.045) % 1;

      camera.position.set(0, mix(0.55 + drop * 0.3, SCREEN_HEIGHT, turn), mix(far, near, swoop(dive)));
      camera.lookAt(0, mix(drop - 0.02, SCREEN_HEIGHT, turn), 0);

      let pressing = false;
      for (const [key, mesh] of Object.entries(computer.keys) as [Key, (typeof keys)[number]][]) {
        const travel = (now - pressedAt[key]) / 200;
        mesh.position.z = KEY_REST - (travel < 1 ? Math.sin(travel * Math.PI) * 0.06 : 0);
        pressing ||= travel < 1;
      }

      // How much of the screen's height the view takes in, from here.
      const inView = (2 * SPREAD * (camera.position.z - 1.03)) / 1.04;
      screen.update(showing, now, dive, inView, width, height);
      renderer.render(scene, camera);
      return pressing;
    },
  };
}
