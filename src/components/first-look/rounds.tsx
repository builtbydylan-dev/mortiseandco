import type { ReactElement, ReactNode } from "react";
import type { KindId } from "./kinds";

/*
 * The big and bright look has one giant round thing for each kind of place: a rose window, a breakfast, a
 * clock with tools for hands, a mirror and a rotary phone. All are drawn around (0, 0), about 440 in radius.
 */

const around = (count: number, draw: (i: number) => ReactNode, from = 0) =>
  Array.from({ length: count }, (_, i) => (
    <g key={i} transform={`rotate(${from + (360 / count) * i})`}>
      {draw(i)}
    </g>
  ));

function RoseWindow() {
  const lead = "#0d1a45";
  const outer = ["#ffc02e", "#e23d2e", "#5f8dff"];
  return (
    <>
      <circle r="440" fill={lead} />
      {around(24, (i) => (
        <path d="M-46.5-374.1A377 377 0 0146.5-374.1L52-420.8A424 424 0 00-52-420.8z" fill={outer[i % 3]} />
      ))}
      {around(
        12,
        (i) => (
          <circle cy="-334" r="24" fill={i % 2 ? "#fff3d0" : "#ffa9bd"} />
        ),
        15,
      )}
      {around(12, (i) => (
        <>
          <path d="M0-116L-62-282a62 62 0 01124 0z" fill={i % 2 ? "#1fa39a" : "#e23d2e"} />
          <path d="M0-150L-36-262h72z" fill={i % 2 ? "#8fd9cf" : "#ff8a5c"} />
          <circle cy="-290" r="31" fill={lead} />
          <circle cy="-290" r="23" fill="#ffc02e" />
        </>
      ))}
      <circle r="112" fill={lead} />
      <circle r="102" fill="#5f8dff" />
      <circle r="92" fill={lead} />
      {around(8, (i) => (
        <path d="M0-24L-22-64a22 22 0 0144 0z" fill={i % 2 ? "#ffa9bd" : "#fff3d0"} />
      ))}
      <circle r="17" fill="#ffc02e" />
    </>
  );
}

function Breakfast() {
  const ink = "#5a1a12";
  return (
    <>
      <circle r="440" fill="#f4502f" />
      <circle r="418" fill="none" stroke="#ff8a63" strokeWidth="7" strokeDasharray="22 18" strokeLinecap="round" />
      {/* fork and knife */}
      <g fill="#fff6dc">
        <path d="M-394-150a6 6 0 0112 0v74h9v-74a6 6 0 0112 0v74h9v-74a6 6 0 0112 0v92c0 22-12 32-18 38l5 174a14 14 0 01-28 0l5-174c-6-6-18-16-18-38z" />
        <path d="M344-150c34 20 44 90 40 176h-16l5 128a14 14 0 01-28 0z" />
      </g>
      {/* the plate */}
      <circle r="304" cy="14" fill="#5a1a12" opacity=".18" />
      <circle r="304" fill="#fff6dc" />
      <circle r="236" fill="none" stroke="#f0dcae" strokeWidth="9" />
      {/* toast */}
      <g transform="translate(-92 104) rotate(-14)">
        <path
          d="M-92-52c0-34 30-44 92-44s92 10 92 44c0 16-8 24-14 28v92a16 16 0 01-16 16H-62a16 16 0 01-16-16v-92c-6-4-14-12-14-28z"
          fill="#b9722d"
        />
        <path
          d="M-78-50c0-24 24-32 78-32s78 8 78 32c0 12-6 18-14 22v92a8 8 0 01-8 8H-56a8 8 0 01-8-8v-92c-8-4-14-10-14-22z"
          fill="#f2bd74"
        />
        <rect x="-26" y="-20" width="52" height="44" rx="7" fill="#fff0a8" transform="rotate(18)" />
      </g>
      {/* bacon */}
      <g fill="none" strokeLinecap="round" transform="translate(122 96) rotate(24)">
        <path d="M-32-108c26 28-22 54 0 82s-24 54 0 82 -4 34 0 46" stroke="#a82a1c" strokeWidth="38" />
        <path d="M-32-108c26 28-22 54 0 82s-24 54 0 82 -4 34 0 46" stroke="#ffb9a3" strokeWidth="9" />
        <path d="M32-108c26 28-22 54 0 82s-24 54 0 82 -4 34 0 46" stroke="#c23a26" strokeWidth="38" />
        <path d="M32-108c26 28-22 54 0 82s-24 54 0 82 -4 34 0 46" stroke="#ffb9a3" strokeWidth="9" />
      </g>
      {/* two eggs */}
      <path
        d="M-196-96c-14-58 34-106 92-98 34 4 44-14 82-10 44 4 58 38 92 42 52 6 82 48 66 92-14 40-60 46-92 40-34-6-48 18-92 16-40-2-50-24-84-22-32 2-56-22-64-60z"
        fill="#fff"
        stroke="#f0dcae"
        strokeWidth="7"
      />
      <circle cx="-92" cy="-108" r="50" fill="#ffb400" />
      <circle cx="58" cy="-84" r="50" fill="#ffb400" />
      <path
        d="M-124-118a34 34 0 0124-24M26-94a34 34 0 0124-24"
        fill="none"
        stroke="#ffe08a"
        strokeWidth="11"
        strokeLinecap="round"
      />
      {/* coffee */}
      <g transform="translate(-296 304)">
        <circle r="136" fill={ink} />
        <circle r="104" fill="#7d2a1d" />
        <g transform="rotate(205)">
          <rect x="70" y="-20" width="76" height="40" rx="20" fill="#fff6dc" />
        </g>
        <circle r="88" fill="#fff6dc" />
        <circle r="70" fill="#7b3f1d" />
        <path d="M-46-14a48 48 0 0132-32" fill="none" stroke="#c78a55" strokeWidth="11" strokeLinecap="round" />
      </g>
    </>
  );
}

