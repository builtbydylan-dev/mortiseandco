import { around, loop } from "../rounds/kit";
import { Awning, Door, Front, lit } from "./kit";

/* Main Street. Most of these have what they sell on the roof, and a few are what they sell. */

export function Cafe() {
  return (
    <>
      <path d="M150 50V20M230 50V20" stroke="var(--roof)" strokeWidth="7" />
      <path
        d="M172-62c-12-16 12-24 0-42M206-62c-12-16 12-24 0-42"
        fill="none"
        stroke="var(--sky4, var(--wall))"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M240-30h8a19 19 0 010 38h-12" fill="none" stroke="var(--door)" strokeWidth="11" />
      <path d="M138-46h104v32a38 38 0 01-38 38h-28a38 38 0 01-38-38z" fill="var(--door)" />
      <path d="M138-34h104v12H138z" fill="var(--wall)" />
      <rect x="122" y="24" width="136" height="9" rx="4.5" fill="var(--roof)" />
      <path d="M20 66h316v154H20z" fill="var(--wall)" />
      <path d="M8 48h340v20H8z" fill="var(--roof)" />
      <path d="M20 68h316v9H20zM20 208h316v12H20z" fill="var(--shade)" />
      <path d="M46 106h44v14H46z" fill="var(--glass)" />
      <path d="M46 126h44v94H46z" fill="var(--door)" />
      <rect x="55" y="136" width="26" height="36" rx="3" fill="var(--glass)" />
      <circle cx="82" cy="184" r="3" fill="var(--wall)" />
      <path d="M116 110h200v76H116z" fill="var(--glass)" />
      <path d="M148 110v12M214 110v12M280 110v12" stroke="var(--roof)" strokeWidth="3" />
      <path d="M137 134a11 11 0 0122 0zM203 134a11 11 0 0122 0zM269 134a11 11 0 0122 0z" fill="var(--roof)" />
      <path
        d="M138 186v-18h-12v-5h36v5h-12v18zM204 186v-18h-12v-5h36v5h-12v18zM270 186v-18h-12v-5h36v5h-12v18z"
        fill="var(--roof)"
        opacity=".55"
      />
      <path d="M180 110h5v76h-5zM247 110h5v76h-5z" fill="var(--wall)" />
      <path
        d="M104 84h224v26a11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0 11.2 11.2 0 01-22.4 0z"
        fill="var(--wall)"
      />
      <path
        d="M104 84h22.4v26a11.2 11.2 0 01-22.4 0zM148.8 84h22.4v26a11.2 11.2 0 01-22.4 0zM193.6 84H216v26a11.2 11.2 0 01-22.4 0zM238.4 84h22.4v26a11.2 11.2 0 01-22.4 0zM283.2 84h22.4v26a11.2 11.2 0 01-22.4 0z"
        fill="var(--door)"
      />
      <path d="M112 188h208v14H112z" fill="var(--roof)" />
    </>
  );
}

export function PizzaPlace() {
  return (
    <Front
      roof={
        <>
          <path d="M160 30h60v20h-60z" fill="var(--roof)" />
          <path d="M190 48L86-84C150-116 230-116 294-84z" fill="var(--glass)" />
          <path d="M128-34v30a8 8 0 0016 0v-10M250-32v44a8 8 0 01-16 0v-24" fill="var(--glass)" />
          <circle cx="156" cy="-58" r="17" fill="var(--door)" />
          <circle cx="222" cy="-50" r="17" fill="var(--door)" />
          <circle cx="188" cy="-8" r="15" fill="var(--door)" />
          <path
            d="M188-74l12 8M244-78l-8 10M176-32l12 6M212-16l8-8"
            stroke="var(--h3, var(--roof))"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M78-80C146-120 234-120 302-80a13 13 0 01-13 22C228-92 152-92 91-58a13 13 0 01-13-22z"
            fill="var(--roof)"
          />
          <path d="M82-76C148-113 232-113 298-76" fill="none" stroke={lit} strokeWidth="7" strokeLinecap="round" />
        </>
      }
      inside={
        <path
          d="M130 186v-30h38v30zM196 160h40v6h-40zM204 150h24v6h-24zM262 186a22 22 0 0144 0z"
          fill="var(--roof)"
          opacity=".55"
        />
      }
    />
  );
}

