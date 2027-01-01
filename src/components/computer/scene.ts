import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  Matrix4,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  sRGBEncoding,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Mesh,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { breathe, type Fonts } from "@/lib/canvas";
import { clamp, mix, swoop } from "@/lib/ease";
import { createPace } from "@/lib/pace";
import { buildComputer, KEY_REST, type Key } from "./model";
import type { Screen } from "./player";
import { SCREEN, type Point } from "./reel";
import { createScreen } from "./screen";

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
  /** How far it has turned toward a visitor to show them their own website, without the camera following (0 to 1). */
  face: number;
  /** Where the mouse is, from the middle of the window (-0.5 to 0.5). The computer leans toward it. */
  leanX: number;
  leanY: number;
  /** Seconds of idle movement so far (floating, the ticker). */
  clock: number;
  /** Seconds since the last moment, or none while the computer is paused. */
  dt: number;
  /** Where the mouse is on the computer's screen (see screenAt). */
  mouse?: Point;
};

export type ComputerScene = Awaited<ReturnType<typeof createScene>>;

/** The height of the page's header, in pixels. */
const HEADER = 68;
const FIELD_OF_VIEW = 30;
/** Half the height the camera sees, one unit away from it. */
const SPREAD = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
/** The height the camera moves in at: the middle of the screen. */
const SCREEN_HEIGHT = 0.41;
/** Which way the computer points: as it stands on the page, and turned toward a visitor. */
const ASIDE = -0.62;
const FACING = -0.26;
/** How high up it is, when it isn't floating. */
const LEVEL = -0.23;
/** The corners of its case and of its foot (see model.ts). */
const CORNERS = [
  { side: 1.1, bottom: -0.6, top: 1.445, back: -1, front: 1.1 },
  { side: 1.06, bottom: -0.99, top: -0.61, back: -0.97, front: 0.93 },
].flatMap(({ side, bottom, top, back, front }) =>
  [-side, side].flatMap((x) => [bottom, top].flatMap((y) => [back, front].map((z) => new Vector3(x, y, z)))),
);

