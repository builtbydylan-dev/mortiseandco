import type { Pen } from "@/lib/canvas";

/*
 * The patterns stamped on the books' cloth, printed again inside their covers. Each one comes from what
 * the website is for. They are drawn in one color over a width × height area, sized for a cover about
 * 1,000 wide.
 */

export type Pattern = "roots" | "ripples" | "strands" | "treads" | "joints";

type Draw = (pen: Pen, width: number, height: number) => void;

/** Calls `draw` at every point of a grid whose odd columns sit half a step lower, past every edge. */
function halfDrop(
  pen: Pen,
  [width, height]: [number, number],
  [stepX, stepY]: [number, number],
  draw: (column: number, row: number) => void,
) {
  for (let column = -1; column * stepX <= width + stepX; column++) {
    for (let row = -1; row * stepY <= height + stepY; row++) {
      pen.save();
      pen.translate((column + 0.5) * stepX, (row + (column % 2 ? 0.5 : 0)) * stepY);
      draw(column, row);
      pen.restore();
    }
  }
}

/** A leaf from the origin, pointing along `angle`. */
function leaf(pen: Pen, angle: number, length: number, width: number) {
  pen.save();
  pen.rotate(angle);
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.bezierCurveTo(length * 0.25, -width, length * 0.75, -width * 0.9, length, 0);
  pen.bezierCurveTo(length * 0.7, width * 0.75, length * 0.3, width * 0.7, 0, 0);
  pen.fill();
  pen.restore();
}

const TURN = Math.PI * 2;

const patterns: Record<Pattern, Draw> = {
  /** Seedlings with their roots showing. */
  roots(pen, width, height) {
    halfDrop(pen, [width, height], [172, 218], () => {
      pen.lineWidth = 5;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.quadraticCurveTo(-4, -26, 1, -58);
      pen.stroke();
      pen.save();
      pen.translate(0, -44);
      leaf(pen, -0.62, 56, 17);
      leaf(pen, Math.PI + 0.62, 56, -17);
      pen.restore();
      pen.save();
      pen.translate(1, -56);
      leaf(pen, -Math.PI / 2, 38, 11);
      pen.restore();

      // The root in the middle, then the ones to each side, each with a finer one growing from it.
      pen.lineWidth = 4.5;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.bezierCurveTo(4, 24, -5, 46, 1, 82);
      pen.stroke();
      for (const side of [-1, 1]) {
        pen.lineWidth = 4;
        pen.beginPath();
        pen.moveTo(0, 2);
        pen.bezierCurveTo(side * 8, 20, side * 38, 16, side * 46, 48);
        pen.moveTo(0, 12);
        pen.bezierCurveTo(side * 6, 32, side * 22, 36, side * 22, 70);
        pen.stroke();
        pen.lineWidth = 3;
        pen.beginPath();
        pen.moveTo(side * 30, 25);
        pen.quadraticCurveTo(side * 52, 22, side * 62, 34);
        pen.moveTo(side * 19, 44);
        pen.quadraticCurveTo(side * 32, 48, side * 34, 66);
        pen.stroke();
      }
      pen.beginPath();
      pen.arc(0, 103, 4.5, 0, TURN);
      pen.fill();
    });
  },

  /** Rings spreading on water, each row over the one behind it. */
  ripples(pen, width, height) {
    const r = 82;
    const rows = Math.ceil(height / (r / 2)) + 3;
    for (let row = 0; row < rows; row++) {
      for (let x = row % 2 ? 0 : -r; x < width + r; x += r * 2) {
        const y = (row - 1) * (r / 2);
        pen.beginPath();
        pen.arc(x, y, r, 0, TURN);
        pen.save();
        pen.globalCompositeOperation = "destination-out";
        pen.fill();
        pen.restore();
        pen.lineWidth = 6;
        pen.stroke();
        for (const [ring, weight] of [
          [r - 21, 4.5],
          [r - 40, 4],
          [r - 57, 3.5],
        ]) {
          pen.lineWidth = weight;
          pen.beginPath();
          pen.arc(x, y, ring, 0, TURN);
          pen.stroke();
        }
        pen.beginPath();
        pen.arc(x, y, 9, 0, TURN);
        pen.fill();
      }
    }
  },

  /** Locks of hair, twisting as they fall. */
  strands(pen, width, height) {
    const lock = 172;
    const hairs = 9;
    for (let n = -1; n * lock < width + lock; n++) {
      const phase = n % 2 ? Math.PI : 0;
      for (let h = 0; h < hairs; h++) {
        const across = h / (hairs - 1) - 0.5;
        pen.lineWidth = 2.6 + 2.2 * (1 - Math.abs(across) * 2);
        pen.beginPath();
        for (let y = -20; y <= height + 20; y += 10) {
          const turn = (y / 436) * TURN + phase;
          // A lock is wide, then narrow where it turns over.
          const spread = 74 * Math.cos(turn / 2) + 9 * Math.sin(turn / 2 + across * 3);
          const x = (n + 0.5) * lock + Math.sin(turn) * 40 + across * spread;
          if (y < -10) pen.moveTo(x, y);
          else pen.lineTo(x, y);
        }
        pen.stroke();
      }
    }
  },

  /** The tread of a tire. */
  treads(pen, width, height) {
    const step = 206;
    for (let x = -step / 2; x < width + step; x += step) {
      for (const side of [-1, 1]) {
        for (let y = -120; y < height + 120; y += 82) {
          pen.save();
          pen.translate(x, y + (side > 0 ? 41 : 0));
          pen.transform(side, 0.52, 0, 1, 0, 0);
          pen.beginPath();
          pen.moveTo(9, 0);
          pen.lineTo(74, 0);
          pen.lineTo(74, 60);
          pen.lineTo(9, 60);
          pen.lineTo(22, 30);
          pen.closePath();
          pen.fill();
          pen.fillRect(83, 6, 12, 48);
          // Two fine cuts in from the edge of the block.
          pen.globalCompositeOperation = "destination-out";
          pen.fillRect(44, 18, 32, 5);
          pen.fillRect(44, 37, 32, 5);
          pen.restore();
        }
      }
    }
  },

  /** Our own joint, with the piece that fits it still to come. */
  joints(pen, width, height) {
    const post = new Path2D("M10 10H34V24H26V40H34V54H10Z");
    const piece = new Path2D("M40 18H58V46H40V38H29V26H40Z");
    halfDrop(pen, [width, height], [172, 188], (column, row) => {
      if ((column + row) % 2) pen.rotate(Math.PI);
      pen.scale(2.05, 2.05);
      pen.translate(-34, -32);
      pen.fill(post);
      pen.lineWidth = 1.7;
      pen.setLineDash([4, 3.2]);
      pen.stroke(piece);
      pen.setLineDash([]);
    });
  },
};

/** Fills an area with a pattern, in the pen's own colors. */
export function drawPattern(pen: Pen, pattern: Pattern, width: number, height: number) {
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, width, height);
  pen.clip();
  pen.lineCap = "round";
  pen.lineJoin = "round";
  patterns[pattern](pen, width, height);
  pen.restore();
}
