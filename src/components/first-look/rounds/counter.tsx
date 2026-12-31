import { around, loop, point, tidy } from "./kit";

/* From behind the counter: hair, health, gifts, flowers and pets. */

export function Mirror() {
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

export function Pole() {
  const stripes = ["#e23a2e", "#fff6e6", "#2454b0", "#fff6e6"];
  return (
    <>
      <circle r="440" fill="#c9912e" />
      <circle r="424" fill="#f2c45a" />
      <path d="M-418-40A420 420 0 01-160-388" fill="none" stroke="#ffe7a3" strokeWidth="14" strokeLinecap="round" />
      <circle r="392" fill="#14203f" />
      {around(16, (i) => (
        <path d="M0 0C-60-120-40-270 74-368A376 376 0 01210-311C80-250-6-120 0 0z" fill={stripes[i % 4]} />
      ))}
      <circle r="196" fill="#14203f" />
      <circle r="182" fill="#fff6e6" />
      <circle r="164" fill="none" stroke="#14203f" strokeWidth="6" />
      {/* a gentleman */}
      <path
        d="M0-6C-22-34-66-40-92-12C-108 6-128 10-146-6C-142 40-104 62-64 54C-34 48-12 32 0 12C12 32 34 48 64 54C104 62 142 40 146-6C128 10 108 6 92-12C66-40 22-34 0-6z"
        fill="#14203f"
      />
      <g transform="translate(0 -84)">
        <path d="M-52 8h104l-9 24H-43z" fill="#14203f" />
        <path d="M-40 8c-6-44 8-62 40-62s46 18 40 62z" fill="#e23a2e" />
        <path d="M-41-8h82v14h-82z" fill="#14203f" />
      </g>
      <path d="M-46 92h92M-28 112h56" stroke="#e23a2e" strokeWidth="10" strokeLinecap="round" />
    </>
  );
}

export function Swatches() {
  const colors = [
    "#e8274b",
    "#ff6a8f",
    "#ffb1c4",
    "#ffe3e0",
    "#ffd23f",
    "#ff9a3d",
    "#f2643d",
    "#8f1d3b",
    "#c84ad0",
    "#7a4ff0",
    "#3f7cf4",
    "#38c0e0",
    "#2fc49a",
    "#98d85b",
    "#f6f1ea",
    "#2a1830",
  ];
  return (
    <>
      <circle r="440" fill="#1d0b28" opacity=".35" />
      {around(16, (i) => (
        <>
          <path
            d="M-46-190C-60-300-58-392-34-420Q0-446 34-420C58-392 60-300 46-190z"
            fill="#1d0b28"
            opacity=".4"
            transform="translate(9 9)"
          />
          <path d="M-46-190C-60-300-58-392-34-420Q0-446 34-420C58-392 60-300 46-190z" fill={colors[i]} />
          <path
            d="M-32-232C-40-310-38-366-22-396"
            fill="none"
            stroke="#fff"
            strokeWidth="12"
            strokeLinecap="round"
            opacity=".6"
          />
        </>
      ))}
      <circle r="206" fill="#1d0b28" />
      <circle r="192" fill="#fff1ee" />
      {around(16, (i) => (
        <circle cy="-166" r="13" fill={colors[i]} />
      ))}
      {/* the bottle that's open */}
      <g transform="translate(8 26) rotate(-18)">
        <path
          d="M-76-26a30 30 0 0130-30h92a30 30 0 0130 30v104a30 30 0 01-30 30h-92a30 30 0 01-30-30z"
          fill="#e8274b"
        />
        <path d="M-60-20a20 20 0 0118-20h10v132h-8a20 20 0 01-20-20z" fill="#ff7d95" />
        <path d="M-30-84h60v34h-60z" fill="#c9b7c4" />
        <path d="M-40-190h80l-8 108h-64z" fill="#1d0b28" />
        <path d="M-26-176h15l-3 82h-8z" fill="#5a3a66" />
      </g>
    </>
  );
}

export function Plate() {
  return (
    <>
      <circle r="440" fill="#0f0f12" />
      <circle r="424" fill="#26262c" />
      <circle r="400" fill="#e8322b" />
      <circle r="372" fill="#26262c" />
      <circle r="206" fill="#0f0f12" />
      {around(
        3,
        () => (
          <path d="M-120-268A294 294 0 01120-268L98-214A240 240 0 00-98-214z" fill="var(--back)" />
        ),
        60,
      )}
      <path d="M-352-60A358 358 0 01-90-346" fill="none" stroke="#4a4a54" strokeWidth="12" strokeLinecap="round" />
      <path id="first-look-top" d="M-292-20A292 292 0 01292-20" fill="none" />
      <g fontSize="112" fill="#fff" textAnchor="middle" style={{ fontFamily: "var(--caprasimo)" }}>
        <text>
          <textPath href="#first-look-top" startOffset="50%">
            45 LB
          </textPath>
        </text>
        <text transform="rotate(120)">
          <textPath href="#first-look-top" startOffset="50%">
            45 LB
          </textPath>
        </text>
        <text transform="rotate(240)">
          <textPath href="#first-look-top" startOffset="50%">
            45 LB
          </textPath>
        </text>
      </g>
      <circle r="150" fill="#aebbc3" />
      <path d="M-150 0A150 150 0 010-150v44A106 106 0 00-106 0z" fill="#e8eef1" />
      <circle r="106" fill="#6b7780" />
      {/* the end of the bar */}
      <circle r="84" fill="#dfe7ec" />
      <circle r="66" fill="#aebbc3" />
      <circle r="17" fill="#26262c" />
      {around(24, () => (
        <path d="M0-82v14" stroke="#6b7780" strokeWidth="5" />
      ))}
    </>
  );
}

export function Smile() {
  const teeth = [-206, -138, -70, 0, 70, 138, 206];
  return (
    <>
      <path d="M170 236L236 170L470 404L404 470z" fill="#8fa3ae" />
      <path d="M170 236L196 210L430 444L404 470z" fill="#c8d5dc" />
      <circle r="440" fill="#8fa3ae" />
      <circle r="428" fill="#e4ecf0" />
      <circle r="386" fill="#8fa3ae" />
      <circle r="376" fill="#ffc9a8" />
      <clipPath id="first-look-mouth">
        <path d="M-272-70C-150-116 150-116 272-70C266 110 150 214 0 214S-266 110-272-70z" />
      </clipPath>
      <path
        d="M-330-84C-250-176-70-200 0-150C70-200 250-176 330-84C316 160 160 276 0 276S-316 160-330-84z"
        fill="#d92b45"
      />
      <path d="M-250-126C-180-164-90-172-34-146" fill="none" stroke="#ff7f92" strokeWidth="17" strokeLinecap="round" />
      <g clipPath="url(#first-look-mouth)">
        <path d="M-280-130h560v360h-560z" fill="#6d0f24" />
        <ellipse cy="186" rx="150" ry="100" fill="#ff7f92" />
        {teeth.map((x, i) => (
          <rect
            key={x}
            x={x - 33}
            y="-130"
            width="66"
            height={[92, 116, 132, 140, 132, 116, 92][i]}
            rx="20"
            fill="#fff"
          />
        ))}
        {teeth.map((x, i) => (
          <rect
            key={x}
            x={x - 30}
            y={[62, 108, 140, 152, 140, 108, 62][i]}
            width="60"
            height="150"
            rx="18"
            fill="#f3f7f9"
          />
        ))}
      </g>
      {/* one of them sparkles, the way they do on toothpaste */}
      <path d="M36-60v46M12-37h48" stroke="#8fd8ee" strokeWidth="11" strokeLinecap="round" />
      <path
        d="M-346-90A358 358 0 01-120-338"
        fill="none"
        stroke="#fff"
        strokeWidth="26"
        strokeLinecap="round"
        opacity=".75"
      />
      <path
        d="M-84-348A358 358 0 01-46-355"
        fill="none"
        stroke="#fff"
        strokeWidth="26"
        strokeLinecap="round"
        opacity=".75"
      />
    </>
  );
}

export function Stethoscope() {
  return (
    <>
      <path
        d="M96 392A404 404 0 11404-8C404 90 372 190 300 262"
        fill="none"
        stroke="#1f3f66"
        strokeWidth="62"
        strokeLinecap="round"
      />
      <path d="M-388-10A390 390 0 01-120-374" fill="none" stroke="#4f7db0" strokeWidth="13" strokeLinecap="round" />
      <path
        d="M96 392C150 380 170 340 168 296L150 214"
        fill="none"
        stroke="#1f3f66"
        strokeWidth="62"
        strokeLinecap="round"
      />
      <path d="M108 172l84-22 22 84-84 22z" fill="#9fb0bb" />
      <circle r="272" fill="#7e93a0" />
      <circle r="260" fill="#dfe8ed" />
      <path d="M-260 0A260 260 0 010-260v36A224 224 0 00-224 0z" fill="#fff" />
      <circle r="214" fill="#7e93a0" />
      <circle r="204" fill="#fff8ee" />
      <path d="M0 128C-96 62-128 14-116-38c12-50 82-62 116-8 34-54 104-42 116 8C128 14 96 62 0 128z" fill="#e23a4c" />
      <path d="M-86-28a40 40 0 0130-34" fill="none" stroke="#ff9aa4" strokeWidth="14" strokeLinecap="round" />
      <path
        d="M-196 14H-70L-42-34L-6 74L30-20L48 14H196"
        fill="none"
        stroke="#1f3f66"
        strokeWidth="17"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

export function GiftBox() {
  return (
    <>
      <circle r="440" fill="#8f1a35" />
      <circle r="428" fill="#fff3e2" />
      {around(18, () => (
        <path d="M0 0L-37.3-426A428 428 0 0137.3-426z" fill="#ff5c7c" />
      ))}
      <circle r="428" fill="none" stroke="#e23a5c" strokeWidth="26" />
      {/* the ribbon */}
      <path d="M-62-428h124v856H-62zM-428-62h856v124h-856z" fill="#12868a" />
      <path d="M-62-428h22v856h-22zM40-428h22v856H40zM-428-62h856v22h-856zM-428 40h856v22h-856z" fill="#0c6a70" />
      <circle r="150" cy="14" fill="#0c4a50" opacity=".35" />
      <g>
        <path d="M-20 10C-90 90-150 210-250 258L-196 270L-180 326C-90 260-10 130 26 26z" fill="#0f7a80" />
        <path d="M20 10C90 90 130 190 210 262L160 268L150 322C70 250 0 130-26 26z" fill="#17a0a2" />
        <path d="M0 0C-60-120-190-210-262-160C-318-110-250 40-20 26z" fill="#17a0a2" />
        <path d="M0 0C60-120 190-210 262-160C318-110 250 40 20 26z" fill="#1fb6b4" />
        <path d="M-30-6C-90-76-170-128-214-102C-242-70-160-6-30 10z" fill="#0c6a70" />
        <path d="M30-6C90-76 170-128 214-102C242-70 160-6 30 10z" fill="#0f7a80" />
        <rect x="-54" y="-50" width="108" height="100" rx="34" fill="#2fcac4" />
        <path d="M-30-30v56M-6-34v64" stroke="#17a0a2" strokeWidth="9" strokeLinecap="round" />
      </g>
    </>
  );
}

export function Dahlia() {
  const rings: [count: number, r: number, color: string, vein: string][] = [
    [16, 430, "#c21a5b", "#93104a"],
    [16, 360, "#e0286c", "#b81857"],
    [14, 292, "#f24a83", "#cf2e6d"],
    [12, 226, "#ff729d", "#e34d84"],
    [10, 164, "#ff9dba", "#f27aa2"],
    [8, 106, "#ffc6d5", "#f79fbb"],
  ];
  return (
    <>
      {[205, 238, 330].map((turn) => (
        <g key={turn} transform={`rotate(${turn})`}>
          <path d="M0-466C100-400 96-250 0-170C-96-250-100-400 0-466z" fill="#2f9a55" />
          <path d="M0-440V-190" stroke="#8fdc9a" strokeWidth="8" />
        </g>
      ))}
      {rings.map(([count, r, color, vein], n) => (
        <g key={r}>
          {around(
            count,
            () => (
              <>
                <path
                  d={`M0${-r}C${tidy(r * 0.2)} ${tidy(-r * 0.86)} ${tidy(r * 0.24)} ${tidy(-r * 0.5)} 0 0C${tidy(r * -0.24)} ${tidy(-r * 0.5)} ${tidy(r * -0.2)} ${tidy(-r * 0.86)} 0${-r}z`}
                  fill={vein}
                />
                <path
                  d={`M0${tidy(-r * 0.97)}C${tidy(r * 0.16)} ${tidy(-r * 0.84)} ${tidy(r * 0.18)} ${tidy(-r * 0.5)} 0 0C${tidy(r * -0.18)} ${tidy(-r * 0.5)} ${tidy(r * -0.16)} ${tidy(-r * 0.84)} 0${tidy(-r * 0.97)}z`}
                  fill={color}
                />
              </>
            ),
            n % 2 ? 360 / count / 2 : 0,
          )}
        </g>
      ))}
      <circle r="44" fill="#ffd23f" />
      {around(9, () => (
        <circle cy="-28" r="7" fill="#e08a12" />
      ))}
      {/* a ladybug on her way in */}
      <g transform="translate(-232 128) rotate(52)">
        <circle cy="-34" r="25" fill="#1b1b1f" />
        <ellipse rx="42" ry="46" fill="#1b1b1f" />
        <path d="M-4-44C-40-40-50 26-10 46zM4-44C40-40 50 26 10 46z" fill="#ff8a1f" />
        {[
          [-22, -12],
          [-18, 18],
          [22, -12],
          [18, 18],
        ].map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="8" fill="#1b1b1f" />
        ))}
      </g>
    </>
  );
}

export function DogBed() {
  return (
    <>
      {around(14, () => (
        <circle cy="-352" r="88" fill="#1c4f8f" />
      ))}
      <circle r="352" fill="#1c4f8f" />
      {around(14, () => (
        <>
          <circle cy="-350" r="76" fill="#2f74c4" />
          <path d="M-44-392a60 60 0 0144-22" fill="none" stroke="#7db4ee" strokeWidth="11" strokeLinecap="round" />
        </>
      ))}
      <circle r="304" fill="#1c4f8f" />
      <circle r="292" fill="#fbe9c8" />
      {/* curled up, nose on tail */}
      <path
        d="M36-232C180-226 262-110 250 24C238 164 120 252-26 244C-90 240-140 214-176 178L-60 60C-20-20-20-120 36-232z"
        fill="#c67f3e"
      />
      <path d="M-34 130C10 20 60-40 170-60C120 20 90 110 40 190z" fill="#a9662b" />
      <path d="M60-220C170-196 236-104 232 10C190-60 130-120 40-150z" fill="#d89552" />
      <path
        d="M196 110C176 214 70 268-52 252C-118 243-170 214-206 176"
        fill="none"
        stroke="#fff4dd"
        strokeWidth="54"
        strokeLinecap="round"
      />
      <path d="M224 40C212 170 110 254-20 254" fill="none" stroke="#c67f3e" strokeWidth="54" strokeLinecap="round" />
      {/* the head */}
      <g transform="translate(-92 -28) rotate(-16)">
        <path
          d="M-96-84C-20-150 96-120 118-30C134 40 84 92 10 100C-70 108-126 60-124-6C-123-40-116-64-96-84z"
          fill="#d89552"
        />
        <path d="M-124-6C-160 34-168 84-136 108C-100 134-40 118 10 100C-40 84-70 40-60-10z" fill="#fff4dd" />
        <path
          d="M4-128C70-146 160-110 172-20C178 40 150 78 116 74C92 70 104 20 78-20C60-50 20-70 4-128z"
          fill="#7a4218"
        />
        <path d="M-88-92C-120-150-170-160-188-128C-200-96-150-60-108-40z" fill="#7a4218" />
        <ellipse cx="-138" cy="74" rx="26" ry="21" fill="#2a1408" />
        <path d="M-6 6C10 26 34 26 48 8" fill="none" stroke="#2a1408" strokeWidth="11" strokeLinecap="round" />
        <path d="M-96-6C-90 12-76 18-62 12" fill="none" stroke="#2a1408" strokeWidth="11" strokeLinecap="round" />
        <path d="M-126 100C-100 116-78 112-58 98" fill="none" stroke="#2a1408" strokeWidth="8" strokeLinecap="round" />
      </g>
      <g fill="#fff4dd">
        <ellipse cx="-172" cy="158" rx="56" ry="34" transform="rotate(34 -172 158)" />
      </g>
      {/* a ball, for later */}
      <g transform="translate(-262 -300)">
        <circle r="62" fill="#b9e02f" />
        <path d="M-52-34C-20-14-14 30-40 48M52-34C20-14 14 30 40 48" fill="none" stroke="#fff" strokeWidth="9" />
      </g>
    </>
  );
}

export function Lens() {
  const edge = Array.from({ length: 7 }, (_, i) => point((360 / 7) * i, 118));
  return (
    <>
      <path d={loop(180, (at) => (Math.floor(at / 4) % 2 ? 440 : 430))} fill="#0b0b0e" />
      <circle r="416" fill="#24242b" />
      <circle r="352" fill="#0b0b0e" />
      <g fontSize="40" fill="#fffaf0" textAnchor="middle" style={{ fontFamily: "var(--figtree)", fontWeight: 700 }}>
        {["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"].map((stop, i) => (
          <text key={stop} y="-368" transform={`rotate(${i * 26 - 118})`} fill={stop === "2" ? "#ffb52e" : undefined}>
            {stop}
          </text>
        ))}
      </g>
      <circle r="340" fill="#24242b" />
      <circle r="318" fill="#0b0b0e" />
      <circle r="300" fill="#2c1d5a" />
      <circle r="262" fill="#173a78" />
      <circle r="226" fill="#0b0b0e" />
      {/* the blades that close */}
      <circle r="222" fill="#3d3d49" />
      {around(7, () => (
        <path d="M0-118L222-11" stroke="#0b0b0e" strokeWidth="7" />
      ))}
      <path d={`M${edge.map((p) => p.join(" ")).join("L")}z`} fill="#0f5fae" />
      <circle r="78" fill="#1c86d8" />
      <circle r="42" fill="#7fd0f7" />
      {/* a window in it */}
      <path d="M-222-122C-196-186-150-222-92-240L-66-168C-108-154-142-126-160-86z" fill="#fff" opacity=".85" />
      <path d="M176 150C156 190 126 214 88 230L72 196C98 184 120 164 134 134z" fill="#c9a6ff" opacity=".8" />
      <circle cx="-176" cy="96" r="21" fill="#ff8f6b" opacity=".85" />
      <circle cx="-132" cy="146" r="11" fill="#ffd27a" opacity=".85" />
      <circle cy="-434" r="13" fill="#ff4b36" />
    </>
  );
}
