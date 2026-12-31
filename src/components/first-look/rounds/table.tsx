import { dice } from "../scenes/kit";
import { around, loop, point, tidy } from "./kit";

/* What's on the table: food and drink, and a farm's sunflower. */

export function Breakfast() {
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

export function Pizza() {
  const roll = dice("pizza");
  const [sauce, cheese] = ["#c7361f", "#ffcf5a"];
  // Between two of the cuts, the one over the crust and the one at the left
  const slice = "M0 0H-440A440 440 0 01-311-311z";
  const whole = (
    <>
      <path d={loop(60, (at) => 384 + 9 * Math.sin(at / 7) + 6 * Math.sin(at / 3.1))} fill="#c8752c" />
      <path d={loop(60, (at) => 366 + 8 * Math.sin(at / 6))} fill="#eaa650" />
      <circle r="328" fill={sauce} />
      <path d={loop(72, (at) => 306 + 11 * Math.sin(at / 4) + 7 * Math.sin(at / 9))} fill={cheese} />
      {Array.from({ length: 16 }, (_, i) => {
        const [x, y] = point(i * 137.5, 40 + i * 15);
        return <ellipse key={i} cx={x} cy={y} rx={tidy(roll.between(20, 44))} ry="17" fill="#ffe28f" />;
      })}
      {[
        [-200, -112],
        [-112, -212],
        [-38, -84],
        [68, -196],
        [176, -92],
        [218, 60],
        [96, 40],
        [-96, 78],
        [-232, 62],
        [-140, 212],
        [4, 176],
        [146, 196],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="47" fill="#8f2015" />
          <circle r="42" fill="#d2412a" />
          <path
            d="M-22-14a26 26 0 0118-14M14 18a24 24 0 008-10"
            fill="none"
            stroke="#f0785a"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </g>
      ))}
      {[
        [-20, -230, 30],
        [-172, -14, 110],
        [150, -22, 20],
        [26, 92, 200],
        [-60, 270, 70],
        [226, 150, 300],
      ].map(([x, y, turn]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M0-40C28-26 30 12 0 40C-30 12-28-26 0-40z" fill="#1f8a4c" />
          <path d="M0-34V34" stroke="#6cc479" strokeWidth="5" />
        </g>
      ))}
      <path d="M-280-280L280 280M280-280L-280 280M0-396V396M-396 0H396" stroke="#b4571e" strokeWidth="9" />
    </>
  );
  return (
    <>
      <circle r="440" fill="#6d3517" />
      <circle r="418" fill="#a35c2a" />
      <path d="M-418 0A418 418 0 010-418M-300 290A418 418 0 000 418" fill="none" stroke="#bb7238" strokeWidth="12" />
      {whole}
      <path d="M0 0H-404A404 404 0 01-286-286z" fill="#8f4d20" />
      <clipPath id="first-look-slice">
        <path d={slice} />
      </clipPath>
      <g transform="translate(-44 -18)">
        <g clipPath="url(#first-look-slice)">{whole}</g>
      </g>
    </>
  );
}

export function Coffee() {
  return (
    <>
      <circle r="440" fill="#f7e6c4" />
      <circle r="392" fill="none" stroke="#e08a4a" strokeWidth="14" />
      <circle r="300" cx="10" cy="16" fill="#d9c19a" />
      {/* the handle, a spoon and a biscuit */}
      <rect x="-440" y="-46" width="210" height="92" rx="46" fill="#fffaf0" transform="rotate(38)" />
      <rect x="-396" y="-17" width="120" height="34" rx="17" fill="#e6cfa4" transform="rotate(38)" />
      <g transform="rotate(-38) translate(-352 40)">
        <path d="M-9-250h18l5 240h-28z" fill="#8f9ca6" />
        <ellipse cy="30" rx="36" ry="56" fill="#a9b6bf" />
        <ellipse cx="-6" cy="24" rx="20" ry="38" fill="#c8d2d9" />
      </g>
      <circle r="304" fill="#fffaf0" />
      <circle r="270" fill="#4a210d" />
      <circle r="258" fill="#a35f2b" />
      <circle r="236" fill="#7d4119" />
      {/* a heart poured into a heart */}
      {[1, 0.79, 0.58, 0.37].map((size, i) => (
        <path
          key={size}
          d="M0 200C-150 106-226-14-180-108c36-72 130-76 180-6 50-70 144-66 180 6C226-14 150 106 0 200z"
          fill={i % 2 ? "#a86531" : "#fbe3bb"}
          transform={`translate(0 ${i * -6}) scale(${size})`}
        />
      ))}
      <path d="M-222-120A254 254 0 01-96-234" fill="none" stroke="#d59a5e" strokeWidth="13" strokeLinecap="round" />
    </>
  );
}