export function CoffeeCup() {
  return (
    <>
      <path
        d="M150-124c-14-18 14-28 0-48M196-124c-14-18 14-28 0-48"
        fill="none"
        stroke="var(--sky4, var(--wall))"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M30-114h286l12 34H18z" fill="var(--roof)" />
      <rect x="-2" y="-84" width="350" height="26" rx="12" fill="var(--roof)" />
      <path d="M8-58h330l-28 278H36z" fill="var(--wall)" />
      <path d="M296-58h42l-28 278h-40z" fill="var(--shade)" />
      <path d="M18 2h314l-12 100H28z" fill="var(--door)" />
      <path d="M290 2h42l-12 100h-40z" fill="var(--roof)" opacity=".25" />
      <g transform="translate(166 52) rotate(24)">
        <ellipse rx="24" ry="36" fill="var(--glass)" />
        <path d="M2-36C-14-14 16 10-2 36" fill="none" stroke="var(--door)" strokeWidth="6" />
      </g>
      <Door />
      <path d="M126 140h136v52H126z" fill="var(--glass)" />
      <path d="M150 192v-30a12 12 0 0124 0v30z" fill="var(--roof)" />
      <circle cx="162" cy="150" r="10" fill="var(--roof)" />
      <path d="M206 176h20v16h-20zM234 170h14v22h-14z" fill="var(--roof)" opacity=".55" />
      <Awning x={118} y={114} w={152} stripes={7} drop={18} />
      <path d="M116 190h156v12H116z" fill="var(--roof)" />
      <path d="M36 210h276l-1 10H37z" fill="var(--shade)" />
    </>
  );
}

const hole = (r: number) => `M0${-r}a${r} ${r} 0 100 ${r * 2} ${r} ${r} 0 000${-r * 2}z`;

export function DonutShop() {
  const sprinkles = [
    [-52, -34, 20, "wall"],
    [-22, -60, 80, "glass"],
    [24, -58, 30, "wall"],
    [54, -30, 120, "roof"],
    [62, 6, 60, "glass"],
    [44, 42, 150, "wall"],
    [8, 58, 20, "glass"],
    [-34, 50, 100, "roof"],
    [-60, 10, 60, "glass"],
    [2, -46, 130, "roof"],
  ];
  return (
    <Front
      roof={
        <>
          <path d="M136 50V6M244 50V6" stroke="var(--roof)" strokeWidth="9" />
          <g transform="translate(190 -48)" fillRule="evenodd">
            <path d={loop(48, () => 96) + hole(27)} fill="var(--glass)" />
            <path d={loop(72, (at) => 83 + 5 * Math.sin((at * Math.PI) / 22.5)) + hole(35)} fill="var(--door)" />
            <path d="M-68-24A72 72 0 01-26-67" fill="none" stroke={lit} strokeWidth="7" strokeLinecap="round" />
            {sprinkles.map(([x, y, turn, color]) => (
              <rect
                key={`${x}`}
                x="-9"
                y="-3.5"
                width="18"
                height="7"
                rx="3.5"
                fill={color === "wall" ? lit : `var(--${color})`}
                transform={`translate(${x} ${y}) rotate(${turn})`}
              />
            ))}
          </g>
        </>
      }
      inside={
        <>
          <path d="M116 150h200v5H116z" fill="var(--wall)" />
          <path
            d="M126 150a11 11 0 0122 0zM152 150a11 11 0 0122 0zM194 150a11 11 0 0122 0zM220 150a11 11 0 0122 0zM262 150a22 16 0 0144 0zM128 186v-14h42v14zM196 186a22 18 0 0144 0zM262 186v-20h44v20z"
            fill="var(--roof)"
            opacity=".6"
          />
        </>
      }
    />
  );
}

