import { Door, Front, lit } from "./kit";

/* Around town: a church and its people, a school, a theater, somewhere to stay. */

export function Church() {
  return (
    <>
      <path d="M66-112l34 92H32z" fill="var(--roof)" />
      <path d="M63-152h6v12h12v6H69v30h-6v-30H51v-6h12z" fill="var(--roof)" />
      <path d="M34-22h64v242H34z" fill="var(--wall)" />
      <path d="M84-22h14v242H84zM34-22h64v12H34z" fill="var(--shade)" />
      <path d="M54 30a12 12 0 0124 0v34H54z" fill="var(--glass)" />
      <path d="M98 86l112-60 112 60v134H98z" fill="var(--wall)" />
      <path d="M84 92L210 24l126 68-8 14L210 44 92 106z" fill="var(--roof)" />
      <circle cx="210" cy="86" r="14" fill="var(--glass)" />
      <path
        d="M136 134a13 13 0 0126 0v48h-26zM197 134a13 13 0 0126 0v48h-26zM258 134a13 13 0 0126 0v48h-26z"
        fill="var(--glass)"
      />
      <path d="M98 206h224v14H98z" fill="var(--shade)" />
      <path d="M46 220v-54a20 20 0 0140 0v54z" fill="var(--door)" />
      <path d="M65 146h2v74h-2z" fill="var(--roof)" />
    </>
  );
}

export function CampTent() {
  return (
    <>
      <path d="M68-34V-96M268-64v-40" stroke="var(--roof)" strokeWidth="6" strokeLinecap="round" />
      <path d="M71-96c16-8 26 8 46 0v26c-20 8-30-8-46 0z" fill="var(--glass)" />
      <path d="M68-34l200-28 96 270-176 12z" fill="var(--wall)" />
      <path d="M118-41l50-7 98 263-44 3zM218-55l50-7 96 270-44 3z" fill="var(--glass)" />
      <path d="M68-40L-60 220H196z" fill="var(--door)" />
      <path d="M68-40L-60 220h34L68 10l94 210h34z" fill="var(--roof)" opacity=".28" />
      <path d="M68 34L6 220h124z" fill="var(--glass)" />
      <path d="M68 34L6 220h30c20-50 32-110 32-186zM68 34l62 186h-30C80 170 68 110 68 34z" fill={lit} />
      <path d="M56 150a12 12 0 0124 0v6H56zM50 220v-46a18 18 0 0136 0v46z" fill="var(--roof)" />
      <path d="M-60 220l-26 0M364 208l26 12" stroke="var(--roof)" strokeWidth="5" />
      {/* lights from pole to pole */}
      <path d="M268-90Q330-20 400-60" fill="none" stroke="var(--roof)" strokeWidth="3" />
      <path d="M400-70V220" stroke="var(--roof)" strokeWidth="6" />
      {[
        [290, -68],
        [312, -53],
        [336, -46],
        [360, -47],
        [383, -53],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y + 8} r="7" fill="var(--glass)" />
      ))}
    </>
  );
}

/** A hand in the air, palm out, on a long arm. */
const hand =
  "M-20 130V34C-28 26-34 14-38 2L-54-22a9 9 0 0114-11l18 20V-64a8 8 0 0116 0v40h3v-54a8 8 0 0116 0v54h3v-46a8 8 0 0116 0v48h3v-28a7 7 0 0114 0V8c0 14-5 22-12 30V130z";

export function CommunityHall() {
  return (
    <Front
      roof={
        <>
          <path d={hand} fill="var(--roof)" transform="translate(66 0) rotate(-12) scale(.86)" />
          <path d={hand} fill="var(--h2, var(--shade))" transform="translate(312 4) rotate(12) scale(-.86 .86)" />
          <path d={hand} fill="var(--glass)" transform="translate(130 -20) rotate(-5)" />
          <path d={hand} fill={lit} transform="translate(250 -20) rotate(5) scale(-1 1)" />
          <path d={hand} fill="var(--door)" transform="translate(190 -34)" />
          <path
            d="M190 18c-26-16-38-30-34-44 4-16 26-18 34-2 8-16 30-14 34 2 4 14-8 28-34 44z"
            fill={lit}
            transform="translate(0 28) scale(1)"
          />
        </>
      }
      inside={
        <path
          d="M130 186v-22a10 10 0 0120 0v22zM156 186v-22a10 10 0 0120 0v22zM196 186v-22a10 10 0 0120 0v22zM222 186v-22a10 10 0 0120 0v22zM262 186v-22a10 10 0 0120 0v22zM288 186v-22a10 10 0 0120 0v22zM132 146a8 8 0 1116 0 8 8 0 11-16 0M158 146a8 8 0 1116 0 8 8 0 11-16 0M198 146a8 8 0 1116 0 8 8 0 11-16 0M224 146a8 8 0 1116 0 8 8 0 11-16 0M264 146a8 8 0 1116 0 8 8 0 11-16 0M290 146a8 8 0 1116 0 8 8 0 11-16 0"
          fill="var(--roof)"
          opacity=".6"
        />
      }
    />
  );
}

