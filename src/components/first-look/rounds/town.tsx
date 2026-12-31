import { dice } from "../scenes/kit";
import { around, point, tidy } from "./kit";

/* From around town: a church window, a stage, a front door, a safe, and a phone for everybody else. */

export function RoseWindow() {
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

export function Speaker() {
  return (
    <>
      <circle r="440" fill="#1b1033" />
      {around(
        8,
        () => (
          <>
            <circle cy="-404" r="22" fill="#7d6ab0" />
            <path d="M-12-404h24M0-416v24" stroke="#1b1033" strokeWidth="6" />
          </>
        ),
        22.5,
      )}
      <circle r="366" fill="#ff2f7d" />
      <circle r="318" fill="#1b1033" />
      <circle r="300" fill="#22cfc0" />
      <circle r="246" fill="#1b1033" />
      <circle r="230" fill="#ffd21f" />
      <circle r="176" fill="#1b1033" />
      <circle r="162" fill="#ff7a1f" />
      <circle r="112" fill="#1b1033" />
      <circle r="100" fill="#ff2f7d" />
      <path d="M-64-34A74 74 0 01-22-70" fill="none" stroke="#ffc2d9" strokeWidth="17" strokeLinecap="round" />
      <g fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" opacity=".85">
        <path d="M-272-112A294 294 0 01-150-252M-196-88A215 215 0 01-110-184" />
      </g>
      {/* stickers */}
      <g transform="translate(-262 236) rotate(-14)">
        <path d="M-78-52h156v104H-78z" fill="#fff" />
        <path d="M-70-44h140v88H-70z" fill="#22cfc0" />
        <text y="17" textAnchor="middle" fontSize="46" fill="#1b1033" style={{ fontFamily: "var(--caprasimo)" }}>
          LOUD
        </text>
      </g>
      <g transform="translate(-318 -186) rotate(12)">
        <path d="M14-74L-44 14H-8L-22 78L46-18H8z" fill="#fff" stroke="#fff" strokeWidth="20" strokeLinejoin="round" />
        <path d="M14-74L-44 14H-8L-22 78L46-18H8z" fill="#ffd21f" />
      </g>
    </>
  );
}

export function Crayons() {
  const colors = [
    ["#e23a2e", "#b3241b"],
    ["#f2712b", "#c65212"],
    ["#ffb52e", "#dc8e0c"],
    ["#ffdf3f", "#e0b80f"],
    ["#a4d13a", "#7ea81f"],
    ["#3fae57", "#268540"],
    ["#22b8a8", "#128c80"],
    ["#35a7e8", "#1b80bd"],
    ["#3565d6", "#204aa8"],
    ["#7049d1", "#5230a6"],
    ["#b04ac8", "#86309c"],
    ["#ee5a9b", "#c23676"],
  ];
  return (
    <>
      {around(12, (i) => {
        const [color, dark] = colors[i];
        return (
          <>
            <path d="M-13-116H13L46-206H-46z" fill={dark} />
            <rect x="-58" y="-446" width="116" height="244" rx="10" fill={color} />
            <path d="M58-436v224a10 10 0 01-10 10H22v-244h26a10 10 0 0110 10z" fill={dark} />
            <path d="M-58-404H58v22H-58zM-58-258H58v22H-58z" fill="#2a1a3a" />
            <path
              d="M-58-366c20-16 38 16 58 0s38 16 58 0v88c-20 16-38-16-58 0s-38-16-58 0z"
              fill="#2a1a3a"
              opacity=".16"
            />
          </>
        );
      })}
      <circle r="112" fill="#fffaf0" />
      {/* somebody drew the sun */}
      <g fill="none" stroke="#ffb52e" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-36 6C-34-36 26-44 38-8C48 30 6 48-18 34C-46 14-24-28 10-24C36-14 24 24-2 20" />
        {around(9, () => (
          <path d="M-2-62L2-88" />
        ))}
      </g>
    </>
  );
}

export function DiscoBall() {
  const roll = dice("disco");
  const shades = ["#5a3fa8", "#7b5fd0", "#9c86ea", "#c3b5f7", "#e9e2ff", "#ffffff", "#ff7ac2", "#6fe0f0", "#ffd75e"];
  /** Every little mirror, put with the others of its color. */
  const mirrors = shades.map(() => "");
  const R = 396;
  for (let row = 0; row < 15; row++) {
    const [up, down] = [row, row + 0.9].map((n) => -90 + n * 12);
    const across = Math.round(22 * Math.cos((((up + down) / 2) * Math.PI) / 180)) + 1;
    for (let i = 0; i < across; i++) {
      const [left, right] = [i, i + 0.9].map((n) => -90 + (n * 180) / across);
      const at = (long: number, lat: number) => {
        const [a, b] = [(long * Math.PI) / 180, (lat * Math.PI) / 180];
        return `${tidy(Math.sin(a) * Math.cos(b) * R)} ${tidy(Math.sin(b) * R)}`;
      };
      // Lighter toward the upper left, where the light comes from
      const [x, y] = at((left + right) / 2, (up + down) / 2)
        .split(" ")
        .map(Number);
      const light = 1 - Math.hypot(x + 150, y + 170) / 640 + (roll() - 0.5) * 0.5;
      const color = roll() < 0.12 ? 6 + Math.floor(roll() * 3) : Math.max(0, Math.min(5, Math.floor(light * 6)));
      mirrors[color] += `M${at(left, up)}L${at(right, up)}L${at(right, down)}L${at(left, down)}z`;
    }
  }
  return (
    <>
      <path d="M-5-470h10v80H-5z" fill="#ffe9a8" />
      <path d="M-40-430h80v44h-80z" fill="#c3b5f7" />
      <circle r="410" fill="#2a1466" />
      {mirrors.map((d, i) => (
        <path key={shades[i]} d={d} fill={shades[i]} />
      ))}
      {/* what it throws around the room */}
      <g fill="#ffe9a8">
        <path d="M-420-330l46-16 14 40-46 16zM-446-150l30-6 6 30-30 6zM-352-416l34-20 18 30-34 20zM-440 220l38 12-12 38-38-12zM-330 356l30-16 16 30-30 16z" />
      </g>
    </>
  );
}

export function RoundWindow() {
  return (
    <>
      <circle r="440" fill="#4a2410" />
      <circle r="426" fill="#8f5128" />
      <path d="M-420-40A422 422 0 01-60-418" fill="none" stroke="#b9743f" strokeWidth="15" strokeLinecap="round" />
      {around(12, () => (
        <circle cy="-394" r="12" fill="#4a2410" />
      ))}
      <circle r="362" fill="#4a2410" />
      <clipPath id="first-look-view">
        <circle r="348" />
      </clipPath>
      <g clipPath="url(#first-look-view)">
        <path d="M-360-360h720v720h-720z" fill="#ff9a5c" />
        <path d="M-360-360h720v220h-720z" fill="#f2607a" />
        <path d="M-360-360h720v120h-720z" fill="#b0407f" />
        <circle cx="-60" cy="-10" r="118" fill="#ffe08a" />
        <path d="M-360 70L-250-80L-190-10L-90-160L30 20L110-70L220 40L290-40L360 40V130H-360z" fill="#7a3f86" />
        <path d="M-90-160L-54-106L-84-116L-104-96L-126-114zM-250-80L-226-52L-252-56L-272-50z" fill="#ffe9d6" />
        <path d="M-360 90C-200 50-60 90 60 74S260 60 360 84V150H-360z" fill="#3f2b63" />
        <path d="M-360 130h720v240h-720z" fill="#e87a62" />
        <path
          d="M-150 150h180M-190 178h250M-130 206h160M-176 236h130M-80 262h120M40 236h60M100 170h110"
          stroke="#ffe08a"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path d="M150 214c40 18 100 18 146 0l-20 40H172z" fill="#3f2b63" />
        <path d="M222 214v-60M196 214l26-44" stroke="#3f2b63" strokeWidth="9" />
        <g fill="#1d3b3a">
          <path
            d="M-300 330l-62-10v-60h30l-34-64h22l-32-64h20l-30-70 60-90 60 90h-24l36 70h-20l38 64h-24l44 64h-40z"
            transform="translate(4 30)"
          />
          <path d="M-170 370v-30h-60l44-66h-20l38-60h-16l34-70 34 70h-16l38 60h-20l44 66h-60v30z" />
        </g>
      </g>
      <path d="M-15-352h30v704h-30zM-352-15h704v30h-704z" fill="#8f5128" />
      <path d="M-15-352h9v704h-9zM-352-15h704v9h-704z" fill="#b9743f" />
      {/* the curtains */}
      <path d="M-300-190C-190-240-120-280-60-356C-150-372-260-330-316-250z" fill="#fff3da" />
      <path d="M300-190C190-240 120-280 60-356C150-372 260-330 316-250z" fill="#fff3da" />
      <path
        d="M-262-276l40 52M-206-316l42 60M-146-340l36 48M262-276l-40 52M206-316l-42 60M146-340l-36 48"
        stroke="#e8432e"
        strokeWidth="13"
      />
      {/* a candle on the sill */}
      <path d="M-300 306h600v40a16 16 0 01-16 16h-568a16 16 0 01-16-16z" fill="#8f5128" />
      <path d="M-300 306h600v16h-600z" fill="#b9743f" />
      <path d="M-34 206h50v100h-50z" fill="#fff3da" />
      <path d="M-9 124C16 156 18 190-9 200C-36 190-34 156-9 124z" fill="#ffc83d" />
      <path d="M-9 158C2 174 2 190-9 194C-20 190-20 174-9 158z" fill="#ff8f3f" />
    </>
  );
}

export function FrontDoor() {
  const stones = ["#c9b18f", "#b59a76", "#d8c3a2", "#a98d69"];
  return (
    <>
      <circle r="440" fill="#5c4630" />
      {around(26, (i) => (
        <path d="M-46-370.6A376 376 0 0140-372L46-432A436 436 0 00-51-431z" fill={stones[(i * 3) % 4]} />
      ))}
      <circle r="366" fill="#3a2412" />
      <circle r="350" fill="#1f7f5c" />
      <clipPath id="first-look-door">
        <circle r="350" />
      </clipPath>
      <g clipPath="url(#first-look-door)">
        <path
          d="M-350-350h100v700h-100zM-150-350h100v700h-100zM50-350h100v700H50zM250-350h100v700H250z"
          fill="#268f69"
        />
        <path
          d="M-250-350v700M-150-350v700M-50-350v700M50-350v700M150-350v700M250-350v700"
          stroke="#135a40"
          strokeWidth="8"
        />
        <path
          d="M-360-150H60c40 0 60 22 60 30s-20 30-60 30h-420zM-360 110H60c40 0 60 22 60 30s-20 30-60 30h-420z"
          fill="#1b1b1f"
        />
        {[-300, -210, -120, -30, 60].map((x) => (
          <g key={x} fill="#5c6068">
            <circle cx={x} cy="-120" r="10" />
            <circle cx={x} cy="140" r="10" />
          </g>
        ))}
      </g>
      {/* somebody's home */}
      <circle cy="-190" r="88" fill="#3a2412" />
      <circle cy="-190" r="74" fill="#ffd257" />
      <path d="M-5-264h10v148H-5zM-74-195H74v10H-74z" fill="#3a2412" />
      <g transform="translate(0 22)">
        <circle r="66" cy="6" fill="#0d3f2d" opacity=".5" />
        <circle r="62" fill="#d99a2b" />
        <circle r="46" fill="#ffd257" />
        <path d="M-24-12a28 28 0 0118-18" fill="none" stroke="#fff3c4" strokeWidth="11" strokeLinecap="round" />
      </g>
      {/* the key's in it */}
      <g transform="translate(136 40)">
        <path d="M-26-40h52v96a26 26 0 01-52 0z" fill="#d99a2b" />
        <path d="M-9 0h18v78H-9z" fill="#8f5a10" />
        <circle cy="120" r="42" fill="none" stroke="#e8edf0" strokeWidth="19" />
        <path d="M-60 176l46-26 60 100-46 26z" fill="#e8432e" />
        <circle cx="-22" cy="182" r="9" fill="#fff3da" />
      </g>
    </>
  );
}

export function Safe() {
  return (
    <>
      <circle r="440" fill="#1a2328" />
      <circle r="426" fill="#7c8f99" />
      <path d="M-426 0A426 426 0 010-426v56A370 370 0 00-370 0z" fill="#a9bac3" />
      {around(16, () => (
        <>
          <circle cy="-396" r="18" fill="#3b4a52" />
          <circle cx="-3" cy="-399" r="12" fill="#dfe8ec" />
        </>
      ))}
      <circle r="364" fill="#1a2328" />
      <circle r="350" fill="#c3d0d7" />
      <path d="M-350 0A350 350 0 010-350v70A280 280 0 00-280 0z" fill="#e6eef2" />
      <circle r="272" fill="#9db0ba" />
      <circle r="258" fill="#b3c3cc" />
      {/* the handle */}
      {around(
        5,
        () => (
          <>
            <path d="M-15-60h30v-232h-30z" fill="#9a6a14" />
            <path d="M-15-60h12v-232h-12z" fill="#e6b545" />
            <circle cy="-300" r="36" fill="#9a6a14" />
            <circle cy="-304" r="31" fill="#e6b545" />
            <path d="M-17-314a20 20 0 0115-10" fill="none" stroke="#fff0bd" strokeWidth="8" strokeLinecap="round" />
          </>
        ),
        -12,
      )}
      <circle r="126" fill="#1a2328" />
      <circle r="114" fill="#f8f4ea" />
      {around(40, (i) => (
        <path d={i % 5 ? "M0-108v14" : "M0-108v26"} stroke="#1a2328" strokeWidth="5" />
      ))}
      <circle r="66" fill="#1a2328" />
      {around(12, () => (
        <path d="M0-66v14" stroke="#7c8f99" strokeWidth="7" />
      ))}
      <path d="M-13-102L13-102L0-72z" fill="#d2392a" />
      <circle r="30" fill="#e6b545" />
    </>
  );
}

export function StartButton() {
  return (
    <>
      <circle r="440" fill="#14141c" />
      {around(24, (i) => (
        <path d="M-56-424A428 428 0 0156-424L45-344A347 347 0 00-45-344z" fill={i % 2 ? "#ffd21f" : "#14141c"} />
      ))}
      <circle r="352" fill="#14141c" />
      {around(
        4,
        () => (
          <g transform="translate(0 -384)">
            <circle r="25" fill="#c9d3da" />
            <path d="M-15 0h30" stroke="#14141c" strokeWidth="8" transform="rotate(30)" />
          </g>
        ),
        45,
      )}
      <circle r="330" fill="#8f1210" />
      <circle r="330" cy="-4" fill="none" stroke="#5f0b0a" strokeWidth="6" />
      <circle r="298" cy="-26" fill="#ff3d33" />
      <circle r="262" cy="-34" fill="#ff574a" />
      <path d="M-222-120A244 244 0 01-40-272" fill="none" stroke="#ffc1b8" strokeWidth="24" strokeLinecap="round" />
      <path d="M2-279A244 244 0 0130-277" fill="none" stroke="#ffc1b8" strokeWidth="24" strokeLinecap="round" />
      <text y="50" textAnchor="middle" fontSize="260" fill="#fff" style={{ fontFamily: "var(--caprasimo)" }}>
        GO
      </text>
    </>
  );
}

export function RotaryPhone() {
  const digits = "1234567890";
  return (
    <>
      <circle r="440" fill="#e2452f" />
      <circle r="404" fill="none" stroke="#ff7a5e" strokeWidth="8" />
      <circle r="368" fill="#a92a1a" />
      <circle r="354" fill="#fff3da" />
      <circle r="354" fill="#16201d" />
      {[...digits].map((digit, i) => {
        const [x, y] = point(62 - i * 27, 262);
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
