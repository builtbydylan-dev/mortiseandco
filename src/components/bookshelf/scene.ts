import {
  BackSide,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  FrontSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  Shape,
  sRGBEncoding,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from "three";
import { breathe, loadPicture } from "@/lib/canvas";
import { mix, smooth } from "@/lib/ease";
import { createPace } from "@/lib/pace";
import type { Book, Page } from "./books";
import { paintBack, paintFront, paintSpine } from "./covers";
import { createBook, SIZE, textureOf, THICK, type BookModel } from "./model";
import { pageFonts, printPage } from "./pages";
import { createSilhouette } from "./silhouette";

/*
 * Draws the shelf, one moment at a time: books standing in two notched wheels that turn like a card file, and
 * the book that's been taken out. Loaded only once the page is up (three.js is big). stage.ts decides what
 * each moment looks like; where things go comes from the page itself.
 */

/** A place on the canvas, in CSS pixels: its middle and how wide it is. */
export type Place = { x: number; y: number; width: number };

export type Moment = {
  /** Milliseconds, as from performance.now(). */
  now: number;
  /** Which book is at the front. Halfway between two books is, say, 1.5. */
  turn: number;
  /** The mouse, from the middle of the canvas (-0.5 to 0.5). */
  leanX: number;
  leanY: number;
  /** How far the front book's cover is lifted because the mouse is on it. */
  peek: number;
  /** How far the book has come out of the shelf, and how far its cover is open. */
  out: number;
  open: number;
  /** How far each leaf has turned, and which way they're turning. */
  turned: number[];
  forward: boolean;
  /** Where the front book stands. Where the fold of the open one goes, and how wide a page is there. */
  front: Place;
  reading: Place;
};

export type ShelfScene = Awaited<ReturnType<typeof createScene>>;

/** How far the camera is from the front book, in page widths, so the perspective always looks the same. */
const DISTANCE = 8.5;
/** How far the shelf leans back. */
const TILT = 0.13;
const WHEEL = "#5b3a26";

const linear = (color: string) => new Color(color).convertSRGBToLinear();

/**
 * What the foil reflects: a dim room with a wide lamp behind the visitor, so it's bright on a book that faces
 * them, and a few narrow ones that flash across it as a book turns.
 */
function studio() {
  const room = new Scene();
  const box = new BoxGeometry(1, 1, 1);
  const add = (light: number, at: [number, number, number], size: [number, number, number], inside = false) => {
    const material = new MeshBasicMaterial({ side: inside ? BackSide : FrontSide });
    material.color.setRGB(light, light * 0.975, light * 0.93);
    const mesh = new Mesh(box, material);
    mesh.position.set(...at);
    mesh.scale.set(...size);
    room.add(mesh);
  };
  add(0.3, [0, 0, 0], [12, 10, 12], true);
  add(1.15, [0, 0.6, 5.9], [7, 5, 0.1]);
  add(5, [0, 4.9, 2.4], [7, 0.1, 0.7]);
  add(5, [0, 4.9, -0.8], [7, 0.1, 0.5]);
  add(3, [-5.9, 1, 1], [0.1, 6, 0.8]);
  add(2.4, [5.9, 1, 2.5], [0.1, 6, 0.6]);
  return room;
}

/** The outline of a wheel: a disc with a notch for every book. */
function wheelShape(slots: number, radius: number, depth: number) {
  const shape = new Shape();
  const half = THICK / 2 + 0.012;
  const steps = 14;
  for (let n = 0; n < slots; n++) {
    // The slot for book n, then the round part up to the next one. The angle runs from the top, toward the front.
    const middle = (n / slots) * Math.PI * 2;
    const opening = Math.asin(half / radius);
    const at = (angle: number, r: number) => [Math.sin(angle) * r, Math.cos(angle) * r] as const;
    const inner = radius - depth;
    const side = Math.atan2(half, inner);
    const reach = Math.hypot(half, inner);
    if (n === 0) shape.moveTo(...at(middle - opening, radius));
    shape.lineTo(...at(middle - side, reach));
    shape.lineTo(...at(middle + side, reach));
    const from = middle + opening;
    const to = ((n + 1) / slots) * Math.PI * 2 - opening;
    for (let s = 0; s <= steps; s++) shape.lineTo(...at(mix(from, to, s / steps), radius));
  }
  return shape;
}

/** Sets everything up, a piece at a time, so the page keeps responding meanwhile. */
export async function createScene({
  canvas,
  books,
  small,
}: {
  canvas: HTMLCanvasElement;
  books: Book[];
  /** On a phone: smaller pictures. */
  small: boolean;
}) {
  const fonts = await pageFonts();
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.debug.checkShaderErrors = false;
  renderer.outputEncoding = sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 30);
  camera.position.z = DISTANCE;

  const reflectStudio = () => {
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(studio(), 0.02).texture;
  };
  reflectStudio();
  canvas.addEventListener("webglcontextrestored", reflectStudio);
  await breathe();

  scene.add(new HemisphereLight(0xfffaf2, 0xdccbb2, 0.1));
  const sun = new DirectionalLight(0xfff4e6, 0.48);
  sun.position.set(-2.6, 4.2, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.8, near: 1, far: 16 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.012;
  scene.add(sun);
  const silhouette = createSilhouette(renderer);

  /* ---------- the wheels and their books ---------- */

  const slots = books.length;
  const step = (Math.PI * 2) / slots;
  const tall = SIZE.h + 2 * SIZE.lip;
  const wide = SIZE.w + SIZE.lip;
  /** How deep a book goes in, and how much further out the front one stands. */
  const depth = 0.1;
  const lift = 0.17;
  // Far enough round that the next book, which points at the viewer, stays below the front one.
  const radius = Math.max(0.46, (tall * Math.cos(step) - lift) / (1 - Math.cos(step)) + depth);
  const foot = radius - depth + 0.004;
  /** The height of the wheels' middle, with the front book's middle at 0. */
  const axis = -(foot + lift + tall / 2);

  const rig = new Group();
  const wheel = new Group();
  wheel.position.y = axis;
  rig.add(wheel);
  scene.add(rig);

  const lacquer = new MeshStandardMaterial({ color: linear(WHEEL), roughness: 0.5 });
  const brass = new MeshStandardMaterial({ color: linear("#d9ac58"), roughness: 0.28, metalness: 0.92 });
  const discShape = new ExtrudeGeometry(wheelShape(slots, radius, depth), {
    depth: 0.05,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 2,
    curveSegments: 1,
  });
  discShape.rotateY(-Math.PI / 2); // its x (toward the front) becomes z
  for (const side of [-1, 1]) {
    const disc = new Mesh(discShape, lacquer);
    disc.position.x = side * 0.36 + 0.025;
    const knob = new Mesh(new CylinderGeometry(0.075, 0.075, 0.05, 40).rotateZ(Math.PI / 2), brass);
    knob.position.x = side * 0.42;
    const cap = new Mesh(new CylinderGeometry(0.055, 0.055, 0.09, 40).rotateZ(Math.PI / 2), brass);
    cap.position.x = side * 0.71;
    wheel.add(disc, knob, cap);
  }
  wheel.add(new Mesh(new CylinderGeometry(0.032, 0.032, 1.36, 24).rotateZ(Math.PI / 2), brass));
  for (const mesh of wheel.children) mesh.castShadow = mesh.receiveShadow = true;
  await breathe();

  const coverScale = small ? 0.75 : 1;
  const models: BookModel[] = [];
  const holders: Group[] = [];
  for (const [i, book] of books.entries()) {
    const picture = book.picture ? await loadPicture(book.picture).catch(() => undefined) : undefined;
    // One side at a time, so a slow phone can answer a tap in between.
    const front = paintFront(book, picture, fonts, coverScale);
    await breathe();
    const back = paintBack(book, coverScale);
    await breathe();
    const spine = paintSpine(book, fonts, coverScale);
    await breathe();
    const model = createBook({ front, back, spine, cloth: book.look.cloth });
    const slot = new Group();
    const holder = new Group();
    slot.rotation.x = i * step;
    slot.add(holder);
    holder.add(model.group);
    wheel.add(slot);
    models.push(model);
    holders.push(holder);
    await breathe();
  }

  renderer.compile(scene, camera);
  for (const model of models) {
    for (const material of model.materials) {
      for (const texture of [material.map, material.roughnessMap]) {
        if (texture) renderer.initTexture(texture);
        await breathe();
      }
    }
  }

  /* ---------- size and sharpness ---------- */

  let width = 1;
  let height = 1;
  /** The most pixels to draw per CSS pixel, lowered on devices that can't keep up. */
  let sharpness = 2;
  const tooSlow = createPace();

  function applySize() {
    // No more than about six million pixels in all, however big the window.
    const enough = Math.sqrt(6e6 / (width * height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, sharpness, enough));
    renderer.setSize(width, height, false);
  }

  function keepUp(now: number) {
    if (!tooSlow(now) || renderer.getPixelRatio() <= 0.75) return;
    sharpness = Math.max(0.75, renderer.getPixelRatio() * 0.75);
    applySize();
  }

  /** Points the camera so that the front book is drawn exactly at its place, however far from the middle. */
  function aim(place: Place) {
    const unit = place.width / SIZE.w;
    const near = camera.near / DISTANCE / unit;
    camera.projectionMatrix.makePerspective(
      -place.x * near,
      (width - place.x) * near,
      place.y * near,
      -(height - place.y) * near,
      camera.near,
      camera.far,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  /* ---------- one moment ---------- */

  const spineMiddle = (THICK - SIZE.board) / 2;
  const home = { at: new Vector3(), turn: new Quaternion() };
  const read = { at: new Vector3(), turn: new Quaternion() };
  const [sideways, upright] = [new Vector3(1, 0, 0), new Vector3(0, 1, 0)];
  const size = new Vector3();
  const swivel = new Quaternion();
  const place = new Vector3();
  const pointer = new Raycaster();
  /** The book that's out, if there is one. */
  let taken = -1;

  function draw(moment: Moment) {
    const { turn, out, front, reading, leanX, leanY } = moment;
    keepUp(moment.now);
    aim(front);
    rig.rotation.set(TILT + leanY * 0.12 * (1 - out), leanX * 0.32 * (1 - out), 0);
    rig.position.y = -smooth(out * 1.25) * 3.6;
    wheel.rotation.x = -turn * step;

    const current = Math.round(turn);
    holders.forEach((holder, i) => {
      // How far this book is from the front, the short way round.
      let away = (((i - turn) % slots) + slots) % slots;
      if (away > slots / 2) away -= slots;
      holder.position.set(
        (SIZE.board - wide) / 2,
        foot + tall / 2 + lift * smooth(1 - Math.abs(away) * 1.6),
        -spineMiddle,
      );
      if (i !== taken) models[i].pose(i === current ? moment.peek * 0.07 : 0);
    });

    if (taken >= 0) {
      const { group, pose } = models[taken];
      // From its slot (without the sinking of the wheels) to its place in front of the visitor.
      holders[taken].updateWorldMatrix(true, false);
      holders[taken].matrixWorld.decompose(home.at, home.turn, size);
      home.at.y -= rig.position.y;

      const unit = reading.width / SIZE.w;
      swivel.setFromAxisAngle(upright, leanX * 0.12);
      read.turn.setFromAxisAngle(sideways, -0.05 + leanY * 0.08).premultiply(swivel);
      // Closer to the camera, until a page is as wide as it should be, with the fold where it should be.
      const closer = DISTANCE * (1 - front.width / reading.width);
      place.set((reading.x - front.x) / unit, (front.y - reading.y) / unit, closer);
      read.at
        .set(spineMiddle, 0, -SIZE.board / 2)
        .applyQuaternion(read.turn)
        .add(place);

      const along = smooth(out);
      group.position.lerpVectors(home.at, read.at, along);
      group.position.y += Math.sin(Math.PI * along) * 0.18;
      group.quaternion.slerpQuaternions(home.turn, read.turn, along);
      pose(moment.open, moment.turned, moment.forward);
    }
    silhouette.draw(scene, camera, width, height, front.width * 0.09);
    renderer.render(scene, camera);
  }

  return {
    draw,

    resize(w: number, h: number) {
      width = w;
      height = h;
      applySize();
    },

    /** Whether a point on the canvas (in CSS pixels) is on a book. */
    hit(x: number, y: number, index: number) {
      pointer.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      return pointer.intersectObject(models[index].group, true).length > 0;
    },

    /**
     * Prints the pages of a book, one at a time, and puts them in. Stops, with false, once they're no longer
     * `wanted`.
     */
    async print(index: number, wanted: () => boolean) {
      const book = books[index];
      const pages = book.spreads.flatMap((spread) => [spread.left, spread.right]);
      const pictures = new Map<string, Promise<HTMLImageElement | undefined>>();
      const pictureOf = (page: Page) => {
        const src = "src" in page ? page.src : undefined;
        if (!src) return undefined;
        if (!pictures.has(src))
          pictures.set(
            src,
            loadPicture(src).catch(() => undefined),
          );
        return pictures.get(src);
      };
      pages.forEach(pictureOf);
      const scale = small ? 0.8 : 1;
      const textures: Texture[] = [];
      for (const [i, page] of pages.entries()) {
        const picture = await pictureOf(page);
        if (!wanted()) {
          textures.forEach((texture) => texture.dispose());
          return false;
        }
        const texture = textureOf(printPage(page, i % 2 ? "right" : "left", book, fonts, scale, picture));
        renderer.initTexture(texture);
        textures.push(texture);
        await breathe();
      }
      models[index].print(textures);
      return true;
    },

    /** Lets a book leave the shelf. */
    lift(index: number) {
      taken = index;
      scene.add(models[index].group);
    },

    /** Puts it back. */
    drop() {
      if (taken < 0) return;
      const { group } = models[taken];
      group.position.set(0, 0, 0);
      group.quaternion.identity();
      holders[taken].add(group);
      models[taken].unprint();
      taken = -1;
    },
  };
}
