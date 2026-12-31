import { dice } from "../scenes/kit";
import { around, loop, point, tidy } from "./kit";

/* Out of the workshop, the yard and the garage. */

export function ToolClock() {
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

export function SawBlade() {
  const teeth = Array.from({ length: 40 }, (_, i) => {
    const at = i * 9;
    return [point(at, 440), point(at + 2.4, 436), point(at + 4.6, 392), point(at + 7.4, 398)]
      .map((p) => p.join(" "))
      .join("L");
  });
  const blade = `M${teeth.join("L")}z`;
  return (
    <>
      <path d={blade} fill="#8c9ba5" />
      <path d={blade} fill="#cfd9de" transform="scale(.975)" />
      <clipPath id="first-look-blade">
        <circle r="384" />
      </clipPath>
      <g clipPath="url(#first-look-blade)">
        <path d="M0 0L-460-190V190zM0 0L460-190V190z" fill="#e6ecef" />
        <path d="M0 0L-190-460H190zM0 0L-190 460H190z" fill="#b6c3ca" />
      </g>
      {around(
        5,
        () => (
          <>
            <path d="M-8-402C6-366-14-334 2-300" fill="none" stroke="var(--back)" strokeWidth="11" />
            <circle cx="3" cy="-292" r="14" fill="var(--back)" />
          </>
        ),
        20,
      )}
      <circle r="164" fill="#1b1b1f" />
      <circle r="152" fill="#e8432e" />
      <circle r="132" fill="none" stroke="#ff8a63" strokeWidth="6" />
      {/* the arrow for which way it goes round */}
      <path d="M-92 18A94 94 0 0140-85" fill="none" stroke="#fff3da" strokeWidth="19" />
      <path d="M22-126L88-72L6-46z" fill="#fff3da" />
      <path d="M92-18A94 94 0 01-40 85" fill="none" stroke="#fff3da" strokeWidth="19" />
      <path d="M-22 126L-88 72L-6 46z" fill="#fff3da" />
      <path d="M0-42L36-21V21L0 42L-36 21V-21z" fill="#1b1b1f" />
      <circle r="17" fill="var(--back)" />
    </>
  );
}

export function Valve() {
  const drops: [number, number, number][] = [
    [-250, 300, 1],
    [-150, 372, 0.7],
    [-330, 214, 0.6],
  ];
  return (
    <>
      {/* the pipe it opens */}
      <path d="M-92-450H92V450H-92z" fill="#b8652f" />
      <path d="M-92-450h42V450h-42z" fill="#d98a4e" />
      <path d="M52-450h40V450H52z" fill="#8f4a1e" />
      <path d="M-126-330h252v72h-252zM-126 258h252v72h-252z" fill="#d98a4e" />
      <path d="M-126-290h252v32h-252zM-126 298h252v32h-252z" fill="#8f4a1e" />
      {/* the wheel */}
      <circle r="352" fill="none" stroke="#a01d13" strokeWidth="96" />
      <circle r="356" fill="none" stroke="#ea3f2c" strokeWidth="74" />
      <path d="M-322-150A356 356 0 01-60-351" fill="none" stroke="#ff8e78" strokeWidth="17" strokeLinecap="round" />
      {around(
        10,
        () => (
          <rect x="-26" y="-428" width="52" height="40" rx="16" fill="#ea3f2c" />
        ),
        18,
      )}
      {around(5, () => (
        <>
          <path d="M-34-60L-46-324H46L34-60z" fill="#a01d13" />
          <path d="M-26-60L-36-326H26L16-60z" fill="#ea3f2c" />
        </>
      ))}
      <circle r="122" fill="#a01d13" />
      <circle r="110" fill="#ea3f2c" />
      <path d="M0-70L61-35V35L0 70L-61 35V-35z" fill="#c9d4da" />
      <path d="M0-70L61-35L0 0L-61-35z" fill="#e8eef1" />
      <circle r="26" fill="#8fa0ab" />
      {drops.map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <path d="M0-86C36-30 52 0 52 26a52 52 0 01-104 0C-52 0-36-30 0-86z" fill="#9fe3f5" />
          <path d="M-26 28a28 28 0 0018 26" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

export function Meter() {
  const dials = [
    [-222, 40],
    [-111, 130],
    [0, 300],
    [111, 210],
    [222, 80],
  ];
  return (
    <>
      <circle r="440" fill="#26324a" />
      {around(
        4,
        () => (
          <circle cy="-414" r="13" fill="#8fa3b8" />
        ),
        45,
      )}
      <circle r="392" fill="#8fa3b8" />
      <circle r="374" fill="#dfeaf0" />
      <circle r="336" fill="#fffaf0" />
      <path d="M-208-240h416v88h-416z" fill="#26324a" />
      {[..."04827"].map((digit, i) => (
        <g key={i}>
          <rect x={-198 + i * 80} y="-230" width="72" height="68" rx="6" fill={i === 4 ? "#e8432e" : "#fffaf0"} />
          <text
            x={-162 + i * 80}
            y="-176"
            textAnchor="middle"
            fontSize="58"
            fill={i === 4 ? "#fffaf0" : "#26324a"}
            style={{ fontFamily: "var(--caprasimo)" }}
          >
            {digit}
          </text>
        </g>
      ))}
      {dials.map(([x, turn], i) => (
        <g key={x} transform={`translate(${x} ${Math.abs(i - 2) * -14 - 48})`}>
          <circle r="52" fill="#26324a" />
          <circle r="44" fill="#fffaf0" />
          {around(10, () => (
            <path d="M0-42v9" stroke="#26324a" strokeWidth="5" />
          ))}
          <path d="M-7 8L0-36L7 8z" fill="#e8432e" transform={`rotate(${turn})`} />
          <circle r="7" fill="#26324a" />
        </g>
      ))}
      {/* the disc that turns as long as something's on */}
      <g transform="translate(0 -92)">
        <path d="M-270 118h540v66h-540z" fill="#26324a" />
        <ellipse cy="150" rx="254" ry="21" fill="#b9c7d1" />
        <ellipse cy="146" rx="254" ry="19" fill="#eef4f7" />
        <path d="M-150 132l56-5v36l-56-4z" fill="#e8432e" />
      </g>
      <path d="M34 118L-62 232H-8L-30 322L66 200H10z" fill="#ffc21f" />
      <path
        d="M-330-120A352 352 0 01-90-340"
        fill="none"
        stroke="#fff"
        strokeWidth="30"
        strokeLinecap="round"
        opacity=".9"
      />
      <path
        d="M-46-349A352 352 0 01-8-352"
        fill="none"
        stroke="#fff"
        strokeWidth="30"
        strokeLinecap="round"
        opacity=".9"
      />
    </>
  );
}

export function Fan() {
  const blades = ["#1f6fd1", "#4fa8ee", "#a5dcf6", "#fff3d6", "#ffc65a", "#ff8f3f", "#e8432e"];
  return (
    <>
      <circle r="440" fill="#14264f" />
      <circle r="406" fill="#0d1a3a" />
      {around(
        7,
        (i) => (
          <>
            <path d="M-26-60C-150-150-190-300-90-382C10-420 74-330 34-60z" fill={blades[i]} />
            <path d="M-26-60C-104-150-122-270-60-350" fill="none" stroke="#0d1a3a" strokeWidth="7" opacity=".28" />
          </>
        ),
        -20,
      )}
      {/* the cage in front of it */}
      <g fill="none" stroke="#fff3da" strokeWidth="7">
        {[180, 256, 332, 402].map((r) => (
          <circle key={r} r={r} />
        ))}
        {around(20, () => (
          <path d="M0-120V-404" />
        ))}
      </g>
      <circle r="423" fill="none" stroke="#fff3da" strokeWidth="22" />
      <circle r="122" fill="#fff3da" />
      <circle r="102" fill="#14264f" />
      {/* cold on one side, warm on the other */}
      <path d="M0-78A78 78 0 000 78z" fill="#4fa8ee" />
      <path d="M0-78A78 78 0 010 78z" fill="#ff8f3f" />
      <circle r="17" fill="#fff3da" />
    </>
  );
}

export function Sprinkler() {
  const daisies = [
    [-318, 96],
    [-236, -232],
    [-96, 318],
    [210, 262],
    [150, -308],
    [-60, -262],
  ];
  return (
    <>
      <circle r="440" fill="#1f6b36" />
      {[424, 366, 308, 250, 192, 134].map((r, i) => (
        <circle key={r} r={r} fill={i % 2 ? "#6cc45c" : "#48a848"} />
      ))}
      {/* somebody mowing round and round */}
      <path d="M-395 0A395 395 0 01-250-306" fill="none" stroke="#2f8a3c" strokeWidth="58" />
      <g transform="rotate(-39) translate(0 -395)">
        <rect x="-52" y="-44" width="96" height="88" rx="20" fill="#e8432e" />
        <circle cx="-6" r="26" fill="#1b1b1f" />
        <circle cx="-6" r="13" fill="#ffc21f" />
        <path d="M-52-30h-88M-52 30h-88M-140-38v76" stroke="#1b1b1f" strokeWidth="11" strokeLinecap="round" />
        <rect x="30" y="-60" width="24" height="28" rx="7" fill="#1b1b1f" />
        <rect x="30" y="32" width="24" height="28" rx="7" fill="#1b1b1f" />
      </g>
      {daisies.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {around(7, () => (
            <ellipse cy="-19" rx="9" ry="15" fill="#fff" />
          ))}
          <circle r="10" fill="#ffc21f" />
        </g>
      ))}
      {/* the sprinkler */}
      <g fill="none" stroke="#d8f3ff" strokeWidth="15" strokeLinecap="round" strokeDasharray="30 25">
        {around(9, () => (
          <path d="M0-52C6-140 50-220 128-276" />
        ))}
      </g>
      {around(9, (i) => (
        <circle cx="146" cy="-290" r={i % 2 ? 11 : 16} fill="#d8f3ff" />
      ))}
      <circle r="58" fill="#14506e" />
      {around(3, () => (
        <rect x="-14" y="-88" width="28" height="80" rx="14" fill="#1f86b8" />
      ))}
      <circle r="38" fill="#1f86b8" />
      <circle r="17" fill="#d8f3ff" />
    </>
  );
}

export function Washer() {
  const roll = dice("suds");
  return (
    <>
      <circle r="440" fill="#9fb2c0" />
      <circle r="428" fill="#e9f0f4" />
      <path d="M-428 0A428 428 0 010-428v40A388 388 0 00-388 0z" fill="#fff" />
      <circle r="352" fill="#7e93a3" />
      <circle r="336" fill="#0f4c86" />
      <clipPath id="first-look-washer">
        <circle r="336" />
      </clipPath>
      <g clipPath="url(#first-look-washer)">
        <circle r="300" cy="70" fill="#1b6bb3" />
        {/* the laundry going round */}
        <path d="M-300 40C-240-130-70-170 30-90C-60-40-90 60-20 150C-130 230-300 190-300 40z" fill="#ff5d5d" />
        <path d="M-300 40C-262-70-180-128-96-132C-190-60-220 60-150 176C-240 160-300 120-300 40z" fill="#ff8484" />
        <path d="M30-90C160-150 300-60 300 70C240 20 130 20 80 90C60 20 60-40 30-90z" fill="#ffc83d" />
        <path d="M80 90C140 10 250 30 306 90C300 230 170 320 20 306C80 240 100 170 80 90z" fill="#fff6e4" />
        <path
          d="M-20 150C10 60 60 60 80 90C100 180 80 240 20 306C-60 310-150 290-190 226C-120 220-60 200-20 150z"
          fill="#27b59b"
        />
        <path d="M160 60l24 230M110 78l30 226M214 56l20 208" stroke="#e8432e" strokeWidth="11" />
        <circle r="17" cx="-190" cy="60" fill="#fff6e4" />
        <circle r="17" cx="-150" cy="130" fill="#fff6e4" />
        <circle r="17" cx="-118" cy="-20" fill="#fff6e4" />
        {/* suds */}
        {Array.from({ length: 34 }, (_, i) => (
          <circle
            key={i}
            cx={-320 + i * 19.5}
            cy={tidy(-222 - roll() * 60)}
            r={tidy(34 + roll() * 30)}
            fill={i % 3 ? "#fff" : "#dff1fb"}
          />
        ))}
        <path d="M-360-420h720v190h-720z" fill="#fff" />
        {[
          [-250, -120, 26],
          [-60, -148, 18],
          [120, -140, 30],
          [236, -104, 17],
          [30, 0, 22],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill="none" stroke="#dff1fb" strokeWidth="8" />
        ))}
      </g>
      <path
        d="M-276-60A284 284 0 01-120-256"
        fill="none"
        stroke="#fff"
        strokeWidth="24"
        strokeLinecap="round"
        opacity=".7"
      />
      <rect x="-446" y="-62" width="74" height="124" rx="26" fill="#ff5d5d" />
      <rect x="-430" y="-40" width="24" height="80" rx="12" fill="#ff9c9c" />
    </>
  );
}

export function Wheel() {
  return (
    <>
      <path d={loop(144, (at) => (Math.floor(at / 5) % 2 ? 440 : 422))} fill="#17171b" />
      <circle r="404" fill="#26262c" />
      <circle r="352" fill="#17171b" />
      <circle r="338" fill="none" stroke="#fff6dc" strokeWidth="24" />
      <circle r="318" fill="#17171b" />
      {/* the brake behind the spokes */}
      <circle r="262" fill="#8b98a1" />
      <circle r="150" fill="#5c6870" />
      <path d="M-250-94A268 268 0 01-132-232L-90-160A184 184 0 00-172-64z" fill="#ffc21f" />
      <circle r="304" fill="none" stroke="#d9e2e7" strokeWidth="34" />
      <path d="M-288-96A304 304 0 01-60-298" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      {around(5, () => (
        <>
          <path d="M-52-40L-74-300H74L52-40z" fill="#aebbc3" />
          <path d="M-40-40L-58-300H40L26-40z" fill="#e8eef1" />
          <path d="M-17-110L-24-262H24L17-110z" fill="#5c6870" />
        </>
      ))}
      <circle r="104" fill="#aebbc3" />
      <circle r="92" fill="#e8eef1" />
      {around(
        5,
        () => (
          <circle cy="-66" r="13" fill="#5c6870" />
        ),
        36,
      )}
      <circle r="38" fill="#17171b" />
      <circle r="26" fill="#ffc21f" />
    </>
  );
}
