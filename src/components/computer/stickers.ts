import { centeredText, drawIcon, roundedRect, type Fonts, type Pen } from "@/lib/canvas";

/* The die-cut stickers on the computer's right side. */

export type Sticker = {
  /** Width and height, in the scene's units. */
  size: [number, number];
  /** Its middle on the side of the case: along it (the front is 1), then up. */
  at: [number, number];
  /** Tilt, in radians. */
  tilt: number;
  /** Draws it on a canvas `w` by `h` pixels. */
  draw: (pen: Pen, w: number, h: number) => void;
};

/** A shape in one color with a white die-cut edge around it. */
function cutOut(pen: Pen, trace: () => void, color: string) {
  trace();
  pen.lineJoin = "round";
  pen.lineWidth = 26;
  pen.strokeStyle = pen.fillStyle = "#fffdf8";
  pen.stroke();
  pen.fill();
  trace();
  pen.fillStyle = color;
  pen.fill();
}

export const stickers = (fonts: Fonts, price: string): Sticker[] => {
  const serif = (size: number, style = "") => `${style} ${size}px ${fonts.serif}`;
  const mono = (size: number, weight = 600) => `${weight} ${size}px ${fonts.mono}`;

  return [
    {
      size: [0.36, 0.48],
      at: [0.52, 0.98],
      tilt: 0.12,
      draw(pen, w, h) {
        const oval = (inset: number) => () => {
          pen.beginPath();
          pen.ellipse(w / 2, h / 2, w / 2 - inset, h / 2 - inset, 0, 0, 7);
        };
        cutOut(pen, oval(16), "#f1dcad");
        pen.strokeStyle = "#5b3a26";
        pen.lineWidth = 6;
        oval(52)();
        pen.stroke();
        centeredText(pen, "NORTHEAST", w / 2, h / 2 - 92, mono(50, 500), "#5b3a26");
        centeredText(pen, "Ohio", w / 2, h / 2 + 30, serif(170, "italic 400"), "#5b3a26");
      },
    },
    {
      size: [0.54, 0.26],
      at: [-0.28, 1.08],
      tilt: -0.07,
      draw(pen, w, h) {
        cutOut(pen, () => roundedRect(pen, 16, 16, w - 32, h - 32, 26), "#a3283a");
        pen.strokeStyle = "rgba(245,239,228,.45)";
        pen.lineWidth = 6;
        roundedRect(pen, 40, 40, w - 80, h - 80, 14);
        pen.stroke();
        centeredText(pen, "BUILT RIGHT", w / 2, h / 2 + 4, mono(55), "#f5efe4");
      },
    },
    {
      size: [0.44, 0.44],
      at: [-0.32, 0.42],
      tilt: 0,
      draw(pen, w) {
        cutOut(
          pen,
          () => {
            pen.beginPath();
            pen.arc(w / 2, w / 2, w / 2 - 16, 0, 7);
          },
          "#efc3c5",
        );
        centeredText(pen, "Mor", w / 2, w / 2 - 98, serif(112, "600"), "#5b3a26");
        centeredText(pen, "tise", w / 2, w / 2 + 6, serif(112, "600"), "#5b3a26");
        centeredText(pen, "& Co.", w / 2, w / 2 + 110, serif(112, "italic 600"), "#5b3a26");
      },
    },
    {
      // A globe.
      size: [0.34, 0.34],
      at: [0.38, 0.28],
      tilt: 0,
      draw(pen, w) {
        const middle = w / 2;
        const r = middle - 60;
        const circle = (rx: number, ry: number) => {
          pen.beginPath();
          pen.ellipse(middle, middle, rx, ry, 0, 0, 7);
        };
        cutOut(pen, () => circle(middle - 16, middle - 16), "#fffdf8");
        pen.strokeStyle = "#5b3a26";
        pen.lineWidth = 14;
        for (const k of [0.35, 0.75, 1]) {
          circle(r * k, r);
          pen.stroke();
        }
        for (const k of [-0.5, 0, 0.5]) {
          const half = Math.sqrt(1 - k * k) * r;
          pen.beginPath();
          pen.moveTo(middle - half, middle + k * r);
          pen.lineTo(middle + half, middle + k * r);
          pen.stroke();
        }
      },
    },
    {
      size: [0.3, 0.3],
      at: [-0.6, -0.16],
      tilt: 0.16,
      draw(pen, w) {
        cutOut(pen, () => roundedRect(pen, 16, 16, w - 32, w - 32, 96), "#4a2f1f");
        drawIcon(pen, 16, 16, w - 32);
      },
    },
    {
      // A price tag with a hole for the string.
      size: [0.46, 0.2],
      at: [0.22, -0.26],
      tilt: -0.24,
      draw(pen, w, h) {
        cutOut(
          pen,
          () => {
            pen.beginPath();
            pen.moveTo(110, 16);
            pen.lineTo(w - 30, 16);
            pen.quadraticCurveTo(w - 16, 16, w - 16, 30);
            pen.lineTo(w - 16, h - 30);
            pen.quadraticCurveTo(w - 16, h - 16, w - 30, h - 16);
            pen.lineTo(110, h - 16);
            pen.lineTo(20, h / 2);
            pen.closePath();
          },
          "#c99a4a",
        );
        pen.fillStyle = "#fffdf8";
        pen.beginPath();
        pen.arc(96, h / 2, 16, 0, 7);
        pen.fill();
        centeredText(pen, `FROM ${price}`, w / 2 + 46, h / 2 + 3, mono(58), "#2a1a10");
      },
    },
    {
      // A five-pointed star.
      size: [0.17, 0.17],
      at: [-0.74, 0.76],
      tilt: 0,
      draw(pen, w) {
        cutOut(
          pen,
          () => {
            const outer = w / 2 - 26;
            pen.beginPath();
            for (let i = 0; i < 10; i++) {
              const angle = -Math.PI / 2 + (i * Math.PI) / 5;
              const r = i % 2 ? outer * 0.45 : outer;
              pen.lineTo(w / 2 + Math.cos(angle) * r, w / 2 + 8 + Math.sin(angle) * r);
            }
            pen.closePath();
          },
          "#a3283a",
        );
      },
    },
  ];
};
