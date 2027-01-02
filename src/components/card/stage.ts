import { encode } from "uqr";
import { fontNames, loadFonts } from "@/lib/canvas";
import { clamp, smooth } from "@/lib/ease";
import type { Point } from "../computer/reel";
import { cardPath } from "./address";
import { CARD, keys, PICTURE, WALL, type KeyId } from "./layout";
import { GIVES, type Words } from "./model";
import { createScene, type Pose } from "./scene";
import { createScreen } from "./screen";
import { createShow } from "./show";
import type { Line } from "./slides";

/*
 * Runs the card: how it hangs in somebody's hand, turns over, comes apart and together again, and what its keys and
 * its screen do. The links and buttons that lie over it are in card.tsx, and go along with every move it makes.
 */

const FACE = CARD.depth / 2;
/** Seconds into clasp() when the two halves hit each other. */
const CLICK = 0.62;

export type Stage = Awaited<ReturnType<typeof createStage>>;

/** How far its halves are apart, `t` seconds after they've let go of each other: they part, snap shut and settle. */
function clasp(t: number) {
  if (t < 0.4) return 0.26 * smooth(t / 0.4);
  if (t < CLICK) return 0.26 * (1 - ((t - 0.4) / (CLICK - 0.4)) ** 2);
  return 0.022 * Math.exp(-9 * (t - CLICK)) * Math.abs(Math.sin(20 * (t - CLICK)));
}

