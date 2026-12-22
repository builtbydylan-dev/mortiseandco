import { fontsLoaded, pageFonts } from "./draw";
import { between, clamp, swoop } from "./ease";
import type { Key } from "./model";
import { createPlayer } from "./player";
import type { ComputerScene } from "./scene";
import type { Site } from "./sites";

/*
 * Runs the hero. The page scrolls while the stage stays put, and the scroll turns the computer to the
 * front, moves in on its screen, and covers it with squares of the page color, which the next section
 * scrolls over. Everything but the 3D itself happens here, so the hero works before the 3D has loaded:
 * until then, a still picture of the computer stands in.
 */

export type Stage = ReturnType<typeof createStage>;

/** What draws the 3D when there's no graphics card to do it: too slow for this. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** The name of the graphics card. Chrome and Safari only tell through an extension. */
function graphicsCard(gl: WebGL2RenderingContext) {
  const name = String(gl.getParameter(gl.RENDERER));
  const info = name === "WebKit WebGL" ? gl.getExtension("WEBGL_debug_renderer_info") : null;
  return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : name;
}

/** Whether this browser can draw the computer (quickly), and the visitor isn't saving data. */
function canDraw() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const fast = !SOFTWARE.test(graphicsCard(gl));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return fast;
  } catch {
    return false;
  }
}

function fade(elements: Iterable<HTMLElement>, amount: number) {
  const opacity = amount > 0.98 ? "" : amount.toFixed(3);
  for (const { style } of elements) {
    if (style.opacity === opacity) continue;
    style.opacity = opacity;
    style.visibility = amount < 0.02 ? "hidden" : ""; // out of reach for the mouse and the keyboard too
  }
}