export function BarrelBar() {
  return (
    <>
      {/* a full glass on top */}
      <path d="M238-70h16a20 20 0 0120 20v22a20 20 0 01-20 20h-16" fill="none" stroke={lit} strokeWidth="11" />
      <path d="M142-88h98l-6 104h-86z" fill={lit} />
      <path d="M152-74h78l-5 84h-68z" fill="var(--glass)" />
      <path
        d="M170-60l3 56M191-60v56M212-60l-3 56"
        stroke="var(--door)"
        strokeWidth="6"
        strokeLinecap="round"
        opacity=".6"
      />
      <path
        d="M138-74c-18-8-14-32 6-32 4-18 30-20 38-6 10-18 38-14 42 4 16-8 34 4 28 20-2 14-18 18-28 10-8 12-24 10-30 2-8 12-24 12-30 2-6 6-18 6-26 0z"
        fill={lit}
      />
      {/* and the place is a barrel */}
      <path d="M34 220C-12 160-12 72 34 12H322C368 72 368 160 322 220z" fill="var(--door)" />
      <path
        d="M20 36H336M8 66H348M2 98H354M2 130H354M8 164H348M20 194H336"
        stroke="var(--roof)"
        strokeWidth="3"
        opacity=".55"
      />
      <path
        d="M34 12h20C8 72 8 160 54 220H34C-12 160-12 72 34 12zM322 12h-20C348 72 348 160 302 220h20C368 160 368 72 322 12z"
        fill="var(--roof)"
      />
      <path
        d="M106 12h18C108 72 108 160 124 220h-18C90 160 90 72 106 12zM252 12h-18c16 60 16 148 0 208h18c16-60 16-148 0-208z"
        fill="var(--roof)"
      />
      <Door arched color="var(--roof)" />
      <circle cx="180" cy="112" r="46" fill="var(--roof)" />
      <circle cx="180" cy="112" r="38" fill="var(--glass)" />
      <path d="M180 74v76M142 112h76" stroke="var(--roof)" strokeWidth="5" />
      <circle cx="292" cy="112" r="24" fill="var(--roof)" />
      <circle cx="292" cy="112" r="18" fill="var(--glass)" />
    </>
  );
}

export function Salon() {
  return (
    <>
      <path d="M26 64h300v156H26z" fill="var(--wall)" />
      <path d="M12 68L46-24h260l34 92z" fill="var(--roof)" />
      <path d="M40-36h272v14H40z" fill="var(--door)" />
      <path d="M12 60h328v12H12z" fill="var(--door)" />
      <circle cx="112" cy="20" r="26" fill="var(--wall)" />
      <circle cx="112" cy="20" r="18" fill="var(--glass)" />
      <circle cx="240" cy="20" r="26" fill="var(--wall)" />
      <circle cx="240" cy="20" r="18" fill="var(--glass)" />
      <path d="M112 2v36M94 20h36M240 2v36M222 20h36" stroke="var(--wall)" strokeWidth="4" />
      <path d="M26 206h300v14H26z" fill="var(--shade)" />
      <path d="M46 220v-88a22 22 0 0144 0v88z" fill="var(--door)" />
      <ellipse cx="68" cy="152" rx="11" ry="19" fill="var(--glass)" />
      <circle cx="82" cy="184" r="3" fill="var(--wall)" />
      <rect x="104" y="124" width="14" height="60" rx="3" fill="#fff" />
      <path d="M104 140l14-12v10l-14 12zM104 164l14-12v10l-14 12z" fill="#d6303f" />
      <path d="M104 152l14-12v8l-14 12zM104 176l14-12v8l-14 12z" fill="#2c5aa0" />
      <path d="M102 118h18v8h-18zM102 182h18v8h-18z" fill="var(--roof)" />
      <path d="M142 108h164v82H142z" fill="var(--glass)" />
      <circle cx="184" cy="146" r="22" fill="var(--wall)" />
      <circle cx="184" cy="146" r="16" fill="var(--shade)" />
      <path
        d="M246 136a5 5 0 0110 0v22h24a5 5 0 010 10h-9v14h12v8h-32v-8h12v-14h-12a5 5 0 01-5-5z"
        fill="var(--roof)"
      />
      <path
        d="M132 88h184v22a11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0 11.5 11.5 0 01-23 0z"
        fill="var(--door)"
      />
      <path d="M138 192h172v12H138z" fill="var(--roof)" />
      <g transform="translate(362 0)">
        <path d="M-3 130h6v62h-6z" fill="var(--roof)" />
        <circle cy="118" r="17" fill="var(--h2, var(--roof))" />
        <circle cy="152" r="23" fill="var(--h2, var(--roof))" />
        <path d="M-17 188h34l-5 34h-24z" fill="var(--door)" />
      </g>
    </>
  );
}

