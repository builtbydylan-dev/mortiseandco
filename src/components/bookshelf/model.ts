import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  sRGBEncoding,
  type Material,
  type MeshPhysicalMaterialParameters,
  type Texture,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makeCanvas } from "@/lib/canvas";
import { clamp, mix, smooth } from "@/lib/ease";
import type { Skin } from "./covers";

/*
 * A book bound in cloth that can really open: two boards on a spine, a block of pages that shifts from
 * right to left as you read, and loose leaves that bend as they turn. Sizes are in page widths. The spine
 * is at x = 0, the pages reach to x = 1, and the front cover faces +z.
 */

export const SIZE = { w: 1, h: 1.25, lip: 0.03, board: 0.024, block: 0.12 };
/** From the middle of one board to the middle of the other. */
const SPINE = SIZE.block + SIZE.board;
export const THICK = SIZE.block + 2 * SIZE.board;

/** Steps along a page, from the spine out, and up it. */
const ALONG = 26;
const UP = 8;

const linear = (color: string) => new Color(color).convertSRGBToLinear();

export function textureOf(canvas: HTMLCanvasElement, color = true) {
  const texture = new CanvasTexture(canvas);
  if (color) texture.encoding = sRGBEncoding;
  texture.anisotropy = 8;
  return texture;
}

/** For whatever lies under a page: pushed back a hair, so it never shows through where the two touch. */
const UNDER = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 24 };

/** Cloth and paper: next to no shine, so the colors stay as deep as they were painted. */
const matte = (options: MeshPhysicalMaterialParameters) =>
  new MeshPhysicalMaterial({ roughness: 0.92, specularIntensity: 0.3, ...options });

/** Paper is a little darker than what's printed on it, or it would come out as pure white under the lamps. */
const PAPER = new Color(0.87, 0.87, 0.87);

/** Cloth with foil on it. */
function clothMaterial({ color, surface }: Skin) {
  const map = textureOf(surface, false);
  return matte({
    map: textureOf(color),
    bumpMap: map,
    bumpScale: 0.0035,
    roughnessMap: map,
    metalnessMap: map,
    metalness: 1,
    roughness: 1,
  });
}

/** The edges of a stack of paper: fine lines, one per page. */
function edgeTexture() {
  const [canvas, pen] = makeCanvas(8, 128);
  let seed = 5;
  for (let y = 0; y < 128; y++) {
    seed = (seed * 16807) % 2147483647;
    const shade = 214 + (seed / 2147483647) * 32;
    pen.fillStyle = `rgb(${shade} ${shade * 0.955} ${shade * 0.87})`;
    pen.fillRect(0, y, 8, 1);
  }
  return textureOf(canvas);
}

let paperEdge: Material | undefined;

/* ---------- paper ---------- */

/**
 * How a page lies on a stack `height` thick: up out of the fold, then level. Gives the slope (an angle) at
 * each step from the spine.
 */
function lie(height: number, step: number) {
  const reach = Math.max(height / 0.85, 0.045);
  return Math.asin((height / reach) * Math.exp(-(step + 0.5) / ALONG / reach));
}

