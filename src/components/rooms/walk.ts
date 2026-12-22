import { canDraw } from "@/lib/can-draw";
import { clamp, mix, smooth } from "@/lib/ease";
import { AWAY, DOOR, EYE, patchesAt, POOL, SIZES, WALL, wallAt, type Patch, type Places, type Shape } from "./plan";
import type { RoomsScene } from "./scene";
import { LENGTH, STAND, STOPS, WALK } from "./steps";
import { project, type View } from "./view";

/*
 * Runs the walk on the About page. Scrolling moves the camera: it stands still in front of a wall while the
 * light moves over it, then goes through the door to the next one. The words are ordinary HTML that moves along
 * with the walls they're on. Where everything goes is up to the page's styles: elements marked with data-place
 * are measured, and the 3D is drawn there.
 */

export type Walk = ReturnType<typeof createWalk>;

/** How far the camera follows the mouse to the side and up, in meters. */
const ASIDE = 0.34;
const UP = 0.14;
/** The leaves and the water come to rest after this many seconds without the visitor doing anything. */
const PATIENCE = 40;

export function createWalk({
  root,
  light,
  photo,
  onLive,
  onStop,
}: {
  /** The stage. It stays in the window while its parent, the section, scrolls past. */
  root: HTMLElement;
  light: Record<Shape, string>;
  photo: string;
  /** The 3D has taken over from the still pictures (true), or has had to give it back (false). */
  onLive: (live: boolean) => void;
  /** The visitor has come to another wall. */
  onStop: (stop: number) => void;
}) {
  const section = root.parentElement as HTMLElement;
  const canvas = root.querySelector("canvas") as HTMLCanvasElement;
  const words = [...root.querySelectorAll<HTMLElement>("[data-stop]")];
  const plan = root.querySelector<HTMLElement>("[data-place='plan']");
  const spots = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-place="${name}"]`)];
  const touch = !window.matchMedia("(pointer: fine)").matches;

  let scene: RoomsScene | undefined;
  let running = false;
  let visible = true;
  let request = 0;
  let then = 0;
  let drawn = 0;
  let busy = 0;
  let time = 0;

  let width = 0;
  let height = 0;
  let shape: Shape = "wide";
  /** Which rooms the scene was made for. */
  let built: Shape | undefined;
  /** The place straight ahead, and how big a meter is, from where the door is on the page. */
  const lens = { x: 0, y: 0, meter: 100 };
  let places: Places = { mark: [0, 0, 1, 1], picture: [0, 0, 1, 1], rows: [] };

  /** How far along the walk the visitor is, in screens of scrolling. */
  let at = 0;
  let stop = 0;
  let view: View = { z: AWAY, aside: 0, up: 0, ...lens };
  const mouse = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  /** Drops in the pool: x, z, when they fell (on the clock of `time`) and how strong. */
  let drops: number[][] = [];
  let nextDrop = 0;

  /* ---------- places ---------- */

  const distance = () => section.offsetHeight - root.offsetHeight;
  const pinned = () => distance() > 1;
  const scrolled = () => clamp(-section.getBoundingClientRect().top / distance()) * LENGTH;

  /** Where an element is laid out on the stage, whatever the walk is doing with it. */
  function boxOf(element: HTMLElement) {
    let [x, y] = [0, 0];
    for (let e: HTMLElement | null = element; e && e !== root; e = e.offsetParent as HTMLElement | null) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return { x, y, width: element.offsetWidth, height: element.offsetHeight };
  }

  /** The same, in meters on the wall. */
  function onWall(element: HTMLElement) {
    const box = boxOf(element);
    const x = (px: number) => (px - lens.x) / lens.meter;
    const y = (px: number) => EYE - (px - lens.y) / lens.meter;
    return [x(box.x), y(box.y + box.height), x(box.x + box.width), y(box.y)];
  }

  function fit() {
    const { clientWidth, clientHeight } = root;
    if (!clientWidth || !clientHeight) return; // the visitor is on another page
    const resized = clientWidth !== width || clientHeight !== height;
    width = clientWidth;
    height = clientHeight;
    const [doorway] = spots("door");
    shape = getComputedStyle(doorway).getPropertyValue("--shape").trim() === "wide" ? "wide" : "tall";
    const door = boxOf(doorway);
    lens.meter = door.height / DOOR.height;
    // The door is centered on its place with `translate`, so its place is its middle.
    lens.x = door.x;
    lens.y = door.y + door.height - EYE * lens.meter;
    places = {
      mark: onWall(spots("mark")[0]),
      picture: onWall(spots("picture")[0]),
      rows: spots("row").map(onWall),
    };
    if (resized) scene?.resize(width, height);
    if (running && !scene && loaded !== "never") void load();
    else if (scene && built !== shape && pinned()) void rebuild();
    if (!pinned()) letGo();
    wake();
  }

  /* ---------- the walk ---------- */

  /** Where the camera stands at each stop, and at the very end: in the last doorway, with nothing else in view. */
  const placeOf = (i: number) => (i < STOPS ? wallAt(shape, i) + AWAY : wallAt(shape, STOPS - 1) - WALL + 0.3);

  /** Where each stop starts, in screens of scrolling. */
  const startOf = (i: number) => {
    let sum = 0;
    for (let k = 0; k < i; k++) sum += STAND[k] + WALK[k];
    return sum;
  };

  /** Which stop the visitor is at or leaving, and how far on the way to the next (0 to 1). */
  function whereIs(screens: number) {
    let i = 0;
    while (i < STOPS - 1 && screens >= startOf(i + 1)) i++;
    return { i, gone: clamp((screens - startOf(i) - STAND[i]) / WALK[i]) };
  }

  /** How far the light in a room has come (0 to 1). It starts when you're through the door, and ends well before you leave. */
  function arrived(room: number) {
    const start = startOf(room);
    const from = start - WALK[room - 1] * 0.42;
    return clamp((at - from) / (start + STAND[room] * 0.62 - from));
  }

  /** The sunlight in the rooms, moving to its places on the walls. */
  function patches(): Patch[][] {
    const [[post, tenon], [window], bars] = patchesAt(places);
    const shift = ({ rects, tint }: Patch, dx: number, dy: number, much: number): Patch => ({
      rects: rects.map(([l, b, r, t]) => [l + dx, b + dy, r + dx, t + dy]),
      tint: tint.map((v) => v * smooth(much)),
    });
    // The name: two pieces of light slide together, into the logo.
    const one = arrived(1);
    const apart = 1 - smooth((one - 0.15) / 0.85);
    // Dylan: the light of a window comes down the wall and finds the picture.
    const two = arrived(2);
    const off = 1 - smooth(two);
    // How we work: a bar of light for each line, one after another.
    const three = arrived(3);
    return [
      [shift(post, -apart * 0.55, apart * 0.7, one * 2.4), shift(tenon, apart * 1.05, apart * 0.7, one * 2.4 - 0.2)],
      [shift(window, off * 1.5, off * 1.9, two * 2)],
      bars.map(({ rects: [[l, b, r, t]], tint }, i) => {
        const come = smooth(three * 2.2 - i * 0.4);
        return { rects: [[mix(r, l, come), b, r, t]], tint: tint.map((v) => v * smooth(come * 2.5)) };
      }),
    ];
  }

  /** Puts the words where the walls are that they're written on. */
  function placeWords() {
    const first = words.findIndex((_, i) => view.z > wallAt(shape, i) + 0.02);
    words.forEach((element, i) => {
      const wall = wallAt(shape, i);
      const away = view.z - wall;
      // Only the wall ahead can be read, and the next one through the door, on the way to it. On a phone the words
      // would pass under the page's header as you walk, so there they're gone sooner.
      let shown = 0;
      if (i === first) shown = smooth(shape === "wide" ? (away - 1.3) / 2.2 : (away - 3.9) / 2.5);
      else if (first >= 0 && i === first + 1) shown = smooth((AWAY * 2 + 0.6 - away) / 2.6);
      const { style } = element;
      style.opacity = String(shown);
      element.toggleAttribute("data-near", shown > 0.6 && Math.abs(away - AWAY) < 2.5);
      if (!shown) return;
      const scale = AWAY / away;
      const still = Math.abs(scale - 1) < 0.0004;
      const x = (lens.x + view.aside * lens.meter) * (1 - scale);
      const y = (lens.y - view.up * lens.meter) * (1 - scale);
      style.transform = still ? "none" : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(5)})`;
      if (i === first) {
        style.clipPath = "none";
        return;
      }
      // What the door leaves of it, seen through both ends of the doorway.
      const end = wallAt(shape, first) - WALL;
      const low = project(view, -DOOR.width / 2, 0, end);
      const high = project(view, DOOR.width / 2, DOOR.height, end);
      const [left, right] = [(low.x - x) / scale, (high.x - x) / scale];
      const [top, bottom] = [(high.y - y) / scale, (low.y - y) / scale];
      style.clipPath = `inset(${top.toFixed(1)}px ${(width - right).toFixed(1)}px ${(height - bottom).toFixed(1)}px ${left.toFixed(1)}px)`;
    });
  }

  /** Leaves the words to the page's styles again. */
  function letGo() {
    for (const { style } of words) style.opacity = style.transform = style.clipPath = "";
  }

  /* ---------- frames ---------- */

  function wake() {
    if (running && !request) request = requestAnimationFrame(frame);
  }

  /** The visitor is doing something. */
  function stir() {
    busy = performance.now();
    wake();
  }

  function look() {
    const { i, gone } = whereIs(at);
    view = {
      ...lens,
      z: mix(placeOf(i), placeOf(i + 1), smooth(gone)),
      aside: lean.x * ASIDE,
      up: -lean.y * UP,
    };
    // The light that's come furthest tells which wall the visitor is reading.
    const nearest = Math.min(STOPS - 1, gone > 0.55 ? i + 1 : i);
    if (nearest !== stop) onStop((stop = nearest));
  }

  function frame(now: number) {
    request = 0;
    const dt = Math.min(0.05, (now - then) / 1000);
    then = now;
    if (!visible || !pinned()) return;

    const goal = scrolled();
    const moving = Math.abs(goal - at) > 0.0004;
    at = moving ? at + (goal - at) * Math.min(1, dt * 8) : goal;
    const swing = Math.min(1, dt * 4);
    lean.x += (mouse.x - lean.x) * swing;
    lean.y += (mouse.y - lean.y) * swing;
    const swaying = Math.abs(mouse.x - lean.x) + Math.abs(mouse.y - lean.y) > 0.002;
    look();
    plan?.style.setProperty("--at", (whereIs(at).i + whereIs(at).gone).toFixed(3));
    if (!scene || built !== shape) {
      if (moving) wake();
      return;
    }

    const end = startOf(STOPS); // from here on there's only daylight
    const lit = String([1, 2, 3].filter((room) => arrived(room) > 0.92).length);
    if (root.dataset.lit !== lit) root.dataset.lit = lit;

    // The leaves and the water go on by themselves, at half the pace, and slow down when nobody's there.
    const alone = (now - busy) / 1000 - PATIENCE;
    const lively = 1 - smooth(alone / 3);
    time += dt * lively;
    if (moving || swaying || now - drawn > 30) {
      drawn = now;
      rain();
      scene.draw({
        now: moving || swaying ? now : 0,
        time,
        view,
        patches: patches(),
        sunny: [1, 2, 3].map((room) => smooth(arrived(room) * 1.2)),
        picture: places.picture,
        drops: drops.map(([x, z, fell, strong]) => [x, z, time - fell, strong]),
        gone: smooth((at - end + 0.12) / 0.12),
      });
      placeWords();
      if (moving) point();
    }
    if (moving || swaying || (lively > 0 && at < end)) wake();
  }

  /* ---------- the pool ---------- */

  const inPool = (x: number, z: number) => {
    const wall = wallAt(shape, 3);
    const { left, right, depth } = SIZES[shape];
    const wide = Math.abs(x) > POOL.path && x > -left && x < right;
    return wide && z > wall && z < wall + depth - POOL.strip;
  };

  function drip(x: number, z: number, strong: number) {
    drops = [...drops.filter(([, , fell]) => time - fell < 9), [x, z, time, strong]].slice(-5);
  }

  /** A drop falls now and then while you're in the last room. */
  function rain() {
    if (view.z > wallAt(shape, 2) - 1 || time < nextDrop) return;
    nextDrop = time + 3 + Math.random() * 3.5;
    const across = Math.min(3.6, lens.x / lens.meter);
    drip(
      -POOL.path - 0.4 - Math.random() * Math.max(0.3, across - 1.7),
      wallAt(shape, 3) + 0.8 + Math.random() * 2.2,
      1,
    );
  }

  /** The place on the floor under a point on the canvas. */
  function floorAt(x: number, y: number) {
    const far = lens.meter * AWAY;
    const down = (y - (lens.y - view.up * lens.meter)) / far;
    if (down <= 0.02) return undefined;
    const ahead = (EYE + view.up) / down;
    return { x: view.aside + ((x - (lens.x + view.aside * lens.meter)) / far) * ahead, z: view.z - ahead };
  }

  /* ---------- the mouse and fingers ---------- */

  /** Whether a point on the canvas is on the door ahead. */
  function onDoor(x: number, y: number) {
    const { i, gone } = whereIs(at);
    if (gone > 0.35) return false;
    const low = project(view, -DOOR.width / 2, 0, wallAt(shape, i));
    const high = project(view, DOOR.width / 2, DOOR.height, wallAt(shape, i));
    return x > low.x && x < high.x && y > high.y && y < low.y;
  }

  const pointOf = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  /** Where the mouse is on the 3D itself, and when it last made rings. */
  let over: { x: number; y: number } | undefined;
  let wet = 0;

  /** Shows whether what's under the mouse can be clicked. */
  function point() {
    const here = !!over && onDoor(over.x, over.y);
    canvas.style.cursor = here ? "pointer" : "";
    if (here) canvas.setAttribute("data-cursor", stop < STOPS - 1 ? "Go in" : "Go on");
    else canvas.removeAttribute("data-cursor");
  }

  function onMove(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    mouse.x = clamp(e.clientX / window.innerWidth) - 0.5;
    mouse.y = clamp(e.clientY / window.innerHeight) - 0.5;
    stir();
    if (!scene) return;
    over = e.target === canvas ? pointOf(e) : undefined;
    point();
    const spot = over && floorAt(over.x, over.y);
    if (spot && inPool(spot.x, spot.z) && time - wet > 0.22) {
      wet = time;
      drip(spot.x, spot.z, 0.45);
    }
  }

  function onClick(e: MouseEvent) {
    const { x, y } = pointOf(e as PointerEvent);
    stir();
    const spot = floorAt(x, y);
    if (onDoor(x, y)) go(whereIs(at).i + 1);
    else if (spot && inPool(spot.x, spot.z)) drip(spot.x, spot.z, 1.3);
  }

  /** Someone went on with the keyboard to a link in another room. */
  function onFocus(e: FocusEvent) {
    const i = words.findIndex((element) => element.contains(e.target as Node));
    if (i >= 0 && i !== stop && pinned()) go(i);
  }

  /** Walks to a stop, or on to what comes after the rooms. */
  function go(i: number, behavior: ScrollBehavior = "smooth") {
    if (!pinned()) return;
    stir();
    if (i >= STOPS) {
      section.nextElementSibling?.scrollIntoView({ behavior });
      return;
    }
    const top = window.scrollY + section.getBoundingClientRect().top;
    const screens = i && startOf(i) + STAND[i] * 0.72;
    window.scrollTo({ top: Math.ceil(top + (screens / LENGTH) * distance()), behavior });
  }

  /* ---------- the 3D ---------- */

  let loaded: "no" | "busy" | "yes" | "never" = "no";

  /** Loads the 3D. Resolves to false if it can't be done here. */
  async function load(): Promise<boolean> {
    if (loaded === "never" || section.hasAttribute("data-flat")) return false;
    // In a very small window the rooms are pictures, one above the other.
    if (loaded !== "no" || !pinned()) return true;
    loaded = "busy";
    if (!canDraw()) {
      loaded = "never";
      return false;
    }
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(); // so it can be restored
      scene = built = undefined;
      letGo();
      onLive(false);
    });
    canvas.addEventListener("webglcontextrestored", () => void rebuild());
    const done = await rebuild();
    loaded = done ? "yes" : "never";
    return done;
  }

  async function rebuild() {
    const wanted = shape;
    built = undefined;
    try {
      const { createScene } = await import("./scene");
      const made = await createScene({ canvas, shape: wanted, light, photo });
      if (wanted !== shape) return rebuild(); // the window changed meanwhile
      made.resize(width, height);
      scene = made;
      built = wanted;
    } catch (error) {
      console.error(error);
      return false;
    }
    at = scrolled();
    then = busy = performance.now();
    if (running && pinned()) {
      drawn = 0;
      frame(then);
    }
    onLive(true);
    return true;
  }

  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  const size = new ResizeObserver(fit);

  return {
    load,
    go,

    start() {
      running = true;
      then = busy = performance.now();
      fit();
      inView.observe(section);
      size.observe(root);
      for (const element of [...words, ...spots("mark"), ...spots("picture"), ...spots("row")]) size.observe(element);
      window.addEventListener("scroll", stir, { passive: true });
      window.addEventListener("keydown", stir);
      // Before the label that follows the mouse (cursor-label.tsx) looks at what's under it.
      if (!touch) window.addEventListener("pointermove", onMove, { passive: true, capture: true });
      canvas.addEventListener("click", onClick);
      root.addEventListener("focusin", onFocus);
      at = scrolled();
      const asked = words.findIndex(({ id }) => id && `#${id}` === window.location.hash);
      if (asked > 0) go(asked, "instant");
      wake();
    },

    stop() {
      running = false;
      cancelAnimationFrame(request);
      request = 0;
      inView.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", stir);
      window.removeEventListener("keydown", stir);
      window.removeEventListener("pointermove", onMove, { capture: true });
      canvas.removeEventListener("click", onClick);
      root.removeEventListener("focusin", onFocus);
    },
  };
}
