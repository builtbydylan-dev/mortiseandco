import type { CSSProperties, ReactNode } from "react";
import { extraPages } from "@/content/services";
import { usd } from "@/lib/money";
import { rates } from "@/lib/rates";
import styles from "./page-sketches.module.css";

const [walnut, honey, line, brass, rose] = ["#5b3a26", "#f1dcad", "#dccfbb", "#b0843a", "#a3283a"];

/** Lines of text: [x, y, width] for each one. */
const text = (rows: [number, number, number][], color = line, height = 4) =>
  rows.map(([x, y, width]) => <rect key={`${x} ${y}`} x={x} y={y} width={width} height={height} rx={1} fill={color} />);

/** Five pages most websites have, sketched. Each one is 160 × 200. */
const sketches: { name: string; art: ReactNode }[] = [
  {
    name: "Home",
    art: (
      <>
        <rect x="0" y="24" width="160" height="84" fill={walnut} />
        {text(
          [
            [14, 42, 92],
            [14, 54, 68],
          ],
          "#f5efe4",
          7,
        )}
        <rect x="14" y="76" width="42" height="14" rx="2" fill={honey} />
        {[14, 62, 110].map((x) => (
          <g key={x}>
            <rect x={x} y="122" width="36" height="28" rx="1.5" fill="#f3ede3" />
            {text([
              [x, 157, 32],
              [x, 165, 24],
            ])}
          </g>
        ))}
      </>
    ),
  },
  {
    name: "About",
    art: (
      <>
        <clipPath id="sketch-portrait">
          <circle cx="44" cy="68" r="27" />
        </clipPath>
        <g clipPath="url(#sketch-portrait)">
          <rect x="17" y="41" width="54" height="54" fill={honey} />
          <circle cx="44" cy="62" r="10" fill={walnut} />
          <ellipse cx="44" cy="96" rx="21" ry="20" fill={walnut} />
        </g>
        {text([[84, 50, 60]], walnut, 6)}
        {text([
          [84, 64, 62],
          [84, 73, 56],
          [84, 82, 40],
        ])}
        {text([
          [14, 114, 132],
          [14, 123, 126],
          [14, 132, 130],
          [14, 141, 88],
        ])}
        <path
          d="M16 172c6-14 11-15 10-5s5 5 9-2 6-3 6 2 7 1 11-3 9-1 17-1"
          fill="none"
          stroke={brass}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    name: "Services",
    art: (
      <>
        {text([[14, 40, 70]], walnut, 7)}
        {[62, 91, 120, 149].map((y, i) => (
          <g key={y}>
            {i === 1 ? <rect x="8" y={y - 4} width="144" height="25" rx="2" fill={honey} /> : null}
            {text([[14, y + 2, 50 + ((i * 17) % 26)]], walnut, 5)}
            {text([[14, y + 11, 74 - ((i * 13) % 20)]], i === 1 ? "#d3b77c" : line)}
            <rect x="126" y={y + 2} width="20" height="6" rx="1" fill={brass} />
          </g>
        ))}
      </>
    ),
  },
  {
    name: "Events",
    art: (
      <>
        {text([[14, 40, 56]], walnut, 7)}
        {Array.from({ length: 20 }, (_, i) => {
          const [x, y] = [14 + (i % 5) * 27, 60 + Math.floor(i / 5) * 25];
          const fill = i === 8 ? rose : i === 13 ? honey : "#f3ede3";
          return <rect key={i} x={x} y={y} width="23" height="21" rx="1.5" fill={fill} />;
        })}
        {text([
          [14, 170, 80],
          [14, 179, 56],
        ])}
      </>
    ),
  },
  {
    name: "Contact",
    art: (
      <>
        <rect x="0" y="24" width="160" height="70" fill="#efe5d5" />
        <path d="M-4 78 60 24M44 98 74 20M0 50l166 26M106 98l22-78" fill="none" stroke="#fffdf9" strokeWidth="5" />
        <path d="M88 68c-7-9-11-14-11-19a11 11 0 0 1 22 0c0 5-4 10-11 19Z" fill={rose} />
        <circle cx="88" cy="49" r="4" fill="#fffdf9" />
        {[106, 128].map((y) => (
          <rect
            key={y}
            x="14.5"
            y={y + 0.5}
            width="131"
            height="16"
            rx="2"
            fill="none"
            stroke={line}
            strokeWidth="1.5"
          />
        ))}
        {text([
          [21, 112, 34],
          [21, 134, 46],
        ])}
        <rect x="14" y="154" width="54" height="17" rx="2" fill={walnut} />
        {text([[27, 161, 28]], "#f5efe4", 3)}
      </>
    ),
  },
];

/**
 * Services page: what "up to 5 pages" looks like. The pages are dealt out like sheets of paper the first
 * time they scroll into view, and the dashed one after them is an extra page, with its price.
 */
export function PageSketches() {
  return (
    <ul data-reveal="" suppressHydrationWarning className={styles.pages}>
      {sketches.map(({ name, art }, i) => (
        <li key={name} style={{ "--i": i } as CSSProperties}>
          <svg viewBox="0 0 160 200" aria-hidden="true" className={styles.sheet}>
            <rect width="160" height="200" fill="#fffdf9" />
            <rect x="14" y="10" width="7" height="7" rx="1" fill={brass} />
            {text([
              [96, 12, 14],
              [114, 12, 14],
              [132, 12, 14],
            ])}
            {art}
          </svg>
          {name}
        </li>
      ))}
      <li style={{ "--i": sketches.length } as CSSProperties}>
        <a href="#estimate" aria-label={`${extraPages.title}, ${usd(rates.extraPage)} each. Work out your price`}>
          <span className={`${styles.sheet} ${styles.more}`}>+</span>
          {usd(rates.extraPage)} each after that
        </a>
      </li>
    </ul>
  );
}