export function Schoolhouse() {
  return (
    <>
      <path d="M160 90h172v130H160z" fill="var(--wall)" />
      <path d="M146 62h178l18 34H146z" fill="var(--roof)" />
      <path d="M184 118h34v48h-34zM234 118h34v48h-34zM284 118h34v48h-34z" fill="var(--glass)" />
      <path
        d="M201 118v48M251 118v48M301 118v48M184 142h34M234 142h34M284 142h34"
        stroke="var(--wall)"
        strokeWidth="4"
      />
      <path d="M-24 220V72L68 4l92 68v148z" fill="var(--door)" />
      <path d="M-42 78L68-14l110 92-11 13L68 10-31 91z" fill="var(--roof)" />
      {/* the bell */}
      <path d="M42-50h52v46H42z" fill={lit} />
      <path d="M50-8v-22a18 18 0 0136 0v22z" fill="var(--roof)" />
      <path d="M58-10c4-4 2-20 10-20s6 16 10 20z" fill="var(--glass)" />
      <path d="M30-46L68-84l38 38z" fill="var(--roof)" />
      <path d="M68-84v-60" stroke="var(--roof)" strokeWidth="5" />
      <path d="M70-144c16-8 28 8 48 0v28c-20 8-32-8-48 0z" fill="var(--glass)" />
      <circle cx="68" cy="58" r="22" fill={lit} />
      <path d="M68 44v14l10 7" fill="none" stroke="var(--roof)" strokeWidth="5" strokeLinecap="round" />
      <path d="M36 98h64v122H36z" fill={lit} />
      <Door color="var(--roof)" />
      <path d="M-4 124h28v46H-4zM112 124h28v46h-28z" fill="var(--glass)" />
      <path d="M-24 208h60v12h-60zM100 208h232v12H100z" fill="var(--shade)" />
      {/* somebody left a pencil */}
      <path d="M346 220V-60h40v280z" fill="var(--glass)" />
      <path d="M346 220V-60h12v280z" fill={lit} opacity=".5" />
      <path d="M374 220V-60h12v280z" fill="var(--roof)" opacity=".2" />
      <path d="M346-60l20-56 20 56z" fill={lit} />
      <path d="M358-95l8-21 8 21z" fill="var(--roof)" />
      <path d="M346 186h40v14h-40z" fill="var(--shade)" />
      <path d="M346 200h40v20h-40z" fill="var(--door)" />
    </>
  );
}

export function LiftingHall() {
  return (
    <>
      <path d="M36-38h288v14H36z" fill="var(--roof)" />
      <g fill="var(--roof)">
        <rect x="60" y="-88" width="26" height="114" rx="8" />
        <rect x="274" y="-88" width="26" height="114" rx="8" />
      </g>
      <g fill="var(--door)">
        <rect x="88" y="-106" width="34" height="150" rx="10" />
        <rect x="238" y="-106" width="34" height="150" rx="10" />
      </g>
      <path d="M96-92v104M246-92v104" stroke={lit} strokeWidth="6" strokeLinecap="round" opacity=".6" />
      <path d="M4 104C44 0 316 0 356 104z" fill="var(--roof)" />
      <path d="M40 104C76 28 284 28 320 104z" fill="var(--shade)" />
      <path d="M124 104V62M180 104V48M236 104V62M70 104V84M290 104V84" stroke="var(--roof)" strokeWidth="5" />
      <path d="M16 104h328v116H16z" fill="var(--wall)" />
      <path d="M4 98h352v12H4z" fill="var(--door)" />
      <Door />
      <path d="M116 126h204v70H116z" fill="var(--glass)" />
      <path
        d="M132 196v-20h8v20zM170 196v-20h8v20zM128 170h54v7h-54zM150 160a8 8 0 1116 0 8 8 0 11-16 0M210 146h50v5h-50zM204 138h8v21h-8zM258 138h8v21h-8zM228 196l4-30-6-14 6-2 5 10 5-10 6 2-6 14 4 30h-7l-2-20-2 20zM232 140a6 6 0 1112 0 6 6 0 11-12 0M284 196v-34h22v34z"
        fill="var(--roof)"
        opacity=".75"
      />
      <path d="M116 194h204v10H116zM16 210h328v10H16z" fill="var(--shade)" />
    </>
  );
}

