import { makeCanvas, type Pen } from "@/lib/canvas";

/*
 * The shadow of an olive tree, for the front wall: a few branches hanging in from the top right. The near ones
 * are drawn in red and the ones further back in green, so that each can have its own softness and sway.
 */

/** Always the same leaves. */
function createRandom(seed: number) {
  return (from = 0, to = 1) => {
    seed = (seed * 16807) % 2147483647;
    return from + ((seed - 1) / 2147483646) * (to - from);
  };
}

function leaf(pen: Pen, x: number, y: number, angle: number, length: number, width: number) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.bezierCurveTo(length * 0.3, -width, length * 0.75, -width * 0.8, length, 0);
  pen.bezierCurveTo(length * 0.7, width * 0.7, length * 0.3, width * 0.9, 0, 0);
  pen.fill();
  pen.restore();
}

/** A branch from a point, bending down as it goes, with leaves on both sides and smaller branches coming off it. */
function branch(
  pen: Pen,
  random: ReturnType<typeof createRandom>,
  {
    x,
    y,
    angle,
    length,
    size,
    depth,
  }: { x: number; y: number; angle: number; length: number; size: number; depth: number },
) {
  const step = size * 0.3;
  const bend = random(0.0012, 0.003) * (Math.cos(angle) < 0 ? -1 : 1);
  for (let gone = 0, n = 0; gone < length; gone += step, n++) {
    const thick = Math.max(0.8, (1 - gone / length) * size * 0.09);
    const [fromX, fromY] = [x, y];
    angle += bend * step + random(-0.05, 0.05);
    x += Math.cos(angle) * step;
    y += Math.sin(angle) * step;
    pen.lineWidth = thick;
    pen.beginPath();
    pen.moveTo(fromX, fromY);
    pen.lineTo(x, y);
    pen.stroke();
    for (const side of [-1, 1]) {
      if (random() < 0.12) continue;
      const turn = angle + side * random(0.35, 1.05);
      leaf(pen, x, y, turn, size * random(0.65, 1.1), size * random(0.09, 0.15));
    }
    if (depth && n > 1 && random() < 0.3) {
      const side = random() < 0.5 ? -1 : 1;
      branch(pen, random, {
        x,
        y,
        angle: angle + side * random(0.35, 0.8),
        length: (length - gone) * random(0.35, 0.6),
        size: size * 0.92,
        depth: depth - 1,
      });
    }
  }
}

export function paintLeaves(size: number) {
  const [canvas, pen] = makeCanvas(size, size);
  const unit = size / 1000;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, size, size);
  pen.scale(unit, unit);
  pen.lineCap = "round";
  pen.globalCompositeOperation = "lighten";
  const random = createRandom(20261);

  pen.fillStyle = pen.strokeStyle = "#0f0";
  for (const [x, y, angle, length] of [
    [1010, 40, 2.95, 640],
    [1010, 210, 2.85, 420],
    [1010, 400, 2.8, 360],
    [660, -20, 2.5, 300],
    [1010, 620, 2.6, 260],
  ]) {
    branch(pen, random, { x, y, angle, length, size: 78, depth: 1 });
  }
  pen.fillStyle = pen.strokeStyle = "#f00";
  for (const [x, y, angle, length] of [
    [1010, 110, 2.8, 560],
    [820, -10, 2.7, 420],
    [1010, 330, 2.75, 380],
    [1010, 520, 2.6, 300],
  ]) {
    branch(pen, random, { x, y, angle, length, size: 60, depth: 1 });
  }
  return canvas;
}
