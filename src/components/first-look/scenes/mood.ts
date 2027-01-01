import { clamp } from "@/lib/ease";
import type { Energy } from "../tune";
import { blend, put, sheet, Spring, type Pen, type Point, type Room } from "./kit";

/*
 * What's done to a whole picture for somebody who turned it up, down or off. The design in it has no idea: it's drawn
 * the same, in a smaller room, on a faster clock, or with a dark night over it.
 */

type Mood = {
  /** How fast the design's own clock runs. */
  pace: number;
  /** How much of its room the name gets. */
  size: number;
  /** How crooked the picture hangs, in degrees, and how much it leans toward a hand. */
  crooked: number;
  lean: number;
  /** Seconds before the design does its trick without being asked. */
  patience: number;
};

export const moods: Record<Energy, Mood> = {
  0: { pace: 0.45, size: 0.76, crooked: 0, lean: 0, patience: Infinity },
  1: { pace: 0.72, size: 0.88, crooked: 0, lean: 0, patience: Infinity },
  2: { pace: 1, size: 1, crooked: 0, lean: 0, patience: Infinity },
  3: { pace: 1.3, size: 1, crooked: 0, lean: 2.2, patience: 15 },
  4: { pace: 1.7, size: 1, crooked: -2.6, lean: 5, patience: 6 },
};

const sin = (degrees: number) => Math.sin((Math.abs(degrees) * Math.PI) / 180);

/** How much larger a crooked picture has to be for its corners to stay out of sight. */
const enough = ({ w, h }: Room, degrees: number) =>
  Math.sqrt(1 - sin(degrees) ** 2) + sin(degrees) * Math.max(w / h, h / w);

/** A room with more air around the name, and one that it stays inside of when the picture hangs crooked. */
export function airier(room: Room, { size, crooked }: Mood, side: "left" | "middle"): Room {
  let { x, y, w, h } = room.free;
  if (crooked) {
    const by = enough(room, crooked);
    const [aside, above] = [(h * sin(crooked)) / 2, (w * sin(crooked)) / 5];
    x = room.w / 2 + (x - room.w / 2) / by + aside;
    y = room.h / 2 + (y - room.h / 2) / by + above;
    w = w / by - aside * 2;
    h = h / by - above * 2;
  }
  // There's not much air to give on a phone.
  const share = room.narrow ? 1 - (1 - size) * 0.6 : size;
  if (side === "middle") x += (w * (1 - share)) / 2;
  y += (h * (1 - share)) / 2;
  return { ...room, free: { x, y, w: w * share, h: h * share } };
}

/** Hangs a picture crooked, lets it lean toward the hand, and gives it a push when something happens in it. */
export function createFrame(canvas: HTMLCanvasElement) {
  const push = new Spring(0, 190, 9);
  const turn = new Spring(0, 60, 11);
  const [across, down] = [new Spring(0, 50, 12), new Spring(0, 50, 12)];
  let size = 1;
  const hang = () => {
    const leaning = Math.abs(across.at) + Math.abs(down.at) > 0.01;
    const flat = !leaning && Math.abs(turn.at) < 0.01 && Math.abs(push.at) < 0.001;
    canvas.style.transform = flat
      ? ""
      : `${leaning ? `perspective(1100px) rotateX(${down.at.toFixed(2)}deg) rotateY(${across.at.toFixed(2)}deg) ` : ""}rotate(${turn.at.toFixed(2)}deg) scale(${(size + push.at).toFixed(4)})`;
  };
  const fill = (room: Room, lean: number) => void (size = enough(room, turn.at) + lean * 0.012);
  return {
    push: () => void (push.speed = 0.55),
    /** Moves it on. */
    move(dt: number, { crooked, lean }: Mood, hand: Point, room: Room) {
      turn.to = crooked;
      across.to = clamp((hand.x / room.w - 0.5) * 2, -1, 1) * lean;
      down.to = -clamp((hand.y / room.h - 0.5) * 2, -1, 1) * lean * 0.7;
      for (const spring of [push, turn, across, down]) spring.step(dt);
      fill(room, Math.abs(across.at) + Math.abs(down.at));
      hang();
    },
    /** Hangs it there at once. */
    settle({ crooked }: Mood, room: Room) {
      turn.at = crooked;
      across.at = down.at = push.at = 0;
      fill(room, 0);
      hang();
    },
    /** Where in the picture something is that's here in the window. */
    inside(x: number, y: number, { w, h }: Room) {
      const back = (-turn.at * Math.PI) / 180;
      const [dx, dy] = [(x - w / 2) / size, (y - h / 2) / size];
      return [
        w / 2 + dx * Math.cos(back) - dy * Math.sin(back),
        h / 2 + dx * Math.sin(back) + dy * Math.cos(back),
      ] as const;
    },
  };
}