function ToolClock() {
  const navy = "#12244a";
  return (
    <>
      <circle r="440" fill={navy} />
      <circle r="386" fill="#fff3da" />
      {around(12, (i) =>
        i % 3 ? (
          <circle cy="-336" r="12" fill={navy} />
        ) : (
          <rect x="-14" y="-366" width="28" height="62" rx="4" fill={navy} />
        ),
      )}
      {/* a screwdriver points at twelve */}
      <path d="M-13-150h26v-140l7-14v-40h-40v40l7 14z" fill="#8fa3b3" />
      <path d="M-13-150h9v-150h-9z" fill="#b9c9d4" />
      <path d="M-24-160h48v26h-48z" fill={navy} />
      <path d="M-40-134h80c-4 22 0 34 2 60v150a42 42 0 01-84 0V-74c2-26 6-38 2-60z" fill="#e0371f" />
      <path d="M-18-92V84M18-92V84" stroke="#a82212" strokeWidth="10" strokeLinecap="round" />
      {/* and a wrench at eight */}
      <g transform="rotate(240)">
        <path d="M-27-40L-23-196h46L27-40z" fill="#8fa3b3" />
        <path d="M-27-40L-23-196h14L-11-40z" fill="#b9c9d4" />
        <path d="M-38-314a78 78 0 00-14 128h104a78 78 0 00-14-128v52l-38 24-38-24z" fill="#8fa3b3" />
        <path d="M-38-314a78 78 0 00-14 128h26l-4-60-8-16z" fill="#b9c9d4" />
        <circle r="80" fill="#8fa3b3" />
        <path d="M-80 0a80 80 0 0180-80v26A54 54 0 00-54 0z" fill="#b9c9d4" />
      </g>
      <circle r="54" fill="#fff3da" />
      <path d="M0-48l41.6 24v48L0 48l-41.6-24v-48z" fill={navy} />
      <circle r="17" fill="#ff7a33" />
    </>
  );
}

