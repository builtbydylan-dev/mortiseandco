/*
 * A flat liquid that can be stirred. It keeps track of how fast every part of it moves and of where each part
 * came from, so a picture lying on it can be pulled around, and finds its way back when it's left alone.
 * Everything is counted in cells of its grid.
 */

export type Fluid = ReturnType<typeof createFluid>;

export function createFluid(columns: number, rows: number) {
  const count = columns * rows;
  const make = () => new Float32Array(count);
  let [u, v, u2, v2] = [make(), make(), make(), make()];
  /** How far away the part that's here now belongs. */
  let [awayX, awayY, awayX2, awayY2] = [make(), make(), make(), make()];
  const [pressure, source] = [make(), make()];

  /** Reads two fields between their cells, into `out`. */
  const out = [0, 0];
  function read(a: Float32Array, b: Float32Array, x: number, y: number) {
    const cx = x < 0 ? 0 : x > columns - 1.001 ? columns - 1.001 : x;
    const cy = y < 0 ? 0 : y > rows - 1.001 ? rows - 1.001 : y;
    const [i, j] = [cx | 0, cy | 0];
    const [fx, fy] = [cx - i, cy - j];
    const at = j * columns + i;
    const [w0, w1, w2, w3] = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
    out[0] = a[at] * w0 + a[at + 1] * w1 + a[at + columns] * w2 + a[at + columns + 1] * w3;
    out[1] = b[at] * w0 + b[at + 1] * w1 + b[at + columns] * w2 + b[at + columns + 1] * w3;
  }

  return {
    columns,
    rows,
    get awayX() {
      return awayX;
    },
    get awayY() {
      return awayY;
    },

    /** Drags along what's around a point, up to `reach` cells away. */
    push(x: number, y: number, vx: number, vy: number, reach: number) {
      const far = Math.ceil(reach * 2.2);
      for (let j = Math.max(0, Math.floor(y - far)); j < Math.min(rows, y + far); j++) {
        for (let i = Math.max(0, Math.floor(x - far)); i < Math.min(columns, x + far); i++) {
          const near = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (reach * reach));
          u[j * columns + i] += vx * near;
          v[j * columns + i] += vy * near;
        }
      }
    },

    /** Turns all of it around a point. */
    whirl(x: number, y: number, speed: number, reach: number) {
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++) {
          const [dx, dy] = [i - x, j - y];
          const near = Math.exp(-(dx * dx + dy * dy) / (reach * reach)) * speed;
          u[j * columns + i] -= dy * near;
          v[j * columns + i] += dx * near;
        }
      }
    },

    /** `thick` is how quickly it slows down, and `home` how quickly everything goes back to where it belongs. */
    step(dt: number, thick: number, home: number) {
      // Everything travels along with the flow, the flow itself included.
      const slow = Math.exp(-dt * thick);
      const back = Math.exp(-dt * home);
      for (let j = 0, at = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++, at++) {
          const [mx, my] = [u[at] * dt, v[at] * dt];
          read(u, v, i - mx, j - my);
          u2[at] = out[0] * slow;
          v2[at] = out[1] * slow;
          read(awayX, awayY, i - mx, j - my);
          awayX2[at] = (out[0] - mx) * back;
          awayY2[at] = (out[1] - my) * back;
        }
      }
      [u, u2, v, v2] = [u2, u, v2, v];
      [awayX, awayX2, awayY, awayY2] = [awayX2, awayX, awayY2, awayY];

      // It can't pile up anywhere, which is what makes it swirl.
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < columns - 1; i++) {
          const at = j * columns + i;
          source[at] = (u[at + 1] - u[at - 1] + v[at + columns] - v[at - columns]) * 0.5;
        }
      }
      for (let round = 0; round < 14; round++) {
        for (let j = 1; j < rows - 1; j++) {
          for (let i = 1; i < columns - 1; i++) {
            const at = j * columns + i;
            pressure[at] =
              (pressure[at - 1] + pressure[at + 1] + pressure[at - columns] + pressure[at + columns] - source[at]) / 4;
          }
        }
      }
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < columns - 1; i++) {
          const at = j * columns + i;
          u[at] -= (pressure[at + 1] - pressure[at - 1]) * 0.5;
          v[at] -= (pressure[at + columns] - pressure[at - columns]) * 0.5;
        }
      }
    },
  };
}
