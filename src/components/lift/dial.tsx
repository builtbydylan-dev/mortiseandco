import { useId, type CSSProperties } from "react";
import { floors } from "./floors";
import styles from "./lift.module.css";

/** Where the floors are on the dial, in degrees from straight up, and where the needle ends up here. */
const FROM = -74;
const TO = 34;
const PAST = 66;
const angleOf = (i: number) => (i < floors.length ? FROM + ((TO - FROM) * i) / (floors.length - 1) : PAST);

/** Servers and browsers work out sines a little differently, so the numbers are rounded to come out the same. */
const round = (v: number) => Math.round(v * 100) / 100;
const around = (angle: number, radius: number) => {
  const a = (angle * Math.PI) / 180;
  return { x: round(100 + Math.sin(a) * radius), y: round(100 - Math.cos(a) * radius) };
};

/**
 * The half-moon over the doors that shows which floor the lift is on. Someone had to add this one by hand.
 * `at` is the floor it points to, counted from the lobby, or none for this page.
 */
export function Dial({ at }: { at?: number }) {
  const id = useId();
  const [rim, face] = [`${id}rim`, `${id}face`];
  return (
    <svg viewBox="0 0 200 106" aria-hidden="true" className={styles.dial}>
      <defs>
        <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d79b" />
          <stop offset=".45" stopColor="#c0914b" />
          <stop offset="1" stopColor="#8a6129" />
        </linearGradient>
        <radialGradient id={face} cx=".5" cy="1" r="1">
          <stop offset="0" stopColor="#fffaee" />
          <stop offset="1" stopColor="#efe2c8" />
        </radialGradient>
      </defs>
      <path d="M1 106V100A99 99 0 0 1 199 100V106Z" fill={`url(#${rim})`} />
      <path d="M8.5 100A91.5 91.5 0 0 1 191.5 100Z" fill={`url(#${face})`} stroke="#6b4a1d" strokeWidth="1" />
      {floors.map(({ floor }, i) => {
        const [from, to, name] = [around(angleOf(i), 86), around(angleOf(i), 79), around(angleOf(i), 66)];
        return (
          <g key={floor}>
            <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} stroke="#2a180c" strokeWidth="1.8" />
            <text x={name.x} y={round(name.y + 5.4)} className={styles.numeral}>
              {floor}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${around(PAST, 70).x} ${around(PAST, 70).y}) rotate(-9)`}>
        <path d="M-22 -9.5L21 -10.5L22.5 9L-21 10Z" fill="#fff" stroke="#2a180c" strokeOpacity=".18" strokeWidth=".6" />
        <text y="6.4" className={styles.scribble}>
          404
        </text>
      </g>
      <g className={styles.needle} style={{ "--to": `${round(angleOf(at ?? floors.length))}deg` } as CSSProperties}>
        <path d="M98 100L99.4 34H100.6L102 100Z" fill="#a3283a" />
      </g>
      <circle cx="100" cy="100" r="7.5" fill={`url(#${rim})`} stroke="#6b4a1d" strokeWidth=".8" />
    </svg>
  );
}