/** Loads everything the card needs, and draws it for the first time. */
export async function createStage({
  room,
  card,
  words,
  photo,
  name,
  onSide,
  onSign,
  onLive,
}: {
  /** The wall it's in front of, which takes the color of what's on the screen, with the canvas to draw on. */
  room: HTMLElement;
  /** The card's place on the page. Its parts are marked with data-part. */
  card: HTMLElement;
  /** What's printed on it, and what's on its screen. */
  words: Words & { startup: Line[]; hello: string[]; wall: string };
  photo: string;
  /** Somebody's business, if it came along in the address. */
  name: string;
  /** Another side has come to the front. */
  onSide: (side: "front" | "back") => void;
  /** The wall says something else. */
  onSign: (sign: string) => void;
  /** The 3D has taken over from the still picture (true), or has had to give it back (false). */
  onLive: (live: boolean) => void;
}) {
  const part = <T extends HTMLElement>(name: string) => card.querySelector<T>(`[data-part="${name}"]`)!;
  const canvas = room.querySelector("canvas")!;
  const body = part("body");
  const glass = part("glass");
  const input = part<HTMLInputElement>("name");
  const go = part("go");

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scale = card.clientWidth < 400 ? 0.625 : 1;

  const fonts = fontNames();
  await loadFonts([
    ...[400, 500, 600].map((weight) => `${weight} 20px ${fonts.serif}`),
    ...[500, 600].flatMap((weight) => [`${weight} 20px ${fonts.sans}`, `${weight} 20px ${fonts.mono}`]),
    `700 20px ${fonts.hand}`,
  ]);
  const screen = createScreen({ fonts, scale });
  const scene = await createScene({ canvas, fonts, words, screen: screen.material });
  const show = createShow({
    screen,
    fonts,
    scale,
    words,
    photo,
    still,
    onWall(color, sign) {
      paintWall(color);
      onSign(sign);
    },
    onReady: wake,
  });

  /** Seconds it has been moving, and seconds until it comes on, once it's there. */
  let clock = 0;
  let wait = Infinity;
  /** Seconds since its halves let go of each other. */
  let parted = Infinity;
  /** How far it has turned, how fast that changes, and how many half turns it's on its way to. */
  let angle = 0;
  let speed = 0;
  let goal = 0;
  /** How it leans, and where the mouse is from the middle of the window (-0.5 to 0.5). */
  const lean = { x: 0, y: 0 };
  let mouse: Point | undefined;
  /** Where the mouse is on the screen's picture, in its own pixels. */
  let pointed: Point | undefined;
  /** A finger or the mouse that holds on to it, from where. It isn't a drag until it has moved a bit. */
  let held: { id: number; x: number; y: number; angle: number; moved: boolean } | undefined;
  let dragged = false;
  let lastMove = 0;
  /** Every key: how far down it is, whether there's a finger on it or the mouse over it, and until when it stays down. */
  const pressed = Object.fromEntries(
    Object.keys(keys).map((id) => [id, { down: 0, held: false, near: false, until: 0 }]),
  ) as Record<KeyId, { down: number; held: boolean; near: boolean; until: number }>;

  /** The color of the wall. */
  let wall = WALL;

  let started = false;
  let running = false;
  let request = 0;
  let last = 0;
  let unit = 1;

  /* ---------- frames ---------- */

  function wake() {
    if (running && !request) request = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    cancelAnimationFrame(request);
    request = 0;
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    if (!still) clock += dt;
    const typing = document.activeElement === input;

    const turning = turn(dt);
    const toward = typing || still ? { x: 0, y: 0 } : (mouse ?? sway());
    lean.x += (toward.x - lean.x) * (1 - Math.exp(-dt * 5));
    lean.y += (toward.y - lean.y) * (1 - Math.exp(-dt * 5));

    wait -= dt;
    if (wait <= 0) {
      wait = Infinity;
      show.play(name, true);
      letGo();
    }
    const before = parted;
    parted += dt;
    if (before < CLICK && parted >= CLICK) {
      scene.light(true);
      screen.switch(true, still);
    }
    // The jolt when the halves hit each other goes through all of it.
    const since = parted - CLICK;
    const jolt = since > 0 && since < 1 ? 0.035 * Math.exp(-7 * since) * Math.sin(26 * since) : 0;

    let pressing = false;
    for (const [id, key] of Object.entries(pressed) as [KeyId, (typeof pressed)[KeyId]][]) {
      const to = key.held || now < key.until ? GIVES : key.near ? -0.02 : 0;
      if (key.down === to) continue;
      key.down += (to - key.down) * (1 - Math.exp(-dt * (to > 0 ? 45 : 22)));
      if (Math.abs(to - key.down) < 0.0005) key.down = to;
      scene.push(id, key.down);
      pressing ||= key.down !== to || now < key.until;
    }

    const pose: Pose = {
      turn: angle + lean.x,
      tilt: lean.y + jolt,
      away: 0.9 * Math.sin(angle) ** 2, // it moves back to turn over
      apart: parted < 1.6 ? clasp(parted) : 0,
    };
    const facing = Math.cos(pose.turn);
    screen.say({
      text: input.value,
      hint: input.placeholder,
      cursor: typing ? [input.selectionStart ?? 0, input.selectionEnd ?? 0] : undefined,
      go: go.hidden ? undefined : go.textContent!.toUpperCase(),
    });
    if (facing > 0) {
      if (parted > CLICK + 0.35) show.tick(dt, typing || !!held?.moved, pointed);
      screen.update(now, dt, Math.atan2(Math.sin(pose.turn), facing));
    }
    scene.draw(now, pose);
    // The links and buttons move along with it.
    body.style.transform = `translateZ(${(-pose.away - FACE) * unit}px) rotateX(${-pose.tilt}rad) rotateY(${pose.turn}rad) translateZ(${FACE * unit}px)`;

    if (!still || turning || pressing || typing || wait < Infinity || parted < 1) wake();
  }

  /** The halves come apart and snap shut again. That's also what switches it on. */
  function letGo() {
    parted = still ? CLICK - 0.001 : 0;
  }

  /** Turns it over, or along with the hand that holds it. Says whether it's still on its way. */
  function turn(dt: number) {
    const to = goal * Math.PI;
    if (held?.moved) return true;
    if (still) {
      angle = to;
      return false;
    }
    // A spring, in steps as small as on the fastest displays, so that it's the same on all of them.
    for (let left = dt; left > 1e-5; left -= 1 / 120) {
      const step = Math.min(left, 1 / 120);
      speed += ((to - angle) * 42 - speed * 9.4) * step;
      angle += speed * step;
    }
    return Math.abs(to - angle) + Math.abs(speed) > 0.001;
  }

  /** What it does while nobody is pointing at it: it moves a little, as if somebody was holding it. */
  const sway = () => ({ x: 0.075 * Math.sin(clock * 0.8), y: 0.04 * Math.sin(clock * 0.57 + 1) });

  function paintWall(color = wall) {
    wall = color;
    room.style.setProperty("--wall", color);
    // The sign on it is a little lighter than the wall, or a little darker where that's light already.
    const [red, green, blue] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    room.style.setProperty("--sign", red * 0.3 + green * 0.59 + blue * 0.11 > 165 ? "0 0 0" : "255 255 255");
    document.body.style.backgroundColor = color;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }

  /* ---------- listening ---------- */

  function fit() {
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!width || !height) return; // the visitor is on another page
    unit = card.clientWidth / CARD.w;
    scene.resize(width, height, unit);
    if (running) frame(performance.now());
  }
  const size = new ResizeObserver(fit);

  function turnTo(next: number) {
    if (next === goal) return;
    goal = next;
    onSide(goal % 2 ? "back" : "front");
    wake();
  }

  const onDown = (e: PointerEvent) => {
    dragged = false;
    // Dragging over what they've typed picks letters.
    if (still || !e.isPrimary || e.button || (e.target === input && document.activeElement === input)) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, angle, moved: false };
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !still) {
      mouse = { x: (e.clientX / window.innerWidth - 0.5) * 0.5, y: (e.clientY / window.innerHeight - 0.5) * 0.24 };
      const { offsetWidth, offsetHeight } = glass;
      const [x, y] = [e.offsetX / offsetWidth, e.offsetY / offsetHeight];
      pointed = e.target === glass ? { x: x * PICTURE.width, y: y * PICTURE.height } : undefined;
    }
    if (held?.id !== e.pointerId) return;
    const [x, y] = [e.clientX - held.x, e.clientY - held.y];
    if (!held.moved) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(y)) return;
      held.moved = dragged = true;
      held.angle = angle;
      held.x = e.clientX;
      room.setPointerCapture(e.pointerId);
      for (const key of Object.values(pressed)) key.held = false;
      return;
    }
    const to = held.angle + (x / card.clientWidth) * Math.PI * 0.85;
    const dt = Math.max(1, e.timeStamp - (lastMove || e.timeStamp - 16)) / 1000;
    lastMove = e.timeStamp;
    speed += ((to - angle) / dt - speed) * 0.5;
    angle = to;
  };
  const onUp = (e: PointerEvent) => {
    if (held?.id !== e.pointerId) return;
    const { moved } = held;
    held = undefined;
    if (!moved) return;
    // It goes on the way it was thrown, but never more than one side further.
    if (e.timeStamp - lastMove > 90) speed = 0;
    lastMove = 0;
    speed = clamp(speed, -14, 14);
    turnTo(clamp(Math.round((angle + speed * 0.17) / Math.PI), goal - 1, goal + 1));
  };
  /** Letting go of it over a key isn't pressing that key. (Pressing one on a keyboard counts as no clicks.) */
  const onClick = (e: MouseEvent) => {
    if (!dragged || !e.detail) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const onLeave = () => {
    mouse = pointed = undefined;
  };

  /* ---------- starting ---------- */

  canvas.addEventListener("webglcontextlost", () => onLive(false));
  canvas.addEventListener("webglcontextrestored", () => onLive(true));

  const listeners = [
    [room, "pointerdown", onDown],
    [room, "pointermove", onMove],
    [room, "pointerup", onUp],
    [room, "pointercancel", onUp],
    [room, "click", onClick, true],
    [document.documentElement, "pointerleave", onLeave],
    [document, "selectionchange", wake],
    [input, "input", wake],
    [input, "focus", wake],
    [input, "blur", wake],
  ] as [EventTarget, string, EventListener, boolean?][];

  /** Prints the label with a code that opens the card with the same website on it. */
  function label() {
    const address = window.location.origin + cardPath(name);
    scene.label(encode(address, { ecc: "M", boostEcc: true, border: 0 }).data, name);
  }
  label();

  return {
    /** Starts, or carries on while the page is showing. */
    start() {
      running = true;
      last = performance.now();
      paintWall();
      size.observe(room);
      fit();
      for (const [target, type, listener, capture] of listeners) target.addEventListener(type, listener, capture);
      if (started) return wake();
      started = true;
      // It looks just like the still picture, so the canvas can fade in over that before anything happens.
      onLive(true);
      wait = 0.5;
    },

    stop() {
      running = false;
      held = undefined;
      cancelAnimationFrame(request);
      request = 0;
      size.disconnect();
      for (const [target, type, listener, capture] of listeners) target.removeEventListener(type, listener, capture);
      document.body.style.backgroundColor = "";
    },

    /** Puts a website for a name on the screen, and the name on its label. Without one, it's Dylan's card again. */
    call(next: string) {
      name = next;
      label();
      if (wait === Infinity) {
        show.play(name);
        if (name) letGo();
      }
      wake();
    },

    /** Turns it to one of its sides. */
    turnTo(side: "front" | "back") {
      if ((goal % 2 ? "back" : "front") !== side) turnTo(side === "back" ? goal + 1 : goal - 1);
    },

    /** A key goes down for a moment, and then for as long as somebody's finger is on it. */
    press(key: KeyId, held = false) {
      Object.assign(pressed[key], { held, until: performance.now() + 110 });
      wake();
    },
    release(key: KeyId) {
      pressed[key].held = false;
      wake();
    },
    /** One that the mouse is over comes up a little. */
    near(key: KeyId, near: boolean) {
      pressed[key].near = near;
      wake();
    },

    /** Opens its speaker, or shuts it. */
    sound(on: boolean) {
      scene.speaker(on);
      wake();
    },

    /** Prints something else on a key, or puts back what was on it. */
    say(key: KeyId, text?: string[]) {
      scene.say(key, text);
      wake();
    },
  };
}