export function ToothOffice() {
  return (
    <Front
      roof={
        <>
          <path
            d="M118-70C110-130 156-140 190-120C224-140 270-130 262-70C258-32 244-16 240 26C238 54 214 56 211 30C209 8 203-8 190-8S171 8 169 30C166 56 142 54 140 26C136-16 122-32 118-70z"
            fill={lit}
          />
          <path d="M136-78c-2-24 10-36 26-36" fill="none" stroke="var(--glass)" strokeWidth="8" strokeLinecap="round" />
          <circle cx="170" cy="-76" r="7" fill="var(--roof)" />
          <circle cx="212" cy="-76" r="7" fill="var(--roof)" />
          <path d="M168-54c10 16 36 16 46 0" fill="none" stroke="var(--roof)" strokeWidth="7" strokeLinecap="round" />
          {/* and a brush to go with it */}
          <path d="M306 54L276-96" stroke="var(--door)" strokeWidth="17" strokeLinecap="round" />
          <path d="M246-128l26-5 11 54-26 5z" fill="var(--glass)" />
          <path d="M272-134l14-3 11 55-14 3z" fill="var(--door)" />
        </>
      }
      inside={
        <path
          d="M136 186v-10l-8-34h9l8 26h26v7h-10v11zM210 186v-32h28v32zM216 150v-14h16v14zM272 186c-6-20 0-40 12-44 14 8 18 26 12 44z"
          fill="var(--roof)"
          opacity=".65"
        />
      }
    />
  );
}

export function Clinic() {
  return (
    <>
      <path
        d="M196 46C116-6 78-44 86-88C94-132 160-142 196-88C232-142 298-132 306-88C314-44 276-6 196 46z"
        fill="var(--door)"
      />
      <path d="M108-82c0-18 14-30 30-30" fill="none" stroke={lit} strokeWidth="10" strokeLinecap="round" />
      <path
        d="M104-50h44l16-34 24 64 20-46 10 16h72"
        fill="none"
        stroke={lit}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22 70h320v150H22z" fill="var(--wall)" />
      <path d="M-4 44h198l26 24H-4z" fill="var(--roof)" />
      <path d="M194 52h166v18H194z" fill="var(--roof)" />
      <path d="M8 68h8v152H8zM116 68h8v152h-8z" fill="var(--roof)" />
      <path d="M22 206h320v14H22z" fill="var(--shade)" />
      <Door />
      <path d="M140 96h188v90H140z" fill="var(--glass)" />
      <path d="M200 96h6v90h-6zM262 96h6v90h-6z" fill="var(--wall)" />
      <path
        d="M150 186v-24h30v-14h8v38zM222 186v-40a9 9 0 0118 0v40zM218 140a13 13 0 1126 0 13 13 0 11-26 0M284 186v-20h28v20zM290 166c-6-14 0-24 8-28 8 4 14 14 8 28z"
        fill="var(--roof)"
        opacity=".6"
      />
      <path d="M136 186h196v10H136z" fill="var(--roof)" />
      <g transform="translate(374 0)">
        <path d="M-4 150h8v70h-8z" fill="var(--roof)" />
        <circle cy="130" r="30" fill="var(--h2, var(--roof))" />
        <circle cx="-12" cy="112" r="20" fill="var(--h2, var(--roof))" />
      </g>
    </>
  );
}