/** One side of the open book: a stack of pages whose top is a page to read. */
function createStack(side: 1 | -1) {
  const columns = ALONG + 1;
  // Four rows of points for the top, then the head, the tail and the outer edge, which have their own shading.
  const top = columns * 2;
  const strip = columns * 2;
  const count = top + strip * 2 + 4;
  const position = new BufferAttribute(new Float32Array(count * 3), 3);
  const uv = new BufferAttribute(new Float32Array(count * 2), 2);
  const index: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) =>
    index.push(...(side > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
  for (let i = 0; i < columns; i++) {
    const s = i / ALONG;
    const u = side > 0 ? s : 1 - s;
    uv.setXY(i, u, 0);
    uv.setXY(columns + i, u, 1);
    for (const [start, v] of [
      [top, 0],
      [top + strip, 0],
    ]) {
      uv.setXY(start + i, s, v);
      uv.setXY(start + columns + i, s, 1);
    }
  }
  for (let i = 0; i < ALONG; i++) quad(i, i + 1, columns + i + 1, columns + i);
  const printed = index.length;
  for (let i = 0; i < ALONG; i++) {
    const tail = top + i;
    quad(tail, tail + 1, tail + columns + 1, tail + columns);
    const head = top + strip + i;
    quad(head + 1, head, head + columns, head + columns + 1);
  }
  const outer = top + strip * 2;
  quad(outer, outer + 1, outer + 2, outer + 3);
  for (const [n, u, v] of [
    [0, 0, 0],
    [1, 1, 0],
    [2, 1, 1],
    [3, 0, 1],
  ]) {
    uv.setXY(outer + n, u, v);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setAttribute("uv", uv);
  geometry.setIndex(index);
  geometry.addGroup(0, printed, 0);
  geometry.addGroup(printed, index.length - printed, 1);

  paperEdge ??= matte({ map: edgeTexture(), color: PAPER, ...UNDER });
  const mesh = new Mesh<BufferGeometry, Material[]>(geometry, [paperEdge, paperEdge]);
  mesh.castShadow = mesh.receiveShadow = true;

  const half = SIZE.h / 2;
  return {
    mesh,
    /** Shapes the stack: how thick, where the fold is, and how far the book is open (closed, it's a plain block). */
    shape(height: number, fold: number, open: number) {
      mesh.visible = height > 0.004;
      if (!mesh.visible) return;
      let x = 0;
      let z = 0;
      for (let i = 0; i < columns; i++) {
        const px = fold + side * mix(i / ALONG, x, open);
        const pz = mix(height, z, open);
        position.setXYZ(i, px, -half, pz);
        position.setXYZ(columns + i, px, half, pz);
        position.setXYZ(top + i, px, -half, 0);
        position.setXYZ(top + columns + i, px, -half, pz);
        position.setXYZ(top + strip + i, px, half, 0);
        position.setXYZ(top + strip + columns + i, px, half, pz);
        if (i === ALONG) {
          position.setXYZ(outer, px, -half, 0);
          position.setXYZ(outer + 1, px, half, 0);
          position.setXYZ(outer + 2, px, half, pz);
          position.setXYZ(outer + 3, px, -half, pz);
        }
        const angle = lie(height, i);
        x += Math.cos(angle) / ALONG;
        z += Math.sin(angle) / ALONG;
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
    },
  };
}

/** How far each point of a turning page has come, 0 to 1: the lower outer corner goes first. */
function turnedAt(progress: number, s: number, v: number) {
  return smooth(progress * 1.5 - 0.42 * (1 - s) - 0.16 * v * s);
}

/** A loose page, printed on both sides. */
function createLeaf(front: Texture, back: Texture) {
  const columns = ALONG + 1;
  const count = columns * (UP + 1);
  const position = new BufferAttribute(new Float32Array(count * 3), 3);
  const normal = new BufferAttribute(new Float32Array(count * 3), 3);
  const index: number[] = [];
  const uvs = [1, -1].map((side) => {
    const uv = new BufferAttribute(new Float32Array(count * 2), 2);
    for (let r = 0; r <= UP; r++) {
      for (let i = 0; i < columns; i++) uv.setXY(r * columns + i, side > 0 ? i / ALONG : 1 - i / ALONG, r / UP);
    }
    return uv;
  });
  for (let r = 0; r < UP; r++) {
    for (let i = 0; i < ALONG; i++) {
      const a = r * columns + i;
      index.push(a, a + 1, a + columns + 1, a, a + columns + 1, a + columns);
    }
  }
  const group = new Group();
  const meshes = uvs.map((uv, i) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", position);
    geometry.setAttribute("normal", normal);
    geometry.setAttribute("uv", uv);
    geometry.setIndex(index);
    const material = matte({
      map: i ? back : front,
      color: PAPER,
      side: i ? BackSide : FrontSide,
      shadowSide: DoubleSide,
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.castShadow = i === 0;
    group.add(mesh);
    return mesh;
  });

  return {
    group,
    /**
     * Bends the page. `forward` is the way it's turning: its outer edge leads either way. `lift` keeps it just
     * above the pages under it.
     */
    bend(progress: number, forward: boolean, right: number, left: number, fold: number, lift: number) {
      for (let r = 0; r <= UP; r++) {
        const v = r / UP;
        let x = 0;
        let z = 0;
        for (let i = 0; i < columns; i++) {
          const s = i / ALONG;
          const done = forward ? turnedAt(progress, s, v) : 1 - turnedAt(1 - progress, s, v);
          const angle = mix(lie(right, i), Math.PI - lie(left, i), done);
          const n = r * columns + i;
          // All the pages meet in the fold, or the ones underneath would show there.
          position.setXYZ(n, fold + x, (v - 0.5) * SIZE.h, z + lift * Math.min(1, i / 4));
          normal.setXYZ(n, -Math.sin(angle), 0, Math.cos(angle));
          x += Math.cos(angle) / ALONG;
          z += Math.sin(angle) / ALONG;
        }
      }
      position.needsUpdate = normal.needsUpdate = true;
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

/** A flat piece of a page, from one point across it (0 to 1) to another. */
function strip(from: number, to: number, height: number) {
  const geometry = new PlaneGeometry(to - from, height);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, mix(from, to, uv.getX(i)));
  return new Mesh<PlaneGeometry, Material>(geometry);
}

/* ---------- the book ---------- */

export type BookModel = ReturnType<typeof createBook>;

export type Skins = { front: Skin; back: Skin; spine: Skin; cloth: string };

export function createBook(skins: Skins) {
  const { w, h, lip, board, block } = SIZE;
  const bare = matte({ color: linear(skins.cloth), ...UNDER });
  const front = clothMaterial(skins.front);
  const back = clothMaterial(skins.back);
  const spineCloth = clothMaterial(skins.spine);
  const boardShape = new RoundedBoxGeometry(w + lip, h + 2 * lip, board, 2, 0.009);
  const spineShape = new RoundedBoxGeometry(board, h + 2 * lip, SPINE + board, 2, 0.009);

  const group = new Group();
  const solid = (geometry: BoxGeometry, materials: Material[]) => {
    const mesh = new Mesh(geometry, materials);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };
  // The sides of a box, in order: right, left, top, bottom, front, back.
  const backBoard = solid(boardShape, [bare, bare, bare, bare, bare, back]);
  backBoard.position.x = (w + lip) / 2;
  const spinePivot = new Group();
  const spine = solid(spineShape, [bare, spineCloth, bare, bare, bare, bare]);
  spine.position.set(-board / 2, 0, SPINE / 2);
  const frontPivot = new Group();
  frontPivot.position.z = SPINE;
  const frontBoard = solid(boardShape, [bare, bare, bare, bare, front, bare]);
  frontBoard.position.x = (w + lip) / 2;
  frontPivot.add(frontBoard);
  spinePivot.add(spine, frontPivot);

  const pages = new Group();
  pages.position.z = board / 2;
  const right = createStack(1);
  const left = createStack(-1);
  pages.add(right.mesh, left.mesh);
  group.add(backBoard, spinePivot, pages);
  right.shape(block, 0, 0);
  left.shape(0, 0, 0);

  let leaves: ReturnType<typeof createLeaf>[] = [];
  let endpaper: Mesh[] = [];
  let printed: { textures: Texture[]; materials: Material[] } | undefined;
  /** How it was last posed: shaping it is work, so that's only done when something is different. */
  let posed = "";

  return {
    group,
    materials: [front, back, spineCloth],

    /** The pages of the book, in reading order: inside the cover first, two to a spread. */
    print(textures: Texture[]) {
      const page = (map: Texture) => matte({ map, color: PAPER, ...UNDER });
      // The first page is pasted inside the cover, and its last bit bridges the fold.
      const paste = page(textures[0]);
      const pasted = 1 - SPINE / 2;
      const inside = strip(0, pasted + 0.006, h);
      inside.position.set((pasted + 0.006) / 2 - 0.006, 0, -board / 2 - 0.0008);
      inside.rotation.y = Math.PI;
      const bridge = strip(pasted, pasted + SPINE, h);
      bridge.position.set(0.0008, 0, SPINE / 2);
      bridge.rotation.y = Math.PI / 2;
      endpaper = [inside, bridge];
      for (const mesh of endpaper) {
        mesh.material = paste;
        mesh.receiveShadow = true;
      }
      frontPivot.add(inside);
      spinePivot.add(bridge);
      leaves = [];
      for (let i = 1; i + 1 < textures.length; i += 2) leaves.push(createLeaf(textures[i], textures[i + 1]));
      pages.add(...leaves.map((leaf) => leaf.group));
      const last = page(textures[textures.length - 1]);
      right.mesh.material = [last, right.mesh.material[1]];
      left.mesh.material = [paste, left.mesh.material[1]]; // what the first leaf comes down on
      printed = { textures, materials: [paste, last] };
      posed = "";
    },

    /** Takes the pages out again, to free up the graphics card. */
    unprint() {
      if (!printed) return;
      for (const mesh of endpaper) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
      for (const leaf of leaves) {
        pages.remove(leaf.group);
        leaf.dispose();
      }
      for (const { mesh } of [left, right]) mesh.material = [mesh.material[1], mesh.material[1]];
      printed.materials.forEach((material) => material.dispose());
      printed.textures.forEach((texture) => texture.dispose());
      leaves = [];
      endpaper = [];
      printed = undefined;
    },

    /**
     * Opens the cover (0 to 1) and turns the leaves (0 to 1 each, in order). `forward` is the way the leaves
     * are turning.
     */
    pose(open: number, turned: number[] = [], forward = true) {
      const pose = `${open} ${turned} ${forward}`;
      if (pose === posed) return;
      posed = pose;
      const cover = Math.PI * open;
      const flat = smooth((open - 0.3) / 0.7);
      const fold = (-SPINE / 2) * flat;
      spinePivot.rotation.y = (-Math.PI / 2) * flat;
      frontPivot.rotation.y = -cover + (Math.PI / 2) * flat;

      const read = turned.reduce((sum, t) => sum + clamp(t), 0) / Math.max(1, turned.length);
      const leftHeight = block * 0.76 * read;
      const rightHeight = block - leftHeight;
      right.shape(rightHeight, fold, flat);
      left.shape(leftHeight, fold, flat);
      // Only the leaves that can be seen: the ones that are turning, and the ones on top on both sides.
      const topLeft = turned.lastIndexOf(1);
      const topRight = turned.indexOf(0);
      leaves.forEach((leaf, i) => {
        leaf.group.visible = open > 0.01 && ((turned[i] > 0 && turned[i] < 1) || i === topLeft || i === topRight);
        if (!leaf.group.visible) return;
        // Each one a hair above the next: the first on top while they're unread, the last once they're read.
        const order = mix(leaves.length - i, i + 1, turned[i]);
        // While the cover is still closing over them, the pages lie flat under it.
        leaf.group.position.z = (rightHeight + 0.001) * (1 - flat);
        leaf.bend(turned[i], forward, rightHeight * flat, leftHeight, fold, 0.0012 * order);
      });
    },
  };
}