export function Donut() {
  const roll = dice("sprinkles");
  const colors = ["#fff6dc", "#ffd23f", "#2fb8a6", "#4a6cf0", "#7a1c4b"];
  return (
    <>
      <circle r="440" fill="#c67a32" />
      <circle r="428" fill="#e9a657" />
      <path d={loop(90, (at) => 392 + 17 * Math.sin((at * Math.PI) / 20) + 8 * Math.sin(at / 9))} fill="#d93c7f" />
      <path d={loop(90, (at) => 380 + 17 * Math.sin((at * Math.PI) / 20) + 8 * Math.sin(at / 9))} fill="#ff6fa5" />
      <path d="M-318-128A342 342 0 01-70-334" fill="none" stroke="#ffb3cf" strokeWidth="26" strokeLinecap="round" />
      <path d="M-22-344A342 342 0 0118-343" fill="none" stroke="#ffb3cf" strokeWidth="26" strokeLinecap="round" />
      {Array.from({ length: 64 }, (_, i) => {
        const [x, y] = point(i * 137.5 + 20, 196 + 21.5 * Math.sqrt(i));
        return (
          <rect
            key={i}
            x="-22"
            y="-8"
            width="44"
            height="16"
            rx="8"
            fill={colors[i % colors.length]}
            transform={`translate(${x} ${y}) rotate(${tidy(roll() * 180)})`}
          />
        );
      })}
      <path d={loop(60, (at) => 172 + 9 * Math.sin((at * Math.PI) / 25))} fill="#d93c7f" />
      <circle r="156" fill="#e9a657" />
      <circle r="140" fill="#b0672a" />
      <circle r="124" cy="8" fill="var(--back)" />
      {/* somebody couldn't wait */}
      <g fill="var(--back)">
        <circle cx="-392" cy="236" r="72" />
        <circle cx="-318" cy="322" r="78" />
        <circle cx="-226" cy="404" r="74" />
        <path d="M-470 230L-200 480H-470z" />
      </g>
    </>
  );
}

export function Barrel() {
  const wood = ["#b8692c", "#c97a38", "#a85c23", "#bf7031", "#d08543"];
  return (
    <>
      <circle r="440" fill="#2a1a14" />
      <circle r="426" fill="#6d7780" />
      <path d="M-426 0A426 426 0 010-426v34A392 392 0 00-392 0z" fill="#939ea7" />
      <circle r="392" fill="#3b2013" />
      <clipPath id="first-look-barrel">
        <circle r="380" />
      </clipPath>
      <g clipPath="url(#first-look-barrel)">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={-390 + i * 87} y="-390" width="82" height="780" fill={wood[(i * 3) % 5]} />
        ))}
        <path
          d="M-340-190v90M-250 120v160M-160-330v120M-80 190v120M20-300v80M100 60v170M190-210v150M270 90v120M340-90v110"
          stroke="#8a4a1c"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <circle r="300" fill="none" stroke="#7a3d15" strokeWidth="10" />
      <circle r="276" fill="none" stroke="#7a3d15" strokeWidth="5" />
      {around(2, () => (
        <path d="M-60-292h120M-60-284h120" stroke="#c97a38" strokeWidth="16" />
      ))}
      {/* a tap, and a full glass under it */}
      <g transform="translate(-40 -120)">
        <circle r="72" fill="#7a4a10" />
        <circle r="62" fill="#e0a83a" />
        <path d="M-34-34h68v96c44 6 52 38 52 72H40c0-20-8-28-26-28h-48z" fill="#f2c45a" />
        <path d="M-14-150h28v118h-28z" fill="#e0a83a" />
        <path d="M-62-196a26 26 0 0126-26h72a26 26 0 010 52h-72a26 26 0 01-26-26z" fill="#c5301f" />
      </g>
      <g transform="translate(24 60)">
        <path d="M124 60h34a54 54 0 0154 54v64a54 54 0 01-54 54h-40" fill="none" stroke="#f4e9cf" strokeWidth="32" />
        <path d="M-130 26h268l-16 262a26 26 0 01-26 24H-88a26 26 0 01-26-24z" fill="#f4e9cf" />
        <path d="M-108 60h224l-13 210a12 12 0 01-12 11H-83a12 12 0 01-12-11z" fill="#f5a61d" />
        <path d="M-70 96l8 152M4 96v152M78 96l-8 152" stroke="#ffc859" strokeWidth="20" strokeLinecap="round" />
        <path
          d="M-140 60c-34-12-34-60 2-66 4-38 56-46 74-18 18-34 74-30 84 4 26-22 74-6 72 30 40 4 44 48 10 56-14 34-54 22-60-2-14 26-46 24-56 2-14 30-52 22-60 0-14 20-54 20-66-6z"
          fill="#fff9ea"
        />
      </g>
    </>
  );
}

