import { canDraw } from "@/lib/can-draw";
import { clamp, mix, smooth } from "@/lib/ease";
import { AWAY, DOOR, EYE, LOAD } from "./plan";
import type { Fit, LiftScene, Moment } from "./scene";

/*
 * Runs the lift on the 404 page. It comes to a stop, and its doors open onto a floor that isn't built yet. When
 * the visitor picks a floor that is, it takes them there: the doors close and open again onto the color of the
 * pages, and the camera goes out through them. Where everything goes is up to the page's styles: the 3D is drawn
 * around the place they give the doors.
 */

export type Ride = ReturnType<typeof createRide>;

/** How far the camera follows the mouse to the side and up, in meters. */
const ASIDE = 0.2;
const UP = 0.08;
/** Things outside come to rest after this many seconds without the visitor doing anything. */
const PATIENCE = 60;

/** Arriving: how long the last floors take, and the doors, in seconds. */
const FLOORS = 0.75;
const DOORS = 0.95;
/** Leaving: how long the doors take to close, the ride, the doors again, and the step out. */
const SHUT = 0.4;
const DOWN = 0.55;
const APART = 0.45;
const OUT = 0.65;

export function createRide({
  root,
  sky,
  onLive,
}: {
  /**
   * The stage: everything in the lift. Its --open says how far the doors are open (0 to 1), --gone how much of
   * the lift has faded away, and data-there that it's at the floor the visitor picked.
   */
  root: HTMLElement;
  /** The picture of the sky (made by scripts/clouds.mjs). */
  sky: string;
  /** The 3D has taken over from the drawn lift (true), or has had to give it back (false). */
  onLive: (live: boolean) => void;
}) {
  const canvas = root.querySelector("canvas") as HTMLCanvasElement;
  const place = (name: string) => root.querySelector(`[data-place="${name}"]`) as HTMLElement;
  const door = place("door");
  /** What's fixed to the wall: it grows as you walk up to it. */
  const fixtures = place("fixtures");

  let scene: LiftScene | undefined;
  let running = false;
  let visible = true;
  let request = 0;
  let then = 0;
  let time = 0;
  let busy = 0;

  let width = 0;
  let height = 0;
  /** The place straight ahead, and how big a meter is on the wall. */
  const lens = { x: 0, y: 0, meter: 100 };
  let shape: Fit = { half: 1, left: -2, right: 2, height: 2.6 };

  /** What the lift is doing, since when, how far the doors were open then, and what to do at the end. */
  let doing: "arriving" | "standing" | "leaving" = "arriving";
  let since = 0;
  let wasOpen = 0;
  let atTheEnd: (() => void) | undefined;

  const mouse = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  /** The beam on the crane: how far it's turned, how far it swings to the side, and how fast. */
  const beam = { turn: 0.1, swing: 0.01, turning: 0, swinging: 0 };

  /* ---------- places ---------- */

  function fit() {
    const { clientWidth, clientHeight } = root;
    if (!clientWidth || !clientHeight) return; // the visitor is on another page
    const resized = clientWidth !== width || clientHeight !== height;
    [width, height] = [clientWidth, clientHeight];
    lens.meter = door.offsetHeight / DOOR;
    lens.x = door.offsetLeft + door.offsetWidth / 2;
    lens.y = door.offsetTop + door.offsetHeight - EYE * lens.meter;
    const css = getComputedStyle(door);
    const meters = (px: number) => (px - lens.x) / lens.meter;
    const side = (name: string) => meters(width * parseFloat(css.getPropertyValue(name)));
    shape = {
      half: door.offsetWidth / 2 / lens.meter,
      left: side("--left-wall"),
      right: side("--right-wall"),
      height: DOOR + (door.offsetTop - place("ceiling").offsetHeight) / lens.meter,
    };
    fixtures.style.transformOrigin = `${lens.x}px ${lens.y}px`;
    if (resized) scene?.resize(width, height);
    scene?.fit(shape);
    wake();
  }

  /** Where the beam on the crane is on the page. */
  function onBeam(x: number, y: number) {
    const [bx, by, bz] = LOAD.at;
    const scale = (lens.meter * AWAY) / (AWAY - bz);
    const [cx, cy] = [lens.x + bx * scale, lens.y - (by - EYE) * scale];
    const near = Math.abs(x - cx) < (LOAD.length / 2) * scale && Math.abs(y - cy) < LOAD.height * 0.8 * scale;
    return near && y > door.offsetTop && doing === "standing";
  }

  /* ---------- moments ---------- */

  const still = { passing: 0, speed: 0, day: 1, open: 1, there: 0, z: AWAY, jolt: 0, gone: 0 };

  /** The little jolt when it stops, `t` seconds ago: how far everything moves, in meters. */
  const settling = (t: number) => (t > 0 && t < 0.8 ? 0.014 * Math.exp(-7 * t) * Math.sin(26 * t) : 0);

  /** The lift coming up to the floor that isn't built, `t` seconds on. */
  function arriving(t: number) {
    const left = clamp(1 - t / FLOORS);
    const after = t - FLOORS;
    return {
      ...still,
      passing: -1.7 * left * left,
      speed: left,
      day: smooth((after + 0.3) / 0.3),
      open: smooth((after - 0.14) / DOORS),
      jolt: settling(after),
    };
  }

  /** The way to the floor the visitor picked. */
  function leaving(t: number) {
    const shut = SHUT * wasOpen;
    const down = t - shut;
    const there = down - DOWN;
    if (down < 0) return { ...still, open: wasOpen * (1 - smooth(t / shut)) };
    const fast = Math.sin(Math.PI * clamp(down / DOWN));
    const out = clamp((there - 0.12) / OUT);
    return {
      ...still,
      passing: -1.6 * smooth(down / DOWN),
      speed: fast,
      day: there < -0.3 ? 1 - smooth(down / 0.14) : smooth((there + 0.24) / 0.24),
      there: there < -0.3 ? 0 : 1,
      open: smooth(there / APART),
      z: mix(AWAY, 0.12, out * out * (2 - out)),
      jolt: -settling(there),
      gone: smooth((out - 0.66) / 0.3),
    };
  }

  /** The wind outside, and what's left of the last push. */
  function swing(dt: number) {
    const calm = [0.1 + 0.11 * Math.sin(time * 0.31) + 0.03 * Math.sin(time * 0.83 + 2), 0.009 * Math.sin(time * 0.7)];
    beam.turning += (-0.7 * (beam.turn - calm[0]) - 0.35 * beam.turning) * dt;
    beam.swinging += (-3.6 * (beam.swing - calm[1]) - 0.5 * beam.swinging) * dt;
    beam.turn += beam.turning * dt;
    beam.swing += beam.swinging * dt;
  }

  /* ---------- frames ---------- */

  function wake() {
    if (running && !request) request = requestAnimationFrame(frame);
  }

  function stir() {
    busy = performance.now();
    wake();
  }

  function frame(now: number) {
    request = 0;
    const dt = clamp((now - then) / 1000, 0, 0.05);
    then = now;
    if (!scene || (!visible && doing !== "leaving")) return;

    const t = (now - since) / 1000;
    const how = doing === "arriving" ? arriving(t) : doing === "leaving" ? leaving(t) : still;
    if (doing === "arriving" && how.open === 1) doing = "standing";

    const follow = Math.min(1, dt * 4);
    const to = doing === "leaving" ? { x: 0, y: 0 } : mouse;
    lean.x += (to.x - lean.x) * follow;
    lean.y += (to.y - lean.y) * follow;
    const swaying = Math.abs(to.x - lean.x) + Math.abs(to.y - lean.y) > 0.002;

    // The clouds and the beam go on by themselves, and slow down when nobody's there.
    const lively = 1 - smooth(((now - busy) / 1000 - PATIENCE) / 3);
    time += dt * lively;
    swing(dt * lively);

    const { z, jolt, open, gone, ...rest } = how;
    const shake = jolt * lens.meter;
    const moment: Moment = {
      ...rest,
      open,
      gone,
      now,
      time,
      lamp: 1,
      view: { ...lens, y: lens.y + shake, z, aside: lean.x * ASIDE, up: -lean.y * UP },
      swing: [beam.turn, beam.swing],
    };
    scene.draw(moment);

    root.style.setProperty("--open", open.toFixed(4));
    root.style.setProperty("--gone", gone.toFixed(3));
    root.toggleAttribute("data-there", how.there === 1);
    // The words are out there, too, a little beyond the doors.
    const beyond = 1 - AWAY / (AWAY + 1.6);
    root.style.setProperty("--aside", `${(moment.view.aside * lens.meter * beyond).toFixed(2)}px`);
    root.style.setProperty("--up", `${(-moment.view.up * lens.meter * beyond).toFixed(2)}px`);
    fixtures.style.transform =
      z < AWAY || shake ? `translateY(${shake.toFixed(2)}px) scale(${(AWAY / z).toFixed(4)})` : "";

    if (gone === 1 && atTheEnd) {
      atTheEnd();
      atTheEnd = undefined;
      return;
    }
    if (doing !== "standing" || swaying || lively > 0) wake();
  }

  /* ---------- the visitor ---------- */

  function onMove(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    mouse.x = clamp(e.clientX / window.innerWidth) - 0.5;
    mouse.y = clamp(e.clientY / window.innerHeight) - 0.5;
    stir();
    const box = canvas.getBoundingClientRect();
    const here = !!scene && e.target === canvas && onBeam(e.clientX - box.left, e.clientY - box.top);
    canvas.style.cursor = here ? "pointer" : "";
    if (here) canvas.setAttribute("data-cursor", "Push");
    else canvas.removeAttribute("data-cursor");
  }

  /** Someone gives the beam a push. */
  function onClick(e: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    if (!onBeam(x, y)) return;
    const side = clamp((x - lens.x) / (lens.meter * 0.6), -1, 1);
    beam.turning += side * 0.9;
    beam.swinging -= (side || 1) * 0.16;
    stir();
  }

  /** They've picked another link on the way, in the menu for example: that's where they're going now. */
  function onOther(e: MouseEvent) {
    const link = e.target instanceof Element && e.target.closest("a");
    if (link && !root.contains(link) && e.defaultPrevented) atTheEnd = undefined;
  }

  /* ---------- the 3D ---------- */

  let loaded = false;

  async function load() {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (loaded || calm || !canDraw()) return;
    loaded = true;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(); // so it can be restored
      scene = undefined;
      doing = "standing";
      root.style.setProperty("--open", "1");
      fixtures.style.transform = "";
      onLive(false);
      atTheEnd?.();
      atTheEnd = undefined;
    });
    canvas.addEventListener("webglcontextrestored", () => void make());
    await make();
  }

  async function make() {
    try {
      const { createScene } = await import("./scene");
      const made = await createScene({ canvas, sky, fit: shape });
      made.resize(width, height);
      made.fit(shape);
      // The drawn doors don't wait for the 3D forever. If they've begun to open, they go first.
      const [opening] = root.getAnimations();
      const begun = !opening || Number(getComputedStyle(root).getPropertyValue("--open")) > 0;
      if (begun) {
        await opening?.finished;
        doing = "standing";
      }
      root.style.setProperty("--open", begun ? "1" : "0");
      root.style.animation = "none";
      scene = made;
    } catch (error) {
      console.error(error);
      return;
    }
    since = then = busy = performance.now();
    if (running) frame(since);
    onLive(true);
  }

  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  const size = new ResizeObserver(fit);

  return {
    /**
     * Takes the visitor to a floor, and then calls `arrived`. Returns false if there's no 3D to do it with, or
     * they're on the way already and don't want to wait.
     */
    go(arrived: () => void) {
      if (!scene || doing === "leaving") return false;
      wasOpen = Number(root.style.getPropertyValue("--open")) || 0;
      doing = "leaving";
      since = performance.now();
      atTheEnd = arrived;
      stir();
      return true;
    },

    start() {
      running = true;
      then = busy = performance.now();
      fit();
      void load();
      inView.observe(root);
      size.observe(root);
      size.observe(door);
      window.addEventListener("pointermove", onMove, { passive: true, capture: true });
      window.addEventListener("scroll", stir, { passive: true });
      window.addEventListener("keydown", stir);
      window.addEventListener("click", onOther);
      canvas.addEventListener("click", onClick);
      wake();
    },

    /** The visitor has gone to another page. If they come back, the lift is where they found it. */
    stop() {
      running = false;
      cancelAnimationFrame(request);
      request = 0;
      atTheEnd = undefined;
      if (scene) {
        doing = "standing";
        root.style.setProperty("--open", "1");
        root.style.setProperty("--gone", "0");
        root.removeAttribute("data-there");
        fixtures.style.transform = "";
      }
      inView.disconnect();
      size.disconnect();
      window.removeEventListener("pointermove", onMove, { capture: true });
      window.removeEventListener("scroll", stir);
      window.removeEventListener("keydown", stir);
      window.removeEventListener("click", onOther);
      canvas.removeEventListener("click", onClick);
    },
  };
}