function Mirror() {
  const curls = [
    [0, -196, 66],
    [86, -172, 64],
    [146, -104, 66],
    [166, -18, 64],
    [150, 66, 62],
    [104, 132, 56],
    [-86, -172, 64],
    [-146, -104, 66],
    [-166, -18, 64],
    [-150, 66, 62],
    [-104, 132, 56],
    [0, 40, 120],
    [0, -80, 150],
  ];
  return (
    <>
      {around(26, () => (
        <circle cy="-398" r="50" fill="#c2184b" />
      ))}
      <circle r="404" fill="#c2184b" />
      {around(26, () => (
        <circle cy="-398" r="17" fill="#ffd98a" />
      ))}
      <circle r="362" fill="#ffd98a" />
      <circle r="346" fill="#d5efe8" />
      <clipPath id="first-look-glass">
        <circle r="346" />
      </clipPath>
      <g clipPath="url(#first-look-glass)">
        <path d="M-400-60L60-520h120L-400 60zM-400 130L250-520h50L-400 180z" fill="#edf9f5" />
        {/* someone in the chair, from behind */}
        <path d="M-290 420c0-180 70-232 176-248h228c106 16 176 68 176 248z" fill="#ff7d5e" />
        <path d="M-290 420c0-180 70-232 176-248l24 0c-80 40-120 120-120 248z" fill="#ff9d7f" />
        <path d="M-52 60H52v96c0 40-24 58-52 58s-52-18-52-58z" fill="#a85f3a" />
        <path d="M-64 172c24 34 104 34 128 0l22 0c-20 56-152 56-172 0z" fill="#fff0ee" />
        {curls.map(([x, y, r]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill="#3a0d2c" />
        ))}
        <g fill="none" stroke="#6d2450" strokeWidth="13" strokeLinecap="round">
          <path d="M-60-190a62 62 0 0164-34M44-128a62 62 0 0162-30M-134-116a56 56 0 0158-34M-40-60a66 66 0 0170-34M78-20a56 56 0 0158-28M-150-10a50 50 0 0154-30M-70 44a60 60 0 0164-28M50 92a50 50 0 0154-24M-136 92a44 44 0 0146-26" />
        </g>
      </g>
      {/* scissors */}
      <g transform="translate(-250 214) rotate(42)">
        <g transform="rotate(-13)">
          <path d="M-17 24C-19-70-9-230 6-318c14 88 20 240 13 342z" fill="#fff6f0" />
          <path d="M-14 10h28l20 66H8z" fill="#0f8f86" />
          <ellipse
            cx="36"
            cy="134"
            rx="42"
            ry="60"
            fill="none"
            stroke="#0f8f86"
            strokeWidth="26"
            transform="rotate(-12 36 134)"
          />
        </g>
        <g transform="rotate(13)">
          <path d="M17 24C19-70 9-230-6-318c-14 88-20 240-13 342z" fill="#f3d9d3" />
          <path d="M14 10h-28l-20 66H-8z" fill="#12b0a5" />
          <ellipse
            cx="-36"
            cy="134"
            rx="42"
            ry="60"
            fill="none"
            stroke="#12b0a5"
            strokeWidth="26"
            transform="rotate(12 -36 134)"
          />
        </g>
        <circle r="13" cy="6" fill="#7a0f34" />
      </g>
    </>
  );
}

function RotaryPhone() {
  const digits = "1234567890";
  return (
    <>
      <circle r="440" fill="#e2452f" />
      <circle r="404" fill="none" stroke="#ff7a5e" strokeWidth="8" />
      <circle r="368" fill="#a92a1a" />
      <circle r="354" fill="#fff3da" />
      <circle r="354" fill="#16201d" />
      {[...digits].map((digit, i) => {
        const angle = ((62 - i * 27) * Math.PI) / 180;
        const [x, y] = [Math.sin(angle) * 262, -Math.cos(angle) * 262];
        return (
          <g key={digit}>
            <circle cx={x} cy={y} r="56" fill="#3a4a45" />
            <circle cx={x} cy={y} r="49" fill="#fff3da" />
            <text
              x={x}
              y={y + 18}
              textAnchor="middle"
              fontSize="52"
              fill="#16201d"
              style={{ fontFamily: "var(--caprasimo)" }}
            >
              {digit}
            </text>
          </g>
        );
      })}
      <circle r="164" fill="#3a4a45" />
      <circle r="150" fill="#ffc94a" />
      <circle r="134" fill="none" stroke="#16201d" strokeWidth="5" />
      <text y="22" textAnchor="middle" fontSize="74" fill="#16201d" style={{ fontFamily: "var(--caprasimo)" }}>
        Hello
      </text>
      {/* the stop your finger hits */}
      <g transform="rotate(118)">
        <path d="M-16-392h32v122c0 26-14 42-44 48l-10-24c16-4 22-10 22-26z" fill="#dfe8e4" />
        <circle cy="-374" r="9" fill="#8b9a94" />
      </g>
    </>
  );
}

export const rounds: Record<KindId, () => ReactElement> = {
  church: RoseWindow,
  food: Breakfast,
  trades: ToolClock,
  beauty: Mirror,
  other: RotaryPhone,
};