export function BarberShop() {
  return (
    <>
      <path d="M34-84h208v304H34z" fill="var(--wall)" />
      <path d="M22-100h232v18H22z" fill="var(--roof)" />
      <path d="M60-154h156v56H60z" fill="var(--door)" />
      <path
        d="M138-122c-8-14-24-16-34-4-6 8-14 8-20 2 0 20 14 28 30 24 12-2 20-8 24-16 4 8 12 14 24 16 16 4 30-4 30-24-6 6-14 6-20-2-10-12-26-10-34 4z"
        fill={lit}
      />
      <path d="M34-62h208v8H34zM34 30h208v8H34z" fill="var(--shade)" />
      <path
        d="M58 10v-42a14 14 0 0128 0v42zM124 10v-42a14 14 0 0128 0v42zM190 10v-42a14 14 0 0128 0v42z"
        fill="var(--glass)"
      />
      <path d="M52 10h40v7H52zM118 10h40v7h-40zM184 10h40v7h-40z" fill="var(--roof)" />
      <path d="M34 48h208v172H34z" fill="var(--roof)" />
      <path d="M34 48h208v30H34z" fill="var(--door)" />
      <path d="M62 60h152v6H62z" fill={lit} />
      <Door />
      <path d="M108 96h118v92H108z" fill="var(--glass)" />
      <circle cx="136" cy="132" r="17" fill="var(--wall)" />
      <circle cx="136" cy="132" r="12" fill="var(--shade)" />
      <path
        d="M176 122a5 5 0 0110 0v22h24a5 5 0 010 10h-9v18h12v8h-32v-8h12v-18h-12a5 5 0 01-5-5z"
        fill="var(--roof)"
      />
      {/* the pole, as tall as the shop */}
      <clipPath id="first-look-pole">
        <path d="M276-92h48v270h-48z" />
      </clipPath>
      <path d="M242-20h40v10h-40zM242 110h40v10h-40z" fill="var(--roof)" />
      <path d="M276-92h48v270h-48z" fill="#fff" />
      <g clipPath="url(#first-look-pole)" strokeWidth="19">
        <path d="M264-60l72-52M264 32l72-52M264 124l72-52M264 216l72-52" stroke="#d6303f" />
        <path d="M264-14l72-52M264 78l72-52M264 170l72-52" stroke="#2c5aa0" />
      </g>
      <path d="M268-108h64v18h-64zM268 174h64v18h-64z" fill="var(--roof)" />
      <path d="M276-108a24 24 0 0148 0zM280 192h40l-8 20h-24z" fill="var(--glass)" />
    </>
  );
}

export function NailBar() {
  return (
    <Front
      roof={
        <g transform="rotate(-9 190 50)">
          <path d="M166-150h48l8 92h-64z" fill="var(--roof)" />
          <path d="M174-140h9l-3 78h-10z" fill={lit} opacity=".7" />
          <path d="M160-62h60v16h-60z" fill="var(--shade)" />
          <path d="M124-20a28 28 0 0128-28h76a28 28 0 0128 28v80H124z" fill="var(--door)" />
          <path d="M138-12a18 18 0 0116-20v80h-16z" fill={lit} opacity=".75" />
        </g>
      }
      inside={
        <>
          <path d="M116 146h200v4H116z" fill="var(--wall)" />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              d={`M${122 + i * 15} 146v-12h3v-8h4v8h3v12zM${122 + i * 15} 186v-14h3v-9h4v9h3v14z`}
              fill={["var(--door)", "var(--roof)", "var(--wall)"][i % 3]}
            />
          ))}
        </>
      }
    />
  );
}

