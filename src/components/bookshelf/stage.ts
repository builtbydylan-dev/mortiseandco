import { canDraw } from "@/lib/can-draw";
import { clamp, smooth } from "@/lib/ease";
import type { Book } from "./books";
import { NOW, PAGE } from "./pages";
import type { Place, ShelfScene } from "./scene";
import { viewsOf, type View } from "./views";

/*
 * Runs the shelf on the Work page. Scrolling turns it, a book at a time; a click takes the front book out,
 * and scrolling on puts it back. The page itself says where things go: elements marked with data-place are
 * measured, and the 3D is drawn there.
 */

export type Stage = ReturnType<typeof createStage>;

/** What the page needs to know about the open book. */
export type Reading = { book: number; view: number; views: View[] };

/** After the last book the page stays put for this much of a book's worth of scrolling. */
const REST = 0.45;
/** How far around its place a book stands still, in books. */
const PAUSE = 0.28;

/** Seconds each movement takes. */
const TAKE_OUT = 0.95;
const OPEN_COVER = 1;
const TURN_PAGE = 0.95;

export function createStage({
  root,
  books,
  onLive,
  onFront,
  onReading,
  onAway,
}: {
  /** The stage. It stays in the window while its parent, the section, scrolls past. */
  root: HTMLElement;
  books: Book[];
  /** The 3D has taken over from the still picture (true), or has had to give it back (false). */
  onLive: (live: boolean) => void;
  /** Another book has come to the front. */
  onFront: (index: number) => void;
  /** A book has been opened, turned to another page, or put back (undefined). */
  onReading: (reading: Reading | undefined) => void;
  /** A book has left the shelf (true), or is as good as back in its slot (false). */
  onAway: (away: boolean) => void;
}) {
  const section = root.parentElement as HTMLElement;
  const canvas = root.querySelector("canvas") as HTMLCanvasElement;
  const spot = (name: string) => root.querySelector<HTMLElement>(`[data-place="${name}"]`) as HTMLElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = !window.matchMedia("(pointer: fine)").matches;
  const last = books.length - 1;

  let scene: ShelfScene | undefined;
  let running = false;
  let visible = true;
  let request = 0;
  let then = 0;

  /** The size of the stage, and the places on it. */
  let width = 0;
  let height = 0;
  let front: Place = { x: 0, y: 0, width: 1 };
  let spread: Place = front;
  let single = false;

  /** The book at the front, as a number that moves (1.5 is halfway to the third). */
  let turn = 0;
  let shown = 0;
  /** Where to turn to when scrolling doesn't do it (with reduced motion). */
  let asked = 0;

  const mouse = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  let over = false;
  let peek = 0;

  /** The open book, from the click until it's back in its slot. `at` is where the page was scrolled to. */
  let open: { book: number; views: View[]; view: number; closing: boolean; at: number; arrived: boolean } | undefined;
  let away = false;
  /** Asked for before the 3D was ready. */
  let eager = false;
  let printed = false;
  let out = 0;
  let cover = 0;
  let turned: number[] = [];
  let forward = true;
  const reading: Place = { x: 0, y: 0, width: 1 };

  /* ---------- places ---------- */

  /** How many pixels of scrolling there are while the stage stays put. */
  const distance = () => section.offsetHeight - root.offsetHeight;
  const pinned = () => distance() > 1;

  /** How far along the books the scrollbar is. */
  const along = () => clamp(-section.getBoundingClientRect().top / distance()) * (last + REST);

  /** Which book that brings up. Each one rests at the front for a while before the next comes up. */
  function scrolledTo() {
    const at = along();
    const book = Math.min(last, Math.floor(at));
    return Math.min(last, book + smooth((at - book - PAUSE) / (1 - 2 * PAUSE)));
  }

  /** The nearest place to scroll to where a book stands still at the front and the stage fills the window. */
  function restingPlace(book: number) {
    const top = window.scrollY + section.getBoundingClientRect().top;
    if (!pinned()) return top;
    return top + clamp(clamp(along(), book - PAUSE, book + PAUSE) / (last + REST)) * distance();
  }

  function measure(name: string): Place {
    const stage = root.getBoundingClientRect();
    const box = spot(name).getBoundingClientRect();
    return { x: box.left - stage.left + box.width / 2, y: box.top - stage.top + box.height / 2, width: box.width };
  }

  function fit() {
    const { clientWidth, clientHeight } = root;
    if (!clientWidth || !clientHeight) return; // the visitor is on another page
    const resized = clientWidth !== width || clientHeight !== height;
    width = clientWidth;
    height = clientHeight;
    front = measure("front");
    spread = measure("spread");
    const wasSingle = single;
    single = getComputedStyle(spot("spread")).getPropertyValue("--single").trim() === "1";
    if (open && single !== wasSingle) {
      const { spread: at } = open.views[open.view];
      open.views = viewsOf(books[open.book].spreads, single);
      open.view = Math.max(
        0,
        open.views.findIndex((view) => view.spread === at),
      );
      tell();
    }
    if (resized) scene?.resize(width, height);
    Object.assign(reading, readingPlace());
    wake();
  }

  /** Where the fold of the open book goes, and how wide a page is, for the current view. */
  function readingPlace(): Place {
    const look = open?.views[open.view].look ?? "both";
    if (!single || look === "both") return { ...spread, width: spread.width / 2 };
    return { ...spread, x: spread.x + (look === "left" ? spread.width : -spread.width) / 2 };
  }

  const tell = () =>
    onReading(open && !open.closing ? { book: open.book, view: open.view, views: open.views } : undefined);

  /* ---------- frames ---------- */

  function wake() {
    if (running && !request) request = requestAnimationFrame(frame);
  }

  /** Moves a value toward its goal, all the way there with reduced motion. */
  const toward = (value: number, goal: number, step: number) =>
    still ? goal : value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step);

  /** Turns the leaves that need turning, one after the other. Returns whether any are still moving. */
  function turnLeaves(dt: number) {
    const wanted = open && !open.closing ? open.views[open.view].spread : 0;
    if (still) {
      turned = turned.map((_, i) => (i < wanted ? 1 : 0));
      return false;
    }
    const step = dt / (open?.closing ? TURN_PAGE * 0.45 : TURN_PAGE);
    if (!turned.some((t) => t > 0 && t < 1)) forward = turned.filter((t) => t === 1).length < wanted;
    const order = turned.map((_, i) => (forward ? i : turned.length - 1 - i));
    order.forEach((i, n) => {
      const goal = forward ? 1 : 0;
      const started = turned[i] > 0 && turned[i] < 1;
      const asks = forward ? i < wanted : i >= wanted;
      const before = n ? turned[order[n - 1]] : goal;
      if (turned[i] !== goal && (started || (asks && Math.abs(before - goal) < 0.82))) {
        turned[i] = clamp(turned[i] + (forward ? step : -step));
      }
    });
    return turned.some((t, i) => t !== (i < wanted ? 1 : 0));
  }

  function frame(now: number) {
    request = 0;
    const dt = Math.min(0.05, (now - then) / 1000);
    then = now;
    if (!visible || !scene) return;

    // The shelf. It waits while a book is out.
    const goal = open ? open.book : pinned() ? scrolledTo() : asked;
    turn = still || Math.abs(goal - turn) < 0.0005 ? goal : turn + (goal - turn) * Math.min(1, dt * 9);
    const turning = turn !== goal;
    const nearest = clamp(Math.round(turn), 0, last);
    if (nearest !== shown) {
      shown = nearest;
      onFront(shown);
    }

    // The open book.
    let moving = false;
    if (open) {
      const { closing } = open;
      if (closing) {
        moving = turnLeaves(dt);
        if (turned.every((t) => t < 0.75)) cover = toward(cover, 0, dt / (OPEN_COVER * 0.75));
        if (cover < 0.45) out = toward(out, 0, dt / (TAKE_OUT * 0.85));
        if (out < 0.25) setAway(false);
        if (out === 0 && cover === 0) {
          scene.drop();
          open = undefined;
          printed = false;
        }
      } else {
        out = toward(out, 1, dt / TAKE_OUT);
        if (printed && out > 0.42) cover = toward(cover, 1, dt / OPEN_COVER);
        if (cover > 0.9) moving = turnLeaves(dt);
      }
      moving ||= !open || (closing ? true : out < 1 || (printed && cover < 1));
      const goalPlace = readingPlace();
      const ease = still || out < 0.02 ? 1 : Math.min(1, dt * 6.5);
      for (const key of ["x", "y", "width"] as const) {
        const gap = goalPlace[key] - reading[key];
        reading[key] = Math.abs(gap) < 0.2 ? goalPlace[key] : reading[key] + gap * ease;
        moving ||= reading[key] !== goalPlace[key];
      }
    }

    // The mouse.
    if (pointer) point();
    const swing = Math.min(1, dt * 5);
    lean.x += (mouse.x - lean.x) * swing;
    lean.y += (mouse.y - lean.y) * swing;
    const lift = over && !open && !turning ? 1 : 0;
    peek = toward(peek, lift, dt / 0.28);
    const swaying = Math.abs(mouse.x - lean.x) + Math.abs(mouse.y - lean.y) > 0.002 || peek !== lift;

    scene.draw({
      now,
      turn,
      leanX: lean.x,
      leanY: lean.y,
      peek: smooth(peek),
      out,
      open: smooth(cover),
      turned,
      forward,
      front,
      reading,
    });
    if (turning || moving || swaying) wake();
  }

  /* ---------- taking a book out ---------- */

  let job = 0;

  function setAway(now: boolean) {
    if (now !== away) onAway((away = now));
  }

  /** Takes the book at the front out of the shelf, opens it, and prints its pages on the way. */
  function take() {
    eager = !scene;
    if (!scene || open) return;
    const index = shown;
    const views = viewsOf(books[index].spreads, single);
    // Any scrolling still under way stops here, or it would put the book straight back.
    const at = restingPlace(index);
    const inPlace = Math.abs(root.getBoundingClientRect().top) < 1;
    window.scrollTo({ top: at, behavior: inPlace || still ? "instant" : "smooth" });
    open = { book: index, views, view: 0, closing: false, at, arrived: inPlace || still };
    setAway(true);
    out = cover = 0;
    turned = views.length ? new Array(books[index].spreads.length - 1).fill(0) : [];
    printed = false;
    over = false;
    Object.assign(reading, readingPlace());
    scene.lift(index);
    const mine = ++job;
    void scene
      .print(index, () => mine === job)
      .then((done) => {
        if (!done || mine !== job) return;
        printed = true;
        wake();
      });
    tell();
    then = performance.now();
    wake();
  }

  function putBack() {
    if (!open || open.closing) return;
    open.closing = true;
    if (!printed) job++; // stop printing
    tell();
    then = performance.now();
    wake();
  }

  function leaf(by: number) {
    if (!open || open.closing) return;
    const view = open.view + by;
    if (view >= open.views.length) return putBack();
    open.view = Math.max(0, view);
    tell();
    then = performance.now();
    wake();
  }

  /** Turns the shelf to a book, by scrolling there where scrolling is what turns it. */
  function go(index: number) {
    const book = clamp(index, 0, last);
    asked = book;
    if (pinned()) {
      const top = window.scrollY + section.getBoundingClientRect().top;
      window.scrollTo({ top: Math.ceil(top + (book / (last + REST)) * distance()), behavior: "smooth" });
    }
    then = performance.now();
    wake();
  }

  /* ---------- the 3D ---------- */

  let loading = false;

  /** Loads the 3D. Resolves to false if it can't be done here. */
  async function load() {
    if (scene || loading) return true;
    if (section.hasAttribute("data-flat") || !canDraw()) return false;
    loading = true;
    try {
      const { createScene } = await import("./scene");
      const created = await createScene({ canvas, books, small: Math.min(width, height) < 700 });
      created.resize(width, height);
      scene = created;
    } catch (error) {
      console.error(error);
      return false;
    }
    canvas.addEventListener("webglcontextlost", () => onLive(false));
    canvas.addEventListener("webglcontextrestored", () => {
      onLive(true);
      wake();
    });
    if (pinned()) turn = scrolledTo();
    if (running) frame(performance.now());
    onLive(true);
    if (eager && running) take();
    return true;
  }

  /* ---------- the mouse, fingers and scrolling ---------- */

  /** What's under a point: the front book, or a part of the open one. */
  function under(e: { clientX: number; clientY: number }) {
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    if (!open) return scene?.hit(x, y, shown) ? ("book" as const) : undefined;
    if (open.closing) return undefined;
    const { spreads, url } = books[open.book];
    const { right } = spreads[open.views[open.view].spread];
    const across = (x - reading.x) / reading.width;
    const down = (y - reading.y) / reading.width + PAGE.height / PAGE.width / 2;
    if (url && right.kind === "now" && across > 0 && across < 1) {
      const from = NOW.y / PAGE.width;
      if (down > from - 0.02 && down < from + NOW.height / PAGE.width) return "address" as const;
    }
    if (single) return x > width * 0.4 ? ("next" as const) : ("back" as const);
    if (Math.abs(across) > 1.15 || down < -0.1 || down > PAGE.height / PAGE.width + 0.1) return undefined;
    return across > 0 ? ("next" as const) : ("back" as const);
  }

  const labels = { book: "Open", address: "Visit", next: "Next", back: "Back" };
  /** Where the mouse is, while it's on the 3D itself. */
  let pointer: { clientX: number; clientY: number } | undefined;
  let drag: { x: number; y: number; last: number; moved: boolean } | undefined;

  /** Shows what a click would do. The books can move while the mouse doesn't, so it's asked on every frame. */
  function point() {
    const opening = open && cover < 0.6;
    const what = pointer && !opening && !drag?.moved ? under(pointer) : undefined;
    over = what === "book";
    const label = !what || (what === "back" && open?.view === 0) ? null : labels[what];
    if (label !== canvas.getAttribute("data-cursor")) {
      if (label) canvas.setAttribute("data-cursor", label);
      else canvas.removeAttribute("data-cursor");
    }
    canvas.style.cursor = drag?.moved ? "grabbing" : label ? "pointer" : "";
  }

  function onMove(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    if (!still) {
      mouse.x = clamp(e.clientX / window.innerWidth) - 0.5;
      mouse.y = clamp(e.clientY / window.innerHeight) - 0.5;
    }
    pointer = e.target === canvas ? { clientX: e.clientX, clientY: e.clientY } : undefined;
    point();
    wake();
  }

  function onDown(e: PointerEvent) {
    if (e.button || !e.isPrimary) return;
    drag = { x: e.clientX, y: e.clientY, last: e.clientY, moved: false };
    if (e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId);
  }

  function onDrag(e: PointerEvent) {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    drag.moved = true;
    // With a mouse the shelf can be pulled around. A finger scrolls the page, which does the same.
    if (e.pointerType === "mouse" && !open && pinned()) {
      window.scrollBy({ top: (drag.last - e.clientY) * 1.5, behavior: "instant" });
    }
    drag.last = e.clientY;
  }

  function onUp(e: PointerEvent) {
    const { x, y, moved } = drag ?? { x: 0, y: 0, moved: true };
    if (!drag) return;
    drag = undefined;
    const dx = e.clientX - x;
    if (moved) {
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(e.clientY - y) * 1.2) return;
      if (open) leaf(dx < 0 ? 1 : -1);
      else go(shown + (dx < 0 ? 1 : -1));
      return;
    }
    const what = under(e);
    if (what === "book") take();
    else if (what === "next") leaf(1);
    else if (what === "back") leaf(-1);
    else if (what === "address" && open) window.open(books[open.book].url, "_blank", "noopener,noreferrer");
  }

  const onCancel = () => (drag = undefined);

  function onScroll() {
    // Scrolling on puts the open book back.
    if (open) {
      const gap = Math.abs(window.scrollY - open.at);
      open.arrived ||= gap < 4;
      if (open.arrived && gap > 70) putBack();
    }
    wake();
  }

  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  const size = new ResizeObserver(fit);

  return {
    load,
    take,
    putBack,
    leaf,
    go,

    start() {
      running = true;
      then = performance.now();
      fit();
      inView.observe(section);
      size.observe(root);
      window.addEventListener("scroll", onScroll, { passive: true });
      if (!touch) window.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onDrag);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onCancel);
      wake();
    },

    stop() {
      running = false;
      cancelAnimationFrame(request);
      request = 0;
      inView.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onDrag);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      // Leaving the page with a book open: it's back on the shelf next time.
      if (open) {
        job++;
        scene?.drop();
        open = undefined;
        printed = false;
        out = cover = 0;
        setAway(false);
        onReading(undefined);
      }
    },

    /** The book at the front. */
    get shown() {
      return shown;
    },

    /** Whether the shelf is what the visitor is looking at, so the arrow keys belong to it. */
    get inReach() {
      const { top, bottom } = section.getBoundingClientRect();
      return running && !!scene && top < window.innerHeight * 0.4 && bottom > window.innerHeight * 0.6;
    },
  };
}