export function Sunflower() {
  return (
    <>
      <path d="M-300 170C-420 150-450 260-430 330C-330 330-270 270-270 210z" fill="#2f8a45" />
      <path d="M-300 190C-370 210-410 270-428 326" fill="none" stroke="#7cc46a" strokeWidth="8" />
      {around(
        18,
        () => (
          <path d="M0-438C54-376 60-260 26-190h-52C-60-260-54-376 0-438z" fill="#e58a12" />
        ),
        10,
      )}
      {around(18, () => (
        <>
          <path d="M0-420C50-356 56-250 26-180h-52C-56-250-50-356 0-420z" fill="#ffc02e" />
          <path d="M0-350V-226M-18-300V-226M18-300V-226" stroke="#f09f16" strokeWidth="7" strokeLinecap="round" />
        </>
      ))}
      <circle r="226" fill="#3a1b0a" />
      <circle r="212" fill="#6d3a16" />
      {Array.from({ length: 150 }, (_, i) => {
        const [x, y] = point(i * 137.5, 16.4 * Math.sqrt(i + 0.6));
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={tidy(5 + i * 0.026)}
            fill={i < 46 ? "#a8652a" : i % 3 ? "#2a1206" : "#e59a2f"}
          />
        );
      })}
      {/* a visitor */}
      <g transform="translate(-196 -150) rotate(-32)">
        <ellipse cx="-26" cy="-46" rx="30" ry="50" fill="#e8f4ff" transform="rotate(-24 -26 -46)" />
        <ellipse cx="22" cy="-48" rx="30" ry="50" fill="#fff" transform="rotate(20 22 -48)" />
        <ellipse rx="66" ry="42" fill="#ffd23f" />
        <path d="M-22-40c14 22 14 58 0 80M12-42c14 24 14 60 0 84" fill="none" stroke="#2a1206" strokeWidth="17" />
        <circle cx="-62" r="30" fill="#2a1206" />
        <circle cx="-72" cy="-7" r="7" fill="#fff" />
        <path
          d="M-80-24c-8-20-22-26-34-22M-66-30c0-18-8-30-20-32"
          fill="none"
          stroke="#2a1206"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

export function Supper() {
  const guests = [
    ["#e8432e", "#8d5524", "#f29a2e"],
    ["#2f8f83", "#f1c27d", "#c5301f"],
    ["#ffc02e", "#5c3317", "#7cb342"],
    ["#4a6cf0", "#e0ac69", "#f6d27a"],
    ["#d64b8a", "#3b2219", "#f29a2e"],
    ["#f07b2e", "#ffdbac", "#8a4a1f"],
    ["#7a4fd0", "#a86b3c", "#c5301f"],
    ["#1f8a4c", "#c68642", "#f6d27a"],
  ];
  return (
    <>
      <circle r="440" fill="#7d3f1b" />
      <circle r="424" fill="#b9682f" />
      <circle r="300" fill="none" stroke="#a5591f" strokeWidth="8" />
      <circle r="364" fill="none" stroke="#a5591f" strokeWidth="6" />
      {around(8, (i) => {
        const [sleeve, skin, soup] = guests[i];
        return (
          <>
            <path d="M-96-440C-92-372-84-330-60-296L-22-318C-40-352-42-392-40-440z" fill={sleeve} />
            <circle cx="-44" cy="-300" r="30" fill={skin} />
            <path d="M96-440C92-372 84-330 60-296L22-318C40-352 42-392 40-440z" fill={sleeve} />
            <circle cx="44" cy="-300" r="30" fill={skin} />
            <circle cy="-262" r="70" fill="#8a4a1f" opacity=".45" />
            <circle cy="-268" r="68" fill="#fff6dc" />
            <circle cy="-268" r="52" fill={soup} />
            <path d="M-30-284a34 34 0 0122-18" fill="none" stroke="#fff6dc" strokeWidth="8" strokeLinecap="round" />
          </>
        );
      })}
      {/* the pot in the middle */}
      <circle r="150" cy="10" fill="#8a4a1f" opacity=".45" />
      <rect x="-182" y="-24" width="364" height="48" rx="24" fill="#123a6b" />
      <circle r="146" fill="#1f57a0" />
      <circle r="124" fill="#e07a24" />
      {[
        [-52, -46, "#ffc02e"],
        [34, -66, "#7cb342"],
        [70, 12, "#ffc02e"],
        [-14, 24, "#c5301f"],
        [-72, 40, "#7cb342"],
        [22, 76, "#ffc02e"],
      ].map(([x, y, color]) => (
        <circle key={`${x}`} cx={x} cy={y} r="17" fill={`${color}`} />
      ))}
      <g transform="rotate(-128)">
        <path d="M-11-40h22v230h-22z" fill="#c8d2d9" />
        <circle cy="-46" r="46" fill="#dfe7ec" />
        <circle cy="-46" r="33" fill="#c9641a" />
      </g>
    </>
  );
}