export function ShoppingBag() {
  return (
    <>
      <path d="M112-26C112-140 240-140 240-26" fill="none" stroke="var(--roof)" strokeWidth="11" />
      <path d="M38-18l34-52 30 30 34-54 40 48 30-36 30 36 40-40 34 68z" fill={lit} />
      <path d="M102-40l34-54 14 74zM206-82l30 36-20 30z" fill="var(--shade)" />
      <path d="M24-24h306v244H24z" fill="var(--door)" />
      <path d="M296-24h34v244h-34z" fill="var(--roof)" opacity=".28" />
      <path d="M24-24h306v10H24z" fill="var(--roof)" opacity=".28" />
      <path d="M112-6C112-104 240-104 240-6" fill="none" stroke="var(--roof)" strokeWidth="11" />
      <circle cx="112" cy="-4" r="8" fill="var(--roof)" />
      <circle cx="240" cy="-4" r="8" fill="var(--roof)" />
      <circle cx="176" cy="48" r="38" fill={lit} />
      <path
        d="M168 34a8 8 0 1111 8v7l24 15a4 4 0 01-2 7h-50a4 4 0 01-2-7l24-15"
        fill="none"
        stroke="var(--door)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M46 106h44v14H46z" fill="var(--glass)" />
      <Door color="var(--roof)" />
      <path d="M112 110h172v80H112z" fill="var(--wall)" />
      <path d="M118 116h160v68H118z" fill="var(--glass)" />
      <path
        d="M140 126h20l8 14-4 6 10 38h-48l10-38-4-6zM206 184l-6-30 14-10h20l14 10-6 30zM214 144a10 10 0 0120 0"
        fill="var(--roof)"
      />
      <path d="M24 208h306v12H24z" fill="var(--roof)" opacity=".28" />
    </>
  );
}

export function FlowerHouse() {
  const stem = "var(--h3, var(--roof))";
  return (
    <>
      <g fill="none" stroke={stem} strokeWidth="9" strokeLinecap="round">
        <path d="M98 100C104 30 84 0 92-50M206 60C196 0 214-50 206-100M298 110C290 50 312 20 304-34" />
        <path d="M100 40C70 34 58 14 56-6M204-8C234-14 246-34 248-54M300 40C326 36 338 20 342 2" />
      </g>
      <path
        d="M50-96c14 6 22 14 26 24 4-14 10-24 18-32 8 8 14 18 18 32 4-10 12-18 26-24 6 40-10 66-44 66s-50-26-44-66z"
        fill="var(--door)"
      />
      <g transform="translate(206 -112)">
        {around(11, () => (
          <ellipse cy="-36" rx="11" ry="25" fill={lit} />
        ))}
        <circle r="19" fill="var(--glass)" />
      </g>
      <g transform="translate(304 -44)">
        {around(6, () => (
          <circle cy="-22" r="19" fill="var(--door)" />
        ))}
        <circle r="14" fill="var(--glass)" />
      </g>
      <path d="M18 112L178 24l160 88v108H18z" fill="var(--glass)" />
      <path
        d="M116 220c-6-34 6-44 18-56 10 14 18 28 12 56zM156 220c-2-26 10-60 26-66 14 14 22 44 16 66zM212 220c-8-24 4-42 20-50 14 12 20 32 14 50zM256 220c-4-36 10-60 26-70 16 16 26 40 20 70z"
        fill={stem}
        opacity=".7"
      />
      <g fill="none" stroke="var(--wall)" strokeWidth="7">
        <path d="M18 220V112L178 24l160 88v108M104 220V68M178 220V24M254 220V66M18 112h320" />
        <path d="M61 88v24M141 45v67M216 45v67M296 88v24" strokeWidth="4" />
      </g>
      <path d="M104 162h234" stroke="var(--wall)" strokeWidth="5" />
      <path d="M40 98h56v122H40z" fill="var(--wall)" />
      <Door />
      <path d="M8 208h30v12H8zM100 208h240v12H100z" fill="var(--roof)" />
    </>
  );
}

