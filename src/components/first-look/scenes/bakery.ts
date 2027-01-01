import {
  dice,
  gloss,
  ink,
  letters as apart,
  MIDDLE,
  natural,
  put,
  set,
  sheet,
  Spring,
  stamp,
  TAU,
  type Letter,
  type MakeScene,
  type Room,
} from "./kit";

/* The name is a row of iced cookies. Sprinkles fall from the hand, and the icing keeps them. */

const ICING = ["#ff86ab", "#fff6ea", "#ff86ab", "#8ed8c3", "#ffd15c"];
const SPRINKLES = ["#e8364f", "#ffffff", "#2f7fe0", "#ffb01f", "#24a86b", "#7a3df0"];
const DOUGH = "#e2a25a";
const CRUST = "#b56e2c";
/** The most sprinkles the letters hold. The oldest ones make room. */
const FULL = 720;

type Cookie = Letter & {
  cx: number;
  cy: number;
  draw: (pen: CanvasRenderingContext2D) => void;
  hop: Spring;
  turn: Spring;
};
type Sprinkle = { x: number; y: number; angle: number; color: number };

const bakery: MakeScene = ({ name, font }) => {
  const roll = dice(name);
  let room: Room;
  let cookies: Cookie[] = [];
  let size = 100;
  let inked: ReturnType<typeof ink>;
  let bottom = 0;
  let drips: { x: number; w: number; long: number; lag: number }[] = [];
  let falling: (Sprinkle & { speed: number; spin: number; stop: number })[] = [];
  let stuck: (Sprinkle & { on: Cookie })[] = [];
  let waiting = 0;
  let clock = 0;

  const pour = (x: number, y: number) =>
    falling.push({
      x,
      y,
      angle: roll() * TAU,
      color: Math.floor(roll() * SPRINKLES.length),
      speed: roll.between(160, 330),
      spin: roll.between(-9, 9),
      stop: roll.between(room.free.y, bottom),
    });

  return {
    fit(next) {
      room = next;
      const { free, narrow, h, w, scale } = room;
      const [, pen] = sheet(1, 1);
      const top = free.y + h * (narrow ? 0.075 : 0.1);
      const box = { x: free.x, y: top, w: free.w, h: free.y + free.h - top };
      const lettering = set(pen, name, { font, box, lines: narrow ? 5 : 3, leading: 0.98, largest: h * 0.36 });
      size = lettering.size;
      bottom = lettering.box.y + lettering.box.h;
      inked = ink(lettering, Math.max(2, size / 60));
      cookies = apart(pen, lettering).map((letter, i) => {
        const icing = ICING[(i + letter.line) % ICING.length];
        const draw = stamp(letter, lettering, scale, (press) => {
          const { pen: to, write } = press;
          const around = (color: string, width: number, dy = 0) => {
            to.strokeStyle = color;
            to.lineWidth = size * width;
            write("stroke", 0, size * dy);
          };
          natural(() => {
            around("rgba(122,62,20,.2)", 0.17, 0.06);
            around(CRUST, 0.17, 0.022);
            around(DOUGH, 0.17);
            around("#efbb78", 0.115, -0.008);
            around("rgba(122,62,20,.3)", 0.055, 0.02);
          });
          around(icing, 0.055);
          to.fillStyle = icing;
          write();
          gloss(press, size * 0.018, size * 0.03, "rgba(255,255,255,.75)");
        });
        return {
          ...letter,
          draw,
          cx: letter.x + letter.w / 2,
          cy: letter.y - size * MIDDLE,
          hop: new Spring(1, 190, 9),
          turn: new Spring(0, 150, 7),
        };
      });
      stuck = [];
      drips = [];
      const wide = narrow ? w / 7 : w / 14;
      for (let x = -wide / 2; x < w + wide; ) {
        const step = wide * roll.between(0.75, 1.3);
        drips.push({ x, w: step, long: h * roll.between(0.02, narrow ? 0.085 : 0.13), lag: roll() });
        x += step;
      }
      // It starts out with some on.
      for (let tries = 0; tries < 4000 && stuck.length < 170; tries++) {
        const at = { x: roll.between(free.x, free.x + free.w), y: roll.between(top, bottom) };
        stick({ ...at, angle: roll() * TAU, color: Math.floor(roll() * SPRINKLES.length) });
      }
    },
    step({ now, dt, hand }) {
      clock = now;
      waiting += dt * (hand.here ? 34 + Math.min(70, Math.hypot(hand.vx, hand.vy) * 0.09) : 16);
      for (; waiting > 1; waiting--) pour(hand.x + roll.between(-26, 26), hand.y + roll.between(-14, 14));
      for (const bit of falling) {
        bit.speed += 900 * dt;
        bit.y += bit.speed * dt;
        bit.angle += bit.spin * dt;
      }
      falling = falling.filter((bit) => bit.y < room.h + 20 && !(bit.y >= bit.stop && stick(bit)));
      for (const { hop, turn } of cookies) {
        hop.step(dt);
        turn.step(dt);
      }
    },
    draw(pen) {
      const { w, h, free } = room;
      pen.fillStyle = "#fff0d3";
      pen.fillRect(0, 0, w, h);

      // Icing running down from the top
      const edge = free.y + h * 0.012;
      const path = new Path2D();
      path.moveTo(-10, -10);
      path.lineTo(-10, edge);
      for (const { x, w: wide, long, lag } of drips) {
        const down = long * (1 - Math.exp(-Math.max(0, clock - lag * 0.8) * 1.6)) + Math.sin(clock * 0.7 + lag * 9) * 3;
        const r = wide * 0.27;
        const middle = x + wide / 2;
        path.quadraticCurveTo(middle - r, edge, middle - r, edge + r * 0.9);
        path.lineTo(middle - r, edge + r * 0.9 + down);
        path.arc(middle, edge + r * 0.9 + down, r, Math.PI, 0, true);
        path.lineTo(middle + r, edge + r * 0.9);
        path.quadraticCurveTo(middle + r, edge, x + wide, edge);
      }
      path.lineTo(w + 10, -10);
      put(pen, 0, h * 0.011, () => {
        pen.fillStyle = "rgba(122,62,20,.16)";
        pen.fill(path);
      });
      pen.fillStyle = "#ff86ab";
      pen.fill(path);
      for (const { x, w: wide, long, lag } of drips) {
        const down = long * (1 - Math.exp(-Math.max(0, clock - lag * 0.8) * 1.6)) + Math.sin(clock * 0.7 + lag * 9) * 3;
        const r = wide * 0.27;
        pen.strokeStyle = "rgba(255,255,255,.62)";
        pen.lineCap = "round";
        pen.lineWidth = r * 0.24;
        pen.beginPath();
        pen.moveTo(x + wide / 2 - r * 0.5, edge + r * 0.9 + down * 0.35);
        pen.lineTo(x + wide / 2 - r * 0.5, edge + r * 0.9 + down);
        pen.stroke();
      }

      for (const { cx, cy, draw, hop, turn } of cookies)
        put(pen, cx, cy, () => draw(pen), { size: hop.at, wide: 2 - hop.at, turn: turn.at });
      sprinkle(pen, stuck, (bit) => {
        const { cx, cy, hop, turn } = (bit as (typeof stuck)[0]).on;
        const [sin, cos] = [Math.sin(turn.at), Math.cos(turn.at)];
        const [x, y] = [(bit.x - cx) * (2 - hop.at), (bit.y - cy) * hop.at];
        return [cx + x * cos - y * sin, cy + x * sin + y * cos];
      });
      sprinkle(pen, falling, ({ x, y }) => [x, y]);
    },
    tap(x, y) {
      for (const cookie of cookies) {
        const near = 1 - Math.hypot(cookie.cx - x, cookie.cy - y) / (size * 1.1);
        if (near <= 0) continue;
        cookie.hop.speed -= 5 * near;
        cookie.turn.speed += (cookie.cx > x ? 5 : -5) * near;
      }
      for (let i = 0; i < 46; i++) pour(x + roll.between(-1, 1) * size * 0.5, y - roll() * size * 0.7);
    },
    play() {
      for (let i = 0; i < 300; i++) pour(roll.between(0, room.w), -roll() * room.h * 0.9);
      for (const cookie of cookies) cookie.hop.speed -= roll.between(2, 5);
    },
  };

  /** Keeps a sprinkle, if there's a letter under it. */
  function stick({ x, y, angle, color }: Sprinkle) {
    if (!inked.has(x, y)) return false;
    let on = cookies[0];
    let best = Infinity;
    for (const cookie of cookies) {
      const far = Math.abs(cookie.cx - x) + Math.abs(cookie.cy - y) * 0.8;
      if (far < best) [on, best] = [cookie, far];
    }
    stuck.push({ x, y, angle, color, on });
    if (stuck.length > FULL) stuck.shift();
    return true;
  }

  function sprinkle(pen: CanvasRenderingContext2D, bits: Sprinkle[], place: (bit: Sprinkle) => [number, number]) {
    const long = Math.max(2.4, Math.min(6.5, size * 0.024));
    pen.lineCap = "round";
    const lines = (color: string, width: number, only: number | undefined, down: number) => {
      pen.beginPath();
      for (const bit of bits) {
        if (only !== undefined && bit.color !== only) continue;
        const [x, y] = place(bit);
        const [dx, dy] = [Math.cos(bit.angle) * long, Math.sin(bit.angle) * long];
        pen.moveTo(x - dx, y - dy + down);
        pen.lineTo(x + dx, y + dy + down);
      }
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.stroke();
    };
    lines("rgba(90,30,20,.25)", long * 0.95, undefined, long * 0.28);
    SPRINKLES.forEach((color, i) => lines(color, long * 0.9, i, 0));
  }
};

export default bakery;