export function Theater() {
  const bulbs = (from: number, to: number, y: number, step = 17) =>
    Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => (
      <circle key={`${y} ${i}`} cx={from + i * step} cy={y} r="4.5" />
    ));
  return (
    <>
      <path d="M26-20h308v240H26z" fill="var(--wall)" />
      <path d="M14-34h332v18H14z" fill="var(--roof)" />
      <path d="M44-52h60v20H44zM256-52h60v20h-60z" fill="var(--door)" />
      <path d="M52 60V10a14 14 0 0128 0v50zM280 60V10a14 14 0 0128 0v50z" fill="var(--glass)" />
      {/* the sign you can see from the highway */}
      <path d="M150-176h60l10 16V84h-80v-244z" fill="var(--door)" />
      <path d="M156-164h48l4 8V72h-56v-228z" fill="none" stroke="var(--roof)" strokeWidth="3" />
      <g fill="var(--glass)">
        {[-140, -116, -92, -68, -44, -20, 4, 28].flatMap((y) => [
          <circle key={`a${y}`} cx="147" cy={y} r="4" />,
          <circle key={`b${y}`} cx="213" cy={y} r="4" />,
        ])}
      </g>
      <g transform="translate(180 -122)" fill={lit}>
        <path d="M-17-20c10 6 24 6 34 0 4 26-4 42-17 48-13-6-21-22-17-48z" />
      </g>
      <path
        d="M171-128h6M183-128h6M173-114c4 6 10 6 14 0"
        fill="none"
        stroke="var(--door)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g fill={lit} fontSize="36" textAnchor="middle" style={{ fontFamily: "var(--caprasimo)" }}>
        {[..."SHOW"].map((letter, i) => (
          <text key={letter} x="180" y={-44 + i * 34}>
            {letter}
          </text>
        ))}
      </g>
      {/* the marquee */}
      <path d="M2 74h356l-18 48H20z" fill="var(--roof)" />
      <path d="M22 84h316l-9 28H31z" fill={lit} />
      <path d="M58 92h96v5H58zM76 102h60v4H76zM206 92h96v5h-96zM224 102h60v4h-60z" fill="var(--roof)" />
      <g fill="var(--glass)">{bulbs(12, 350, 78)}</g>
      <path d="M26 122h308v98H26z" fill="var(--shade)" />
      <Door />
      <path d="M108 134h42v86h-42zM154 134h42v86h-42zM280 134h42v86h-42z" fill="var(--door)" />
      <path d="M115 142h28v50h-28zM161 142h28v50h-28zM287 142h28v50h-28z" fill="var(--glass)" />
      <path d="M212 220v-70a24 24 0 0148 0v70z" fill="var(--roof)" />
      <path d="M220 184v-32a16 16 0 0132 0v32z" fill="var(--glass)" />
      <path d="M208 184h56v7h-56z" fill={lit} />
    </>
  );
}

export function Lodge() {
  return (
    <>
      <path d="M276 60v-166h50v200z" fill="var(--shade)" />
      <path d="M270-114h62v14h-62z" fill="var(--roof)" />
      <path
        d="M280-84h18v10h-18zM304-64h18v10h-18zM282-44h16v10h-16zM302-24h18v10h-18z"
        fill="var(--roof)"
        opacity=".4"
      />
      <path
        d="M300-126c-14-18 16-26 2-46M320-130c-10-12 10-18 0-32"
        fill="none"
        stroke="var(--sky4, var(--wall))"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M18 96L178-36l160 132v124H18z" fill="var(--wall)" />
      <path
        d="M18 112h320M18 132h320M18 152h320M18 172h320M18 192h320M42 92h272M66 72h224M90 52h176M114 32h128M138 12h80"
        stroke="var(--shade)"
        strokeWidth="5"
      />
      <path d="M-12 108L178-50l190 158-13 16L178-22 1 124z" fill="var(--door)" />
      <path d="M150 62V26a28 28 0 0156 0v36z" fill="var(--glass)" />
      <path d="M175-2h6v64h-6zM150 30h56v5h-56z" fill="var(--wall)" />
      <path d="M142 62h72v9h-72z" fill="var(--roof)" />
      <Door arched />
      <path d="M118 128h78v56h-78zM224 128h78v56h-78z" fill="var(--glass)" />
      <path d="M154 128h6v56h-6zM260 128h6v56h-6z" fill="var(--wall)" />
      <path d="M106 124h12v64h-12zM196 124h12v64h-12zM212 124h12v64h-12zM302 124h12v64h-12z" fill="var(--door)" />
      <path d="M6 206h344v14H6z" fill="var(--roof)" />
      {/* firewood */}
      {[
        [354, 208],
        [376, 208],
        [398, 208],
        [365, 190],
        [387, 190],
      ].map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <circle cx={x} cy={y} r="12" fill="var(--roof)" />
          <circle cx={x} cy={y} r="8" fill="var(--glass)" />
        </g>
      ))}
      <g transform="translate(412 74) scale(.84)">
        <path d="M-3-6h6v160h-6z" fill="var(--roof)" />
        <circle r="27" fill="var(--roof)" cy="-22" />
        <path d="M8-42a22 22 0 100 40 26 26 0 010-40z" fill="var(--glass)" />
      </g>
    </>
  );
}