export function createStage({
  root,
  sites,
  price,
  ticker,
  onLive,
}: {
  /** The stage itself. Its parts are marked with data-part. */
  root: HTMLElement;
  sites: Site[];
  price: string;
  ticker: string;
  /** The 3D has taken over from the still picture (true), or has had to give it back (false). */
  onLive: (live: boolean) => void;
}) {
  const parts = <T extends HTMLElement>(name: string) => root.querySelectorAll<T>(`[data-part="${name}"]`);
  const hero = root.parentElement as HTMLElement;
  const [canvas] = parts<HTMLCanvasElement>("computer");
  const [picture] = parts("picture");
  const [squares] = parts<HTMLCanvasElement>("squares");
  const labels = parts("label");
  const playButton = parts("play");
  const pen = squares.getContext("2d")!;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = !window.matchMedia("(pointer: fine)").matches;

  let scene: ComputerScene | undefined;
  const player = createPlayer({
    count: sites.length,
    still,
    onShow: (index) => root.setAttribute("data-site", sites[index].slug),
    onNext: () => scene?.press("right"),
  });

  /** Between start() and stop(), and not while the library covers the page. */
  let running = false;
  let held = false;
  let visible = true;
  let playing = true;
  let switchedOn = false;
  let request = 0;
  let last = 0;
  let clock = 0;

  /** The size of the stage. */
  let width = 0;
  let height = 0;

  /** How far the page has scrolled through the hero, 0 to 1, following the scrollbar a little behind. */
  let progress = 0;
  /** A quick move in without scrolling (Enter): when it began, what comes after, and how far it is. */
  let rush: { began: number; arrived: () => void } | undefined;
  let rushed = 0;
  /** The mouse, from the middle of the window, and the computer following it. */
  const mouse = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };

  /* ---------- squares of the page color ---------- */

  let cells: { x: number; y: number; when: number }[] = [];
  let cell = 0;
  let covered = 0;

  function layOutSquares() {
    const columns = width > 700 ? 16 : 8;
    cell = Math.ceil(width / columns);
    squares.width = width;
    squares.height = height;
    cells = [];
    for (let y = 0; y * cell < height; y++) {
      for (let x = 0; x < columns; x++) cells.push({ x: x * cell, y: y * cell, when: Math.random() * 0.96 });
    }
    covered = 0;
  }

  function cover(amount: number) {
    if (Math.abs(amount - covered) < 0.002) return;
    covered = amount;
    pen.clearRect(0, 0, squares.width, squares.height);
    pen.fillStyle = getComputedStyle(root).backgroundColor;
    for (const { x, y, when } of cells) if (when < amount) pen.fillRect(x, y, cell + 1, cell + 1);
  }

  /* ---------- frames ---------- */

  /** Where the scrollbar puts us. Without the extra scroll height (see .hero in globals.css) it's always 0. */
  function scrolled() {
    const distance = hero.offsetHeight - root.offsetHeight;
    return distance > 0 ? clamp(-hero.getBoundingClientRect().top / distance) : 0;
  }

  /** Fits everything to the stage, unless it has no size (the visitor is on another page). */
  function fit() {
    const { clientWidth, clientHeight } = root;
    if (!clientWidth || !clientHeight || (clientWidth === width && clientHeight === height)) return;
    width = clientWidth;
    height = clientHeight;
    layOutSquares();
    scene?.resize(width, height);
    wake();
  }

  function wake() {
    if (running && !held && !request) request = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    cancelAnimationFrame(request);
    request = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const target = scrolled();
    if (!visible) {
      progress = target; // scrolled past: keep its place and draw nothing
      return;
    }
    progress += (target - progress) * Math.min(1, dt * 7);
    if (Math.abs(target - progress) < 0.0005) progress = target;
    const moving = progress !== target;

    if (rush) {
      rushed = Math.min(1, (now - rush.began) / 750);
      if (rushed === 1) {
        const { arrived } = rush;
        rush = undefined;
        arrived();
      }
    }

    // The scroll, or the quick move in, whichever is further.
    const along = Math.max(progress, 0.82 * swoop(rushed));
    const turn = between(0, 0.3, along);
    const dive = between(0.28, 0.8, along);

    // It keeps still until it has fully taken over from the picture.
    if (playing && switchedOn && !still) clock += dt;
    player.tick(dt, progress, moving, playing && !still && !rushed);
    const swaying = { x: Math.sin(clock * 0.5) * 0.2, y: 0 };
    const toward = touch || !switchedOn ? swaying : mouse;
    lean.x += (toward.x - lean.x) * Math.min(1, dt * 4);
    lean.y += (toward.y - lean.y) * Math.min(1, dt * 4);

    fade(labels, 1 - between(0, 0.07, along));
    // The pause button stays for as long as the computer can move on by itself.
    fade(playButton, 1 - between(0.54, 0.62, along));
    cover(between(0.8, 1, progress));
    if (!live) picture.style.scale = String(1 + 3.6 * dive); // it can't turn, but it can get closer
    if (!scene) {
      if (moving || rush) wake();
      return;
    }

    const { screen } = player;
    const pressing = scene.draw({ now, screen, turn, dive, leanX: lean.x, leanY: lean.y, clock });

    if (progress === 1 && !rush) return; // covered up: nothing to draw until the page scrolls back
    const busy =
      pressing ||
      moving ||
      rush ||
      screen.to < 0 ||
      screen.roll < 1 ||
      screen.since < 3 ||
      Math.abs(toward.x - lean.x) + Math.abs(toward.y - lean.y) > 0.001;
    if (busy || (playing && !still)) wake();
  }

  /* ---------- the 3D ---------- */

  let loading = false;
  let live = false;

  function setLive(on: boolean) {
    live = on;
    onLive(on);
    wake();
  }

  /** Loads the 3D and switches the computer on. Resolves to false if it can't be done here. */
  async function load() {
    if (scene || loading) return true;
    if (!canDraw()) return false;
    loading = true;
    try {
      const fonts = pageFonts();
      const [{ createScene }] = await Promise.all([import("./scene"), fontsLoaded(fonts)]);
      const created = await createScene({ canvas, sites, fonts, price, ticker });
      created.resize(width, height);
      scene = created;
    } catch (error) {
      console.error(error);
      return false;
    }
    canvas.addEventListener("webglcontextlost", () => setLive(false));
    canvas.addEventListener("webglcontextrestored", () => setLive(true));
    if (running) frame(performance.now());
    setLive(true);

    // The still picture and the 3D match, so the canvas can fade in over it. Then the computer starts up.
    setTimeout(() => {
      switchedOn = true;
      player.turnOn();
      wake();
    }, 600);
    await scene.load(width < 700);
    player.ready();
    wake();
    return true;
  }

  /* ---------- listening ---------- */

  const onMouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still) return;
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;
    wake();
  };
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  const size = new ResizeObserver(fit);

  return {
    load,

    /** Starts (or carries on) while the homepage is showing. */
    start() {
      running = true;
      progress = scrolled();
      last = performance.now();
      fit();
      inView.observe(hero);
      size.observe(root);
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("pointermove", onMouse, { passive: true });
      wake();
    },

    stop() {
      running = false;
      cancelAnimationFrame(request);
      request = 0;
      inView.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onMouse);
    },

    /** Stops drawing while something covers the page. */
    hold(on: boolean) {
      held = on;
      if (on) return;
      rushed = 0;
      wake();
    },

    setPlaying(on: boolean) {
      playing = on;
      wake();
    },

    /** The site on the screen. */
    get current() {
      return player.current;
    },

    /** Whether the computer is what the visitor is looking at (so the arrow keys and Enter belong to it). */
    get inReach() {
      return running && !held && progress <= 0.4 && hero.getBoundingClientRect().bottom >= window.innerHeight * 0.6;
    },

    /** Puts a site on the screen. If none of the computer can be seen from here, the page goes up to it. */
    show(index: number) {
      if (!visible || progress === 1) {
        window.scrollTo({ top: 0, behavior: "instant" });
        root.focus({ preventScroll: true });
        progress = scrolled();
      }
      player.pick(index, progress);
      wake();
    },

    /** The key under the mouse, if any. */
    keyAt(clientX: number, clientY: number) {
      const box = canvas.getBoundingClientRect();
      return scene?.keyAt((clientX - box.left) / box.width, (clientY - box.top) / box.height);
    },

    /** ← and → flip through the sites. Enter moves in on the screen, then calls `arrived`. */
    press(key: Key, arrived: () => void) {
      if (rush) return;
      scene?.press(key);
      if (key !== "enter") player.move(key === "left" ? -1 : 1, progress);
      else if (still || !scene) arrived();
      else rush = { began: performance.now(), arrived };
      wake();
    },
  };
}
