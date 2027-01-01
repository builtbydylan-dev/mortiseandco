import { buildings } from "./buildings";
import type { KindId } from "./kinds";
import styles from "./look.module.css";

/** The sunrise look's picture. Its hills go on past the left edge, for windows wider than the drawing. */
export function Valley({ kind, className }: { kind: KindId; className?: string }) {
  const Building = buildings[kind];
  return (
    <svg className={className} viewBox="0 0 1280 886" aria-hidden="true">
      <g className={styles.sun}>
        <circle cx="930" cy="430" r="860" fill="var(--sky2)" />
        <circle cx="930" cy="430" r="580" fill="var(--sky3)" />
        <circle cx="930" cy="430" r="360" fill="var(--sky4)" />
        <circle cx="930" cy="430" r="196" fill="var(--sun)" />
      </g>
      <g className={styles.cloud} fill="var(--sky)">
        <rect x="1080" y="300" width="230" height="22" rx="11" />
        <rect x="1140" y="330" width="260" height="16" rx="8" />
      </g>
      <g className={styles.cloud} fill="var(--sky)">
        <rect x="610" y="392" width="190" height="18" rx="9" />
        <rect x="560" y="418" width="150" height="14" rx="7" />
      </g>
      <g
        className={styles.birds}
        fill="none"
        stroke="var(--h4)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1104 226q14-14 24 2 10-16 26-2M1168 190q11-11 19 2 8-13 21-2M1186 254q9-9 16 1 7-10 17-1" />
      </g>
      <path
        d="M-1700 780c300-40 560-20 860 10s500 40 760 20c260-20 420-90 620-160s330-140 480-130 190 60 390 40v400H-1700z"
        fill="var(--h1)"
      />
      <path
        d="M-1700 850c400-50 700-30 1000-10s560 40 860 0 440-120 640-180 290-100 440-100 200 40 400 20v360H-1700z"
        fill="var(--h2)"
      />
      <Trees
        at={[
          [566, 698, 0.62],
          [618, 684, 0.48],
        ]}
      />
      <g transform="translate(838 372)">
        <g className={styles.house}>
          <Building />
        </g>
      </g>
      <path
        d="M-1700 900c500-40 1100-10 1500-14s600-60 860-170 400-150 620-116 80 10 130 14v300H-1700z"
        fill="var(--h3)"
      />
      <path
        d="M884 592c-20 60-88 96-188 140s-190 90-230 170h196c40-86 120-126 188-176s78-84 76-134z"
        fill="var(--path)"
      />
      <Trees
        at={[
          [1128, 742, 1.35],
          [1196, 756, 1.6],
          [452, 832, 0.95],
        ]}
        dark
      />
      <path d="M-1700 886H0c260-20 520-60 760-90s380-60 650-30v140H-1700z" fill="var(--h4)" />
    </svg>
  );
}

function Trees({ at, dark }: { at: [x: number, y: number, size: number][]; dark?: boolean }) {
  return (
    <g fill={dark ? "var(--h4)" : "var(--h3)"}>
      {at.map(([x, y, size]) => (
        <path
          key={`${x} ${y}`}
          transform={`translate(${x} ${y}) scale(${size})`}
          d="M-4 0v-14h-26l18-30h-12l16-28h-9L0-104l17 32H8l16 28H12l18 30H4V0z"
        />
      ))}
    </g>
  );
}

/** What's behind the roadside sign: the last light, a line of poles, and the place itself with its lights on. */
export function Dusk({ kind, className, place }: { kind: KindId; className?: string; place?: string }) {
  const Building = buildings[kind];
  return (
    <svg className={className} viewBox="0 0 1280 886" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M-1700 0h4700v886H-1700z" fill="var(--dusk1, #16294a)" />
      <path d="M-1700 330h4700v556H-1700z" fill="var(--dusk2, #23406a)" />
      <path d="M-1700 430h4700v456H-1700z" fill="var(--dusk3, #41608a)" />
      <path d="M-1700 500h4700v386H-1700z" fill="var(--dusk4, #c9705a)" />
      <path d="M-1700 548h4700v338H-1700z" fill="var(--dusk5, #ef9a5f)" />
      <path d="M-1700 588h4700v298H-1700z" fill="var(--dusk6, #f9c27c)" />
      <path
        d="M-1700 640c300-60 560-50 800-20s600 10 900-14 420 22 640 4 420-40 640-10 600 40 900 10 500-20 820-30v306H-1700z"
        fill="var(--dusk7, #1b3150)"
      />
      <g stroke="#0b1526" fill="none">
        <path d="M136 700V506M1236 690V516" strokeWidth="7" />
        <path d="M106 522h60M112 538h48M1208 532h56M1214 547h44" strokeWidth="5" />
        <path
          d="M-420 530Q-160 566 108 519Q640 616 1210 529M-420 540Q-120 580 164 519Q700 630 1262 529M1262 529q240 50 560 20"
          strokeWidth="2"
        />
      </g>
      <path
        d="M-1700 672c400-30 900-20 1300-10s800-14 1100-10 500 14 800 0 700-10 1500 4v230H-1700z"
        fill="var(--night)"
      />
      <g className={place}>
        <Building />
      </g>
    </svg>
  );
}