/** How many dots the light is worked out in, along the longer side. It's all soft, so this is plenty. */
const DOTS = 110;
const NIGHT = "#3d4380";
const NO_NIGHT = "rgba(61,67,128,0)";

/** A picture with the lights off. There's still a light on the name, and whoever is there brings a lamp. */
export function createNight() {
  /** What's lit without the lamp, the dark that stays over the words, and all of it together. */
  let still: HTMLCanvasElement;
  let corners: HTMLCanvasElement;
  let [light, pen] = sheet(1, 1);
  return {
    /** `menu` is where the menu ends. Its words and the ones at the bottom are light now, so the lamp can't get there. */
    fit({ w, h, free, words }: Room, menu: number) {
      const layer = () => sheet(w, h, DOTS / Math.max(w, h));
      const [name, on] = layer();
      on.fillStyle = NIGHT;
      on.fillRect(0, 0, w * 1.1, h * 1.1);
      put(on, free.x + free.w / 2, free.y + free.h / 2, () => {
        on.scale(free.w * 0.74, free.h * 0.9);
        on.fillStyle = blend(on.createRadialGradient(0, 0, 0, 0, 0, 1), [
          [0, "#ffefcb"],
          [0.5, "rgba(236,214,178,.92)"],
          [1, NO_NIGHT],
        ]);
        on.fillRect(-1, -1, 2, 2);
      });
      still = name;

      const [dark, over] = layer();
      const soft = Math.min(w, h) * 0.1;
      /** Dark between two places, and gone a little way outside them. */
      const between = (line: (from: number, to: number) => CanvasGradient, from: number, to: number) => {
        const edge = soft / (to - from + soft * 2);
        return blend(line(from - soft, to + soft), [
          [0, NO_NIGHT],
          [edge, NIGHT],
          [1 - edge, NIGHT],
          [1, NO_NIGHT],
        ]);
      };
      const down = (from: number, to: number) => over.createLinearGradient(0, from, 0, to);
      const across = (from: number, to: number) => over.createLinearGradient(from, 0, to, 0);
      over.fillStyle = between(across, words.x, words.x + words.w);
      over.fillRect(0, 0, w, h);
      over.globalCompositeOperation = "destination-in";
      over.fillStyle = between(down, words.y, h * 2);
      over.fillRect(0, 0, w, h);
      over.globalCompositeOperation = "source-over";
      over.fillStyle = between(down, -h, menu);
      over.fillRect(0, 0, w, h);
      corners = dark;
      [light, pen] = layer();
    },
    /** Puts it over a picture, as far as it's `dark` (from 0 to 1). */
    draw(to: Pen, { w, h }: Room, dark: number, lamp?: Point) {
      if (dark < 0.005) return;
      pen.fillStyle = NIGHT;
      pen.fillRect(0, 0, w * 1.1, h * 1.1);
      pen.drawImage(still, 0, 0, w, h);
      if (lamp) {
        const around = pen.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, Math.max(w, h) * 0.3);
        pen.fillStyle = blend(around, ["#fff6de", "rgba(255,238,200,.7)", "rgba(255,238,200,0)"]);
        pen.fillRect(0, 0, w, h);
      }
      pen.drawImage(corners, 0, 0, w, h);
      to.save();
      to.globalAlpha = Math.min(1, dark);
      to.globalCompositeOperation = "multiply";
      to.imageSmoothingQuality = "high";
      to.drawImage(light, 0, 0, w, h);
      to.restore();
    },
  };
}
