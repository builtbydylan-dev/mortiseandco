import { canDraw } from "@/lib/can-draw";
import { fontNames, loadFonts } from "@/lib/canvas";
import { between, clamp, smooth, swoop } from "@/lib/ease";
import type { Key } from "./model";
import { createPlayer } from "./player";
import { ourWork, type Reel } from "./reel";
import type { ComputerScene } from "./scene";
import type { Site } from "./sites";

/*
 * Runs the hero. The page scrolls while the stage stays put, and the scroll turns the computer to the
 * front, moves in on its screen, and covers it with squares of the page color, which the next section
 * scrolls over. Everything but the 3D itself happens here, so the hero works before the 3D has loaded:
 * until then, a still picture of the computer stands in.
 *
 * It shows our work, until a visitor asks to see their own website on it (see showWebsite).
 */

/** Seconds a visitor's own website is on the computer before the page moves in on it. */
const LOOK = 3.4;

export type Stage = ReturnType<typeof createStage>;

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
  const [title, form] = [root.querySelector("h1")!, root.querySelector("form")!];
  const [squares] = parts<HTMLCanvasElement>("squares");
  const labels = parts("label");
  const playButton = parts("play");
  const pen = squares.getContext("2d")!;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = !window.matchMedia("(pointer: fine)").matches;

  let scene: ComputerScene | undefined;
  /** What the computer is showing, and what it shows by itself. */
  let reel: Reel | undefined;
  let work: Reel | undefined;
  const player = createPlayer({
    still,
    onShow: (index) => root.setAttribute("data-site", reel?.sites[index].id ?? ""),
    onNext: () => scene?.press("right"),
  });

  /** Between start() and stop(), and not while the library covers the page. */
  let running = false;
  let held = false;
  let visible = true;
  let playing = true;
  let switchedOn = false;
  /** Somebody is typing, on a device that may scroll the page to make room for its keyboard. */
  let typing = false;
  let request = 0;
  let last = 0;
  let clock = 0;

  /** The size of the stage. */
  let width = 0;
  let height = 0;

  /** How far the page has scrolled through the hero, 0 to 1, following the scrollbar a little behind. */
  let progress = 0;
  /** A quick move in without scrolling (Enter): when it began, what comes after, and how far it is. */
  let rush: { began: number; arrived: (site: number) => void } | undefined;
  let rushed = 0;
  /** A visitor's own website is on. It turns toward them (0 to 1), and after a while it opens by itself. */
  let facing = false;
  let faced = 0;
  let opening: ((site: number) => void) | undefined;
  /** The mouse, from the middle of the window, and the computer following it. */
  const mouse = { x: 0, y: 0 };
  /** Where that is in the window, once there is one. */
  let pointer: { x: number; y: number } | undefined;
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

  /** Moves in on the screen without scrolling. The header steps aside for a visitor's own website. */
  function moveIn(arrived: (site: number) => void) {
    rush = { began: performance.now(), arrived };
    root.toggleAttribute("data-opening", reel !== work);
    wake();
  }

  /** Fits everything to the stage, unless it has no size (the visitor is on another page). */
  function fit() {
    const { clientWidth, clientHeight } = root;
    if (!clientWidth || !clientHeight || (clientWidth === width && clientHeight === height)) return;
    width = clientWidth;
    height = clientHeight;
    layOutSquares();
    place();
    wake();
  }

  /** Puts the computer where the page has room for it: above the headline in a tall window, or the name box. */
  function place() {
    const under = width / height < 0.839 ? title : form;
    scene?.resize(width, height, raised(), under.getBoundingClientRect().top - root.getBoundingClientRect().top);
  }

  /** How much higher the page puts the still picture than the 3D would put the computer (see .hero-still). */
  function raised() {
    const usual = width / height < 0.839 ? height / 2 - 0.49667 * width : 0.208 * height;
    const up = usual - (picture.querySelector("img")?.offsetTop ?? usual);
    return Math.abs(up) < 1 ? 0 : up;
  }

  function wake() {
    if (running && !held && !request) request = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    cancelAnimationFrame(request);
    request = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const target = typing ? 0 : scrolled();
    if (!visible) {
      progress = target; // scrolled past: keep its place and draw nothing
      return;
    }
    progress += (target - progress) * Math.min(1, dt * 7);
    if (Math.abs(target - progress) < 0.0005) progress = target;
    const moving = progress !== target;

    if (opening && progress > 0.03) opening = undefined; // on their way in by themselves
    if (opening && player.screen.to >= 0 && player.screen.since > LOOK) {
      moveIn(opening);
      opening = undefined;
    }
    if (rush) {
      rushed = Math.min(1, (now - rush.began) / 750);
      if (rushed === 1) {
        const { arrived } = rush;
        rush = undefined;
        arrived(player.current);
      }
    }
    if (facing) faced = Math.min(1, faced + dt / 1.5);

    // The scroll, or the quick move in, whichever is further.
    const along = Math.max(progress, 0.82 * swoop(rushed));
    const turn = between(0, 0.3, along);
    const dive = between(0.28, 0.8, along);

    // It keeps still until it has fully taken over from the picture.
    if (playing && switchedOn && !still) clock += dt;
    // It doesn't move on, or scroll down, while it's about to be opened.
    player.tick(dt, progress, moving, playing && !still && !rushed && !opening);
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
    const pressing = scene.draw({
      now,
      dt: playing ? dt : 0,
      screen,
      turn,
      dive,
      face: smooth(faced),
      leanX: lean.x,
      leanY: lean.y,
      clock,
      mouse: reel?.sites[screen.to]?.moves && pointer ? scene.screenAt(...onCanvas(pointer.x, pointer.y)) : undefined,
    });

    if (progress === 1 && !rush) return; // covered up: nothing to draw until the page scrolls back
    const busy =
      pressing ||
      moving ||
      rush ||
      opening ||
      (facing && faced < 1) ||
      screen.to < 0 ||
      screen.roll < 1 ||
      screen.since < 3 ||
      Math.abs(toward.x - lean.x) + Math.abs(toward.y - lean.y) > 0.001;
    if (busy || (playing && !still)) wake();
  }

  /** A point in the window as a share of the canvas, from its top left corner. */
  function onCanvas(clientX: number, clientY: number) {
    const box = canvas.getBoundingClientRect();
    return [(clientX - box.left) / box.width, (clientY - box.top) / box.height] as const;
  }

  /* ---------- the 3D ---------- */

  let loading = false;
  let live = false;

  function setLive(on: boolean) {
    live = on;
    onLive(on);
    wake();
  }

  /** Switches the computer on, or starts it up again, with something else on. */
  async function show(next: Reel, loading: Promise<void>) {
    reel = next;
    player.turnOn(next);
    wake();
    await loading;
    if (reel !== next) return;
    player.ready();
    wake();
  }

  /** Loads the 3D and switches the computer on. Resolves to false if it can't be done here. */
  async function load() {
    if (scene || loading) return true;
    if (hero.hasAttribute("data-flat") || !canDraw()) return false;
    loading = true;
    const fonts = fontNames();
    try {
      const loaded = loadFonts([`400 20px ${fonts.serif}`, `italic 400 20px ${fonts.serif}`, `500 20px ${fonts.mono}`]);
      const [{ createScene }] = await Promise.all([import("./scene"), loaded]);
      scene = await createScene({ canvas, fonts, price, ticker });
      place();
    } catch (error) {
      console.error(error);
      return false;
    }
    canvas.addEventListener("webglcontextlost", () => setLive(false));
    canvas.addEventListener("webglcontextrestored", () => setLive(true));
    if (running) frame(performance.now());
    setLive(true);

    // The still picture and the 3D match, so the canvas can fade in over it. Then the computer starts up.
    work = ourWork(sites, fonts);
    const pictures = scene.load(work, width < 700);
    await new Promise((resolve) => setTimeout(resolve, 600));
    switchedOn = true;
    await show(work, pictures);
    return true;
  }

  /* ---------- listening ---------- */

  const onMouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still) return;
    pointer = { x: e.clientX, y: e.clientY };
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
      rushed = 0;
      root.removeAttribute("data-opening");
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
      rush = opening = undefined;
      root.removeAttribute("data-opening"); // other pages need their header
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
      opening = undefined;
      if (on) return;
      rushed = 0;
      wake();
    },

    setPlaying(on: boolean) {
      playing = on;
      wake();
    },

    /** Which of our sites is on the screen. */
    get current() {
      return reel === work ? player.current : 0;
    },

    /** Whether the computer is what the visitor is looking at (so the arrow keys and Enter belong to it). */
    get inReach() {
      return running && !held && progress <= 0.4 && hero.getBoundingClientRect().bottom >= window.innerHeight * 0.6;
    },

    /** The key under the mouse, if any. The screen counts as Enter. */
    keyAt(clientX: number, clientY: number) {
      return scene?.keyAt(...onCanvas(clientX, clientY));
    },

    /** ← and → flip through the sites. Enter moves in on the one that's up, then calls `arrived` with it. */
    press(key: Key, arrived: (site: number) => void) {
      if (rush) return;
      opening = undefined;
      scene?.press(key);
      if (key !== "enter") player.move(key === "left" ? -1 : 1, progress);
      else if (still || !scene) arrived(player.current);
      else moveIn(arrived);
      wake();
    },

    /**
     * Holds still while somebody types their name, even if a phone scrolls the page to make room for its
     * keyboard. Afterwards the page goes back to where it was.
     */
    type(on: boolean) {
      if (!touch) return;
      typing = on;
      if (!on && scrolled() > 0) window.scrollTo({ top: window.scrollY + hero.getBoundingClientRect().top });
      wake();
    },

    /**
     * Puts a visitor's own website on the computer: it starts up again and turns toward them. Once they've had a
     * look, the page moves in on it and `open` is called with what's on the screen. One that they're only trying
     * out has no `open`, and stays where it is. Resolves to false if there's no computer to show it on.
     */
    async showWebsite(website: Reel, open?: (site: number) => void, key: Key = "enter") {
      if (!scene || !work || !live || !switchedOn || still) return false;
      opening = rush = undefined;
      scene.press(key);
      facing = true;
      try {
        await show(website, scene.load(website, width < 700));
      } catch {
        if (reel === website) {
          facing = false;
          faced = 0;
          void show(work, scene.load(work, width < 700));
        }
        return false;
      }
      if (reel === website && running) opening = open;
      return true;
    },
  };
}
