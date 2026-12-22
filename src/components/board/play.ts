import type { BoardCard } from "@/content/process";
import { between, clamp, mix, smooth } from "@/lib/ease";
import { PINNED } from "@/lib/pinned";
import { linesOf, read, tell, type Place, type Story } from "./story";

/** Where each card sits on the wide board: its left edge and its middle, in ems. */
export const spots: Record<string, [x: number, y: number]> = {
  call: [0, 30],
  quote: [39, 38],
  content: [79, 15],
  build: [79, 50],
  changes: [118, 32],
  launch: [156, 19],
  care: [156, 50],
};

/** The space around the cards on the wide board, and its whole size, in ems (as in board.module.css). */
const MARGIN = 9;
const SIZE = [203, 82];

/** Where the camera is: the middle of what it looks at, how close it is, and how far it leans. */
type View = { x: number; y: number; zoom: number; tilt: number; turn: number; roll: number };

type Line = {
  path: SVGPathElement;
  ink: SVGPathElement;
  tenon: SVGRectElement;
  length: number;
  /** How far along the brass piece goes. It stops short of a card that's optional. */
  reach: number;
  hidden: boolean;
};

/** Runs the board: works out where the page has scrolled to, and draws that moment (see story.ts). */
export function createBoard({
  root,
  cards,
  onStep,
}: {
  /** The section. Its parts are marked with data-part. */
  root: HTMLElement;
  cards: BoardCard[];
  onStep: (step: number) => void;
}) {
  const parts = <T extends Element>(name: string, from: Element = root) => [...from.querySelectorAll<T>(`[data-part="${name}"]`)];
  const [world] = parts<HTMLElement>("world");
  const [head] = parts<HTMLElement>("head");
  const [end] = parts<HTMLElement>("end");
  const [bar] = parts<HTMLElement>("bar");
  const [rail] = parts<HTMLElement>("rail");
  const [railInk] = parts<HTMLElement>("rail-ink");
  const stopNames = parts<HTMLElement>("stop");
  const cardParts = parts<HTMLElement>("card").map((el) => ({ el, tasks: parts<HTMLElement>("task", el) }));
  const joins = linesOf(cards);
  const lines: Line[] = parts<SVGGElement>("line").map((g) => {
    const [path, ink] = g.querySelectorAll("path");
    return { path, ink, tenon: g.querySelector("rect") as SVGRectElement, length: 0, reach: 0, hidden: false };
  });

  const pinned = window.matchMedia(PINNED);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wide = tell(cards);

  let story: Story = wide;
  let em = 16;
  /** Each card's box on the board, in pixels, and where the step names are along their line. */
  let boxes: { left: number; top: number; width: number; height: number }[] = [];
  let marks: { x: number; at: number }[] = [];
  let running = false;
  let visible = false;
  let request = 0;
  let last = 0;
  /** The moment being shown, following the scrollbar a little behind on the wide board. */
  let at = 0;
  let step = -1;
  const mouse = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };

  /* ---------- where everything is ---------- */

  function measure() {
    em = parseFloat(getComputedStyle(world).fontSize);
    boxes = cardParts.map(({ el }, i) => {
      const { offsetWidth: width, offsetHeight: height } = el;
      if (!pinned.matches) return { left: el.offsetLeft, top: el.offsetTop, width, height };
      const [x, y] = spots[cards[i].id];
      return { left: (x + MARGIN) * em, top: (y + MARGIN) * em - height / 2, width, height };
    });

    if (pinned.matches) {
      story = wide;
      const names = stopNames.map((name, i) => ({
        x: (name.offsetLeft + 1) / rail.offsetWidth,
        at: wide.cards[cards.findIndex((c) => c.step === i + 1)].look,
      }));
      marks = [{ x: 0, at: wide.stops[1].at }, ...names, { x: 1, at: wide.length - 0.4 }];
    } else {
      const top = world.getBoundingClientRect().top;
      story = read(
        cards,
        boxes.map(
          (box, i): Place => ({
            top: box.top,
            bottom: box.top + box.height,
            tasks: cardParts[i].tasks.map((task) => {
              const { top: y, height } = task.getBoundingClientRect();
              return y + height / 2 - top;
            }),
          }),
        ),
      );
    }

    const drawn = new Set<number>();
    lines.forEach((line, l) => {
      const { from, to } = joins[l];
      const b = boxes[to];
      let d: string;
      if (pinned.matches && b.left < boxes[from].left + boxes[from].width) {
        // The card right underneath: straight down.
        const a = boxes[from];
        const x = b.left + b.width / 2;
        d = `M${x} ${a.top + a.height - 0.3 * em} L${x} ${b.top + 0.55 * em}`;
        line.hidden = false;
      } else if (pinned.matches) {
        // Out of one side and into the other.
        const a = boxes[from];
        const start = [a.left + a.width - 0.3 * em, a.top + a.height / 2];
        const end = [b.left + 0.55 * em, b.top + b.height / 2];
        const reach = Math.max(6 * em, (end[0] - start[0]) * 0.55);
        d = `M${start} C${start[0] + reach} ${start[1]} ${end[0] - reach} ${end[1]} ${end}`;
        line.hidden = false;
      } else {
        // Down from the card above. Two lines into one card would be the same line, so one goes.
        const a = boxes[to - 1];
        const across = a.left === b.left ? 34 : undefined;
        const start = [a.left + (across ?? a.width / 2), a.top + a.height - 4];
        const end = [b.left + (across ?? b.width / 2), b.top + 9];
        const reach = (end[1] - start[1]) * 0.6;
        d = `M${start} C${start[0]} ${start[1] + reach} ${end[0]} ${end[1] - reach} ${end}`;
        line.hidden = drawn.has(to);
      }
      drawn.add(to);
      line.path.parentElement?.toggleAttribute("data-hidden", line.hidden);
      line.path.setAttribute("d", d);
      line.ink.setAttribute("d", d);
      line.length = line.path.getTotalLength();
      line.reach = joins[l].optional ? line.length * 0.5 : line.length;
      line.ink.style.strokeDasharray = `${line.length}`;
    });
  }

  /* ---------- one moment ---------- */

  const shown = new Map<Element, Record<string, string>>();
  /** Sets a CSS variable, if it has changed. */
  function set(el: HTMLElement | SVGElement, name: string, value: number) {
    const text = value.toFixed(3);
    const known = shown.get(el) ?? {};
    if (known[name] === text) return;
    known[name] = text;
    shown.set(el, known);
    el.style.setProperty(name, text);
  }

  function fade(el: HTMLElement, amount: number) {
    set(el, "opacity", amount);
    el.style.visibility = amount < 0.02 ? "hidden" : "visible"; // out of reach for the keyboard too
  }

  function drawCards() {
    story.cards.forEach((plan, i) => {
      const { el, tasks } = cardParts[i];
      plan.ticks.forEach(([from, to], t) => set(tasks[t], "--tick", between(from, to, at)));
      const done = plan.done ? between(...plan.done, at) : 0;
      set(el, "--done", done);
      const state = done > 0.5 ? "done" : at >= plan.ready ? "ready" : "waiting";
      if (el.dataset.state !== state) el.dataset.state = state;
    });
  }

  function drawLines() {
    lines.forEach((line, l) => {
      if (line.hidden) return;
      const [from, to] = story.lines[l];
      const along = between(from, to, at) * line.reach;
      const text = String(Math.round(line.length - along));
      if (line.ink.style.strokeDashoffset !== text) line.ink.style.strokeDashoffset = text;
      // The brass piece at the end of it, pointing the way it's going.
      const here = line.path.getPointAtLength(along);
      const before = line.path.getPointAtLength(Math.max(0, along - 2));
      const after = line.path.getPointAtLength(Math.min(line.length, along + 2));
      const angle = Math.atan2(after.y - before.y, after.x - before.x);
      line.tenon.style.transform = `translate(${here.x.toFixed(1)}px, ${here.y.toFixed(1)}px) rotate(${angle.toFixed(3)}rad)`;
      line.tenon.style.opacity = String(clamp(along / 12));
    });
  }

  /** The view from one stop. Without a card, it's the whole board, between the heading and the step names. */
  function viewOf(card: number | undefined): View & { drop: number } {
    if (card === undefined) {
      const top = head.offsetTop + head.offsetHeight;
      const room = [window.innerWidth * 0.93, window.innerHeight - top - bar.offsetHeight - 28];
      const zoom = Math.min(room[0] / (SIZE[0] * em), room[1] / (SIZE[1] * em));
      const drop = top + room[1] / 2 - window.innerHeight / 2;
      return { x: (SIZE[0] / 2) * em, y: (SIZE[1] / 2) * em, zoom, tilt: 11, turn: 0, roll: 0, drop };
    }
    const box = boxes[card];
    return { x: box.left + box.width / 2 + 5.5 * em, y: box.top + box.height / 2, zoom: 1, tilt: 5, turn: -8, roll: 0, drop: 0 };
  }

  function drawView() {
    const { stops } = story;
    let next = stops.findIndex((stop) => stop.at > at);
    if (next === -1) next = stops.length - 1;
    const [a, b] = [stops[Math.max(0, next - 1)], stops[next]];
    const t = a === b ? 1 : clamp((at - a.at) / (b.at - a.at));
    const [from, to] = [viewOf(a.card), viewOf(b.card)];
    const same = a.card === b.card;
    const e = same ? t : smooth(t);
    /** Highest halfway between two cards. */
    const lift = same ? 0 : Math.sin(Math.PI * e) * (a.card === undefined || b.card === undefined ? 0.45 : 1);

    let x = mix(from.x, to.x, e);
    let y = mix(from.y, to.y, e);
    // On the way to the next card it follows the line.
    const l = joins.findIndex((line) => line.from === a.card && line.to === b.card);
    if (l !== -1) {
      const point = lines[l].path.getPointAtLength(e * lines[l].length);
      x = mix(x, point.x, lift * 0.5);
      y = mix(y, point.y, lift * 0.5);
    }
    const zoom = mix(from.zoom, to.zoom, e) * (1 - 0.2 * lift);
    // It never quite holds still while the tasks get checked.
    const drift = same && a.card !== undefined ? t * 4 : 0;
    const tilt = mix(from.tilt, to.tilt, e) + 20 * lift - lean.y * 5;
    const turn = mix(from.turn, to.turn, e) + 5 * lift + drift + lean.x * 7;
    const roll = mix(from.roll, to.roll, e) - 3.5 * lift;
    const drop = mix(from.drop, to.drop, e);

    world.style.transform =
      `translate(${window.innerWidth / 2}px, ${(window.innerHeight / 2 + drop).toFixed(1)}px) ` +
      `rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg) ` +
      `scale(${zoom.toFixed(4)}) translate(${(-x).toFixed(1)}px, ${(-y).toFixed(1)}px)`;
    // From far away the cards only show their names. Between two cards the camera never gets that far.
    const near = a.card !== undefined && b.card !== undefined ? 1 : between(0.6, 0.86, zoom);
    set(world, "--near", near);
    // The heading makes way for the cards, and an invitation takes its place at the end.
    fade(head, 1 - between(stops[1].at, stops[1].at + 0.22, at));
    fade(end, between(story.length - 0.55, story.length - 0.35, at));

    const looking = at < stops[1].at + 0.2 || at > story.length - 0.5 ? 0 : cards[(e < 0.5 ? a.card : b.card) ?? 0].step;
    if (looking !== step) {
      step = looking;
      onStep(step);
    }
    drawRail();
  }

  /** How far along the step names we are: each name is where its first card is. */
  function drawRail() {
    const next = marks.findIndex((mark) => mark.at > at);
    if (next < 1) return set(railInk, "--along", next === 0 ? 0 : 1);
    const [a, b] = [marks[next - 1], marks[next]];
    set(railInk, "--along", mix(a.x, b.x, (at - a.at) / (b.at - a.at)));
  }

  /* ---------- frames ---------- */

  /** The moment the scrollbar is at. */
  function scrolled() {
    if (!pinned.matches) return window.innerHeight * 0.66 - world.getBoundingClientRect().top;
    const distance = root.offsetHeight - window.innerHeight;
    return clamp(-root.getBoundingClientRect().top / distance) * story.length;
  }

  function wake() {
    if (running && visible && !request) request = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    request = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = scrolled();
    if (pinned.matches) {
      at += (target - at) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - at) < 0.0008) at = target;
      lean.x += (mouse.x - lean.x) * (1 - Math.exp(-dt * 4));
      lean.y += (mouse.y - lean.y) * (1 - Math.exp(-dt * 4));
      drawView();
      if (at !== target || Math.abs(mouse.x - lean.x) + Math.abs(mouse.y - lean.y) > 0.002) wake();
    } else at = target;
    drawCards();
    drawLines();
  }

  /** Goes straight to where the page is, for the first frame and after a change of size. */
  function settle() {
    if (!running || !root.offsetWidth) return;
    world.style.transform = "";
    for (const el of [head, end]) {
      shown.delete(el);
      el.style.removeProperty("opacity");
      el.style.visibility = "";
    }
    measure();
    if (still.matches) return drawStill();
    at = scrolled();
    last = performance.now();
    visible = true;
    frame(last);
  }

  /** With reduced motion: every line drawn, nothing checked off. */
  function drawStill() {
    for (const line of lines) line.ink.style.strokeDashoffset = "0";
  }

  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = performance.now();
    if (visible && !still.matches) wake();
  });
  const size = new ResizeObserver(settle);
  const onMouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !pinned.matches) return;
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;
    wake();
  };
  const onScroll = () => {
    if (!still.matches) wake();
  };

  return {
    /** Scrolls the pinned board to a card. Where the cards are simply in the page, there's no need. */
    visit(card: number) {
      if (!pinned.matches) return;
      const distance = root.offsetHeight - window.innerHeight;
      const top = root.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (wide.cards[card].look / wide.length) * distance, behavior: "smooth" });
    },

    start() {
      running = true;
      inView.observe(root);
      size.observe(root); // reports the size right away, which settles the first frame
      size.observe(world);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", settle);
      window.addEventListener("pointermove", onMouse, { passive: true });
    },

    stop() {
      running = false;
      cancelAnimationFrame(request);
      request = 0;
      inView.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", settle);
      window.removeEventListener("pointermove", onMouse);
    },
  };
}
