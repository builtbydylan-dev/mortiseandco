import { smooth } from "@/lib/ease";
import { blend, disc, put, set, sheet, TAU, write, type Lettering, type MakeScene, type Room } from "./kit";

/* A flower of soft petals that breathes: in for four seconds, out for six. Whoever watches does it too. */

const [IN, OUT] = [4, 6];
const PETALS = 9;

const health: MakeScene = ({ name, font }) => {
  let room: Room;
  let letters: Lettering;
  let clock = 0;
  /** How full of air it is, 0 to 1, and how long this breath has been going. */
  let air = 0;
  let breath = 0;
  const lean = { x: 0, y: 0 };
  let ripples: { x: number; y: number; age: number }[] = [];

  return {
    fit(next) {
      room = next;
      const { free, narrow, h } = room;
      const [, pen] = sheet(1, 1);
      const box = {
        x: free.x + free.w * (narrow ? 0.02 : 0.105),
        y: free.y + free.h * 0.1,
        w: free.w * (narrow ? 0.96 : 0.79),
        h: free.h * 0.78,
      };
      letters = set(pen, name, { font, box, lines: narrow ? 4 : 3, leading: 0.92, largest: h * 0.27 });
    },
    step({ now, dt, hand }) {
      clock = now;
      breath = (breath + dt) % (IN + OUT);
      air = breath < IN ? smooth(breath / IN) : 1 - smooth((breath - IN) / OUT);
      const { w, h } = room;
      const near = Math.min(1, dt * 1.6);
      lean.x += ((hand.x - w / 2) * 0.07 - lean.x) * near;
      lean.y += ((hand.y - h / 2) * 0.07 - lean.y) * near;
      for (const ripple of ripples) ripple.age += dt;
      ripples = ripples.filter(({ age }) => age < 3);
    },
    draw(pen) {
      const { w, h, free, words } = room;
      pen.fillStyle = blend(pen.createLinearGradient(0, 0, 0, h), ["#dfe9df", "#f4e9dc", "#f3d9c8"]);
      pen.fillRect(0, 0, w, h);
      const [x, y] = [w / 2 + lean.x, free.y + free.h * 0.5 + lean.y];
      const full = Math.max(w, h) * 0.33 * (0.52 + 0.48 * air);

      // The petals open and turn a little as the air comes in.
      for (const [ring, colors, size] of [
        [1.18, ["rgba(160,190,170,.3)", "rgba(230,170,146,.3)"], 0.92],
        [0.82, ["rgba(126,170,152,.34)", "rgba(240,190,160,.42)"], 0.74],
        [0.46, ["rgba(255,250,240,.5)", "rgba(250,222,200,.5)"], 0.56],
      ] as const) {
        for (let i = 0; i < PETALS; i++) {
          const angle = (i / PETALS) * TAU + ring * 2 + clock * 0.035 + air * 0.5 * ring;
          const far = full * ring * 0.62;
          put(
            pen,
            x + Math.cos(angle) * far + lean.x * ring,
            y + Math.sin(angle) * far + lean.y * ring,
            () => {
              pen.fillStyle = colors[i % 2];
              pen.beginPath();
              pen.ellipse(0, 0, full * size * 0.62, full * size * 0.4, 0, 0, TAU);
              pen.fill();
            },
            { turn: angle },
          );
        }
      }
      // A little paler where the words are
      pen.fillStyle = blend(pen.createLinearGradient(0, words.y - h * 0.12, 0, words.y + h * 0.04), [
        "rgba(244,228,214,0)",
        "rgba(244,228,214,.3)",
      ]);
      pen.fillRect(0, 0, w, h);
      for (const { x: rx, y: ry, age } of ripples) {
        pen.strokeStyle = `rgba(255,253,246,${0.8 * (1 - age / 3)})`;
        pen.lineWidth = 3;
        for (const late of [0, 0.4, 0.8]) {
          if (age < late) continue;
          disc(pen, rx, ry, (age - late) * w * 0.16);
          pen.stroke();
        }
      }

      put(
        pen,
        w / 2 + lean.x * 0.25,
        free.y + free.h * 0.5 + lean.y * 0.25,
        () => {
          pen.translate(-w / 2, -(free.y + free.h * 0.5));
          pen.fillStyle = "#24443a";
          write(pen, letters);
        },
        { size: 1 + air * 0.035 },
      );
    },
    tap: (x, y) => void ripples.push({ x, y, age: 0 }),
    play: () => {
      breath = 0;
      ripples.push({ x: room.w / 2, y: room.free.y + room.free.h / 2, age: 0 });
    },
  };
};

export default health;