export function DogShop() {
  return (
    <>
      <Front
        roof={
          <>
            <path d="M120 60C104-60 140-104 190-104S276-60 260 60z" fill={lit} />
            <path d="M196-104c50 2 76 40 70 96-34 8-60-16-62-44-1-18-8-34-8-52z" fill="var(--door)" />
            <path
              d="M132-84C96-96 66-62 72-8C74 16 102 18 114-6C122-24 122-52 140-72zM248-84C284-96 314-62 308-8C306 16 278 18 266-6C258-24 258-52 240-72z"
              fill="var(--roof)"
            />
            <circle cx="162" cy="-38" r="9" fill="var(--roof)" />
            <circle cx="226" cy="-38" r="9" fill="var(--roof)" />
            <circle cx="165" cy="-41" r="3" fill="var(--wall)" />
            <circle cx="229" cy="-41" r="3" fill="var(--wall)" />
            <path d="M172-12c0-14 44-14 44 0 0 12-14 20-22 20s-22-8-22-20z" fill="var(--roof)" />
            <path
              d="M194 6v14M194 20c-8 12-26 12-34 2M194 20c8 12 26 12 34 2"
              fill="none"
              stroke="var(--roof)"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </>
        }
        inside={
          <path
            d="M132 174a9 9 0 119-13h36a9 9 0 119 13 9 9 0 11-9 13h-36a9 9 0 11-9-13zM262 186v-16c-4-10 2-22 14-22l8-8 4 9c8 4 12 12 10 22l4 15z"
            fill="var(--roof)"
            opacity=".7"
          />
        }
      />
      {/* paws over the edge */}
      <g fill={lit}>
        <rect x="98" y="26" width="52" height="46" rx="22" />
        <rect x="230" y="26" width="52" height="46" rx="22" />
      </g>
      <path d="M116 56v14M132 56v14M248 56v14M264 56v14" stroke="var(--roof)" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

export function CameraShop() {
  return (
    <>
      <path d="M138-52h90l18 46H120z" fill="var(--roof)" />
      <path d="M150-40h66l8 26h-82z" fill="var(--glass)" />
      <path d="M40-22h54v18H40z" fill="var(--door)" />
      <path d="M286-18h44v14h-44z" fill="var(--shade)" />
      <rect x="4" y="-8" width="352" height="60" rx="18" fill="var(--shade)" />
      <path d="M4 24h352v196H4z" fill="var(--roof)" />
      <path d="M4 24h352v10H4z" fill="var(--door)" />
      <path d="M4 206h352v14H4z" fill="var(--shade)" />
      <rect x="292" y="46" width="44" height="28" rx="5" fill="var(--glass)" />
      <circle cx="206" cy="122" r="86" fill="var(--shade)" />
      <circle cx="206" cy="122" r="74" fill="var(--roof)" />
      <circle cx="206" cy="122" r="60" fill="var(--door)" />
      <circle cx="206" cy="122" r="52" fill="var(--roof)" />
      <circle cx="206" cy="122" r="42" fill="var(--glass)" />
      <path d="M176 118a30 30 0 0124-26" fill="none" stroke="var(--wall)" strokeWidth="9" strokeLinecap="round" />
      <path d="M36 92h64v128H36z" fill="var(--shade)" />
      <Door />
    </>
  );
}

export function Shop() {
  return (
    <>
      <path d="M250 32h104v188H250z" fill="var(--shade)" />
      <path d="M244 20h116v14H244z" fill="var(--roof)" />
      <path d="M272 58h26v40h-26zM312 58h26v40h-26z" fill="var(--glass)" />
      <path d="M270 128h70v62h-70z" fill="var(--glass)" />
      <path d="M302 128h6v62h-6z" fill="var(--shade)" />
      <path d="M264 114h82v14h-82z" fill="var(--roof)" />
      <path d="M140-94v-66" stroke="var(--roof)" strokeWidth="6" strokeLinecap="round" />
      <path d="M143-158c18-10 32 10 56 0v32c-24 10-38-10-56 0z" fill="var(--door)" />
      <path d="M30-60h220v280H30z" fill="var(--wall)" />
      <path d="M92-96h96v22H92z" fill="var(--roof)" />
      <path d="M18-78h244v18H18z" fill="var(--roof)" />
      <path
        d="M34-60h12v9H34zM62-60h12v9H62zM90-60h12v9H90zM118-60h12v9h-12zM146-60h12v9h-12zM174-60h12v9h-12zM202-60h12v9h-12zM230-60h12v9h-12z"
        fill="var(--roof)"
      />
      <path
        d="M56 26v-44a16 16 0 0132 0v44zM124 26v-44a16 16 0 0132 0v44zM192 26v-44a16 16 0 0132 0v44z"
        fill="var(--glass)"
      />
      <path d="M50 26h44v7H50zM118 26h44v7h-44zM186 26h44v7h-44z" fill="var(--shade)" />
      <path d="M30 50h220v32H30z" fill="var(--door)" />
      <path d="M64 63h152v6H64z" fill="var(--wall)" />
      <path d="M46 102h44v118H46z" fill="var(--roof)" />
      <path d="M54 110h28v66H54z" fill="var(--glass)" />
      <path d="M108 102h126v86H108z" fill="var(--glass)" />
      <path d="M168 102h6v86h-6zM108 126h126v4H108z" fill="var(--wall)" />
      <path d="M102 192h138v12H102zM30 208h220v12H30z" fill="var(--shade)" />
    </>
  );
}