export function DreamHouse() {
  return (
    <>
      {/* the tower */}
      <path d="M284-150v-28" stroke="var(--roof)" strokeWidth="5" />
      <path d="M284-152l52 98H232z" fill="var(--door)" />
      <path d="M242-56h84v276h-84z" fill="var(--wall)" />
      <path d="M232-60h104v12H232zM238 26h92v10h-92z" fill="var(--roof)" />
      <path
        d="M256-28h22v40h-22zM290-28h22v40h-22zM256 60h22v44h-22zM290 60h22v44h-22zM256 136h22v44h-22zM290 136h22v44h-22z"
        fill="var(--glass)"
      />
      {/* the house */}
      <path d="M56-104h30v110H56z" fill="var(--shade)" />
      <path d="M52-108h38v10H52z" fill="var(--roof)" />
      <path d="M22 220V20L128-62 234 20v200z" fill="var(--wall)" />
      <path d="M4 26L128-76l118 102-10 12L128-54 14 38z" fill="var(--door)" />
      <path d="M104-4a24 24 0 0148 0v24h-48z" fill="var(--glass)" />
      <path d="M125-28h6v48h-6z" fill="var(--wall)" />
      <path d="M46 46h40v44H46zM108 46h40v44h-40zM170 46h40v44h-40z" fill="var(--glass)" />
      <path
        d="M36 46h9v44h-9zM87 46h9v44h-9zM98 46h9v44h-9zM149 46h9v44h-9zM160 46h9v44h-9zM211 46h9v44h-9z"
        fill="var(--roof)"
      />
      {/* the porch */}
      <path d="M22 118h212v102H22z" fill="var(--shade)" />
      <path d="M10 104h236l12 16H-2z" fill="var(--roof)" />
      <Door />
      <path d="M118 134h92v50h-92z" fill="var(--glass)" />
      <path d="M161 134h6v50h-6z" fill="var(--wall)" />
      <path d="M14 120h9v100h-9zM102 120h8v100h-8zM224 120h9v100h-9z" fill="var(--wall)" />
      <path
        d="M110 184h114v6H110zM120 190h4v22h-4zM138 190h4v22h-4zM156 190h4v22h-4zM174 190h4v22h-4zM192 190h4v22h-4zM210 190h4v22h-4z"
        fill="var(--wall)"
      />
      <path d="M10 210h330v10H10z" fill="var(--roof)" />
      {/* sold! */}
      <path d="M356 220v-112h62" fill="none" stroke={lit} strokeWidth="8" />
      <path d="M370 122h50v40h-50z" fill="var(--door)" />
      <path d="M378 134h34v5h-34zM384 146h22v5h-22z" fill={lit} />
    </>
  );
}

export function Courthouse() {
  return (
    <>
      <path d="M180-104v-60" stroke="var(--roof)" strokeWidth="5" />
      <path d="M182-164c18-8 28 8 50 0v28c-22 8-32-8-50 0z" fill="var(--door)" />
      <path d="M118-44a62 62 0 01124 0z" fill="var(--door)" />
      <path d="M168-104h24v14h-24zM104-48h152v24H104z" fill="var(--shade)" />
      <path d="M124-40h16v16h-16zM154-40h16v16h-16zM184-40h16v16h-16zM214-40h16v16h-16z" fill="var(--glass)" />
      <path d="M-12 44L180-40 372 44z" fill="var(--wall)" />
      <path d="M-20 42L180-46 380 42l-6 12L180-30-14 54z" fill="var(--roof)" />
      <circle cx="180" cy="14" r="20" fill="var(--glass)" />
      <path d="M180 2v14l8 6" fill="none" stroke="var(--roof)" strokeWidth="4" strokeLinecap="round" />
      <path d="M-12 50h384v22H-12z" fill="var(--wall)" />
      <path d="M-4 72h368v8H-4z" fill="var(--shade)" />
      <path d="M4 80h352v124H4z" fill="var(--roof)" />
      <Door />
      <path d="M126 112h32v64h-32zM202 112h32v64h-32zM278 112h32v64h-32z" fill="var(--glass)" />
      {[8, 98, 172, 246, 324].map((x) => (
        <g key={x}>
          <path d={`M${x} 88h28v112h-28z`} fill="var(--wall)" />
          <path d={`M${x + 18} 88h10v112h-10z`} fill="var(--shade)" />
          <path d={`M${x - 5} 80h38v9h-38zM${x - 5} 196h38v9h-38z`} fill="var(--wall)" />
        </g>
      ))}
      <path d="M-4 204h368v8H-4z" fill="var(--shade)" />
      <path d="M-14 212h388v8H-14z" fill="var(--wall)" />
    </>
  );
}