/** Sets everything up, a piece at a time, so the page keeps responding meanwhile. */
export async function createScene({
  canvas,
  fonts,
  price,
  ticker,
}: {
  canvas: HTMLCanvasElement;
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

  const screen = createScreen(renderer, fonts);
  const computer = buildComputer({ screen: screen.material, fonts, price, ticker });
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
  /** How much higher than usual it stands on the page, and the same for when it shows a visitor their website. */
  let raised = 0;
  let closer = { zoom: 1, up: 0 };
  /** The most pixels to draw per CSS pixel, lowered on devices that can't keep up. */
  let sharpness = 2;
  const tooSlow = createPace();

  function applySize() {
    // No more than about six million pixels in all, however big the window.
    const enough = Math.sqrt(6e6 / (width * height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, sharpness, enough));
    renderer.setSize(width, height, false);
  }

  /**
   * Where the computer goes to show a visitor their own website: as close as it can come between the header and the
   * `floor`. In a tall window it's halfway between them, and in a wide one it stands at least as high as it did.
   */
  function comeCloser(floor: number) {
    camera.zoom = 1;
    camera.clearViewOffset();
    camera.position.set(0, 0.55 + drop * 0.3, far);
    camera.lookAt(0, drop - 0.02, 0);
    camera.updateMatrixWorld();
    // From the middle of the window, in pixels.
    const turned = new Matrix4().makeRotationY(FACING).setPosition(0, LEVEL, 0);
    const corners = CORNERS.map((corner) => corner.clone().applyMatrix4(turned).project(camera));
    const across = corners.map(({ x }) => (x * width) / 2);
    const down = corners.map(({ y }) => (-y * height) / 2);
    const [top, bottom] = [Math.min(...down), Math.max(...down)];
    const wide = 2 * Math.max(...across.map(Math.abs));

    const ceiling = HEADER + 10;
    const usual = drop ? height : height / 2 + bottom - raised - height * 0.03;
    const ground = Math.min(usual, floor - 10);
    const zoom = clamp(Math.min((ground - ceiling) / (bottom - top), (width * 0.9) / wide), 0.85, 1.35);
    const spare = drop ? Math.max(0, ground - ceiling - zoom * (bottom - top)) / 2 : 0;
    closer = { zoom, up: height / 2 + bottom * zoom - (ground - spare) };
  }

  function keepUp(now: number) {
    if (!tooSlow(now) || renderer.getPixelRatio() <= 0.75) return;
    sharpness = Math.max(0.75, renderer.getPixelRatio() * 0.75);
    applySize();
  }

  /* ---------- keys ---------- */

  const pressedAt = { left: -1e4, right: -1e4, enter: -1e4 };
  const pointer = new Raycaster();

  return {
    /** Changes what's on the screen. */
    load: screen.load,

    /**
     * `up` is how many pixels higher than usual the computer stands on the page (see .hero-still), and `floor` where
     * the words under it begin.
     */
    resize(w: number, h: number, up: number, floor: number) {
      width = w;
      height = h;
      raised = up;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Wide windows are filled from top to bottom, tall ones (narrower than 0.839 to 1) from side to
      // side, with the computer higher up. .hero-still in globals.css has to switch at the same point.
      far = Math.max(2.45 / 0.52, 3.4 / 0.86 / camera.aspect) / (2 * SPREAD);
      near = 1.05 + (0.87 * Math.min(1.04, 1.56 / camera.aspect)) / (2 * SPREAD);
      drop = camera.aspect < 0.839 ? -0.6 : 0;
      comeCloser(floor);
      applySize();
    },

    /** Pushes a key down; it comes back up by itself. */
    press(key: Key) {
      pressedAt[key] = performance.now();
    },

    /** The key under a point on the canvas, given from its top left corner (0 to 1). The screen counts as Enter. */
    keyAt(x: number, y: number) {
      pointer.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera);
      return pointer.intersectObjects(computer.pressable, false)[0]?.object.name as Key | undefined;
    },

    /** Which of the screen's own pixels is under a point on the canvas, if any. */
    screenAt(x: number, y: number): Point | undefined {
      pointer.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera);
      const [hit] = pointer.intersectObjects(computer.pressable, false);
      if (hit?.object !== computer.pressable[0] || !hit.uv) return;
      return { x: hit.uv.x * SCREEN.width, y: (1 - hit.uv.y) * SCREEN.height };
    },

    /** Draws one moment. Returns true while a key is still on its way back up. */
    draw({ now, dt, screen: showing, turn, dive, face, leanX, leanY, clock, mouse }: Moment) {
      keepUp(now);

      const loose = 1 - turn; // it stops leaning and floating as it turns to the front
      const { group } = computer;
      group.rotation.y = (mix(ASIDE, FACING, face) + leanX * 0.5) * loose;
      group.rotation.x = leanY * 0.16 * loose;
      group.position.y = LEVEL + Math.sin(clock * 0.9) * 0.02 * loose;
      computer.ticker.offset.x = (clock * 0.045) % 1;

      camera.position.set(0, mix(0.55 + drop * 0.3, SCREEN_HEIGHT, turn), mix(far, near, swoop(dive)));
      camera.lookAt(0, mix(drop - 0.02, SCREEN_HEIGHT, turn), 0);
      camera.zoom = mix(mix(1, closer.zoom, face), 1, swoop(dive));
      // Slides the picture up without looking at the computer from another side.
      camera.setViewOffset(width, height, 0, mix(raised, closer.up, face) * loose, width, height);

      let pressing = false;
      for (const [key, mesh] of Object.entries(computer.keys) as [Key, Mesh][]) {
        const travel = (now - pressedAt[key]) / 200;
        mesh.position.z = KEY_REST - (travel < 1 ? Math.sin(travel * Math.PI) * 0.06 : 0);
        pressing ||= travel < 1;
      }

      // How much of the screen's height the view takes in, from here.
      const inView = (2 * SPREAD * (camera.position.z - 1.03)) / 1.04 / camera.zoom;
      screen.update(showing, { now, dt, dive, mouse }, { inView, width, height });
      renderer.render(scene, camera);
      return pressing;
    },
  };
}
