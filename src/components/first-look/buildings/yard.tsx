import { around } from "../rounds/kit";
import { Door, Front, lit, water } from "./kit";

/* The trades, and a barn. */

export function Workshop() {
  return (
    <>
      <path d="M178 6v-86" stroke="var(--roof)" strokeWidth="6" />
      <path d="M138-72h84v14h-84z" fill="var(--door)" />
      <path d="M144-65a21 21 0 01-39 11l17-3v-16l-17-3a21 21 0 0139 11z" fill="var(--door)" />
      <path d="M233-83a18 18 0 110 36 18 18 0 010-36zm0 11a7 7 0 100 14 7 7 0 000-14z" fill="var(--door)" />
      <path d="M26 100L178 18l152 82v120H26z" fill="var(--wall)" />
      <path d="M8 96L178 4l170 92-9 15L178 25 17 111z" fill="var(--roof)" />
      <circle cx="178" cy="70" r="16" fill="var(--glass)" />
      <path d="M26 206h304v14H26z" fill="var(--shade)" />
      <path d="M46 130h44v90H46z" fill="var(--door)" />
      <path d="M55 140h26v28H55z" fill="var(--glass)" />
      <circle cx="82" cy="182" r="3" fill="var(--wall)" />
      <path d="M116 116h192v104H116z" fill="var(--roof)" />
      <path d="M116 116h192v32H116z" fill="var(--shade)" />
      <path d="M116 126h192M116 137h192M116 148h192" stroke="var(--roof)" strokeWidth="2" />
      <path d="M130 220v-34h58v34h-8v-24h-42v24z" fill="var(--glass)" opacity=".8" />
      <path
        d="M140 160v14M152 158v16M164 162v12M176 158v16"
        stroke="var(--glass)"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".8"
      />
      <g transform="translate(212 138)">
        <path d="M8-6h104M8-14h104M20-14v8M38-14v8M56-14v8M74-14v8M92-14v8" stroke="var(--roof)" strokeWidth="4" />
        <path d="M0 70V10A10 10 0 0110 0h96a10 10 0 016 2l34 32 20 5a10 10 0 018 10v21z" fill="var(--door)" />
        <path d="M112 9l28 26h-28z" fill="var(--glass)" />
        <path d="M0 44h104v8H0z" fill="var(--wall)" />
        <path d="M166 50h8v9h-8z" fill="var(--glass)" />
        <circle cx="38" cy="70" r="17" fill="var(--roof)" />
        <circle cx="136" cy="70" r="17" fill="var(--roof)" />
        <circle cx="38" cy="70" r="7" fill="var(--shade)" />
        <circle cx="136" cy="70" r="7" fill="var(--shade)" />
      </g>
    </>
  );
}

export function Barn() {
  return (
    <>
      <path d="M326-6a27 27 0 0154 0z" fill="var(--roof)" />
      <path d="M326-6h54v226h-54z" fill="var(--wall)" />
      <path d="M326 34h54v8h-54zM326 84h54v8h-54zM326 134h54v8h-54zM326 184h54v8h-54z" fill="var(--shade)" />
      <path d="M168 90h152v130H168z" fill="var(--door)" />
      <path d="M168 90h152v130H168z" fill="var(--roof)" opacity=".28" />
      <path d="M68-26h196l30 56 30 66H172L142 28z" fill="var(--roof)" />
      <path d="M194 120h32v34h-32zM250 120h32v34h-32z" fill="var(--glass)" stroke="var(--wall)" strokeWidth="5" />
      <path d="M-34 220V92L-6 30L68-20L142 30L170 92v128z" fill="var(--door)" />
      <path
        d="M-42 96L-12 26L68-28L148 26L178 96"
        fill="none"
        stroke="var(--wall)"
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <path d="M68-28v-34" stroke="var(--roof)" strokeWidth="5" />
      <path
        d="M46-56h44M84-64l12 8-12 8zM60-62c-2-14 8-20 14-14 6-2 10 4 6 10-2 6-16 8-20 4z"
        fill="var(--roof)"
        stroke="var(--roof)"
        strokeWidth="4"
      />
      <path d="M46 34h44v44H46z" fill="var(--glass)" stroke="var(--wall)" strokeWidth="6" />
      <path d="M20 112h96v108H20z" fill="var(--wall)" />
      <path d="M28 120h37v100H28zM71 120h37v100H71z" fill="var(--door)" />
      <path d="M28 120l37 50-37 50M108 120l-37 50 37 50" fill="none" stroke="var(--wall)" strokeWidth="6" />
      <path d="M190 220v-26a13 13 0 0126 0v26z" fill="var(--glass)" />
    </>
  );
}

export function BuildingSite() {
  return (
    <>
      {/* the crane */}
      <g stroke="var(--door)" fill="none">
        <path d="M330 220V-150M356 220V-150" strokeWidth="6" />
        <path d="M330 200l26-34-26-34 26-34-26-34 26-34-26-34 26-34-26-34 26-34-26-34" strokeWidth="4" />
        <path d="M388-128H20M343-168L20-146M343-168L388-128M20-146v18" strokeWidth="6" />
        <path d="M300-128l-20-21-20 21-20-20-20 20-20-19-20 19-20-18-20 18-20-16-20 16-20-16-20 16" strokeWidth="4" />
      </g>
      <path d="M322-150h42v30h-42z" fill="var(--door)" />
      <path d="M368-130h30v34h-30z" fill="var(--roof)" />
      <path d="M150-128v44M150-84L84-34M150-84l66 50" stroke="var(--roof)" strokeWidth="3" fill="none" />
      {/* the last truss on its way down */}
      <path
        d="M62 14L150-42l88 56zM150-42v56M106-14v28M194-14v28"
        fill="none"
        stroke="var(--glass)"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      {/* one half's done, the other half's still sticks */}
      <path d="M20 90h140v130H20z" fill="var(--wall)" />
      <path d="M20 208h140v12H20z" fill="var(--shade)" />
      <path d="M112 128h32v42h-32z" fill="var(--glass)" />
      <g fill="none" stroke="var(--glass)" strokeWidth="8">
        <path d="M164 220V92M194 220V92M224 220V92M254 220V92M284 220V92M308 220V92M160 216h152M160 94h152" />
        <path d="M166 214l56-116" strokeWidth="6" />
      </g>
      <path d="M8 80h308v14H8z" fill="var(--roof)" />
      <Door />
    </>
  );
}

export function FaucetShop() {
  return (
    <Front
      plain
      roof={
        <>
          <path
            d="M256 50V-30a34 34 0 00-34-34h-76a28 28 0 00-28 28v14"
            fill="none"
            stroke="var(--glass)"
            strokeWidth="44"
          />
          <path
            d="M242 40V-28a22 22 0 00-22-22h-74a16 16 0 00-14 14"
            fill="none"
            stroke={lit}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path d="M224 26h64v26h-64zM90-32h56v16H90z" fill="var(--roof)" />
          <path d="M194-86v-34" stroke="var(--glass)" strokeWidth="17" />
          <path d="M142-124h104" stroke="var(--door)" strokeWidth="23" strokeLinecap="round" />
          <circle cx="194" cy="-124" r="15" fill="var(--roof)" />
          <path d="M118-6C136 20 140 28 140 36a22 14 0 01-44 0C96 28 100 20 118-6z" fill={water} />
        </>
      }
      inside={
        <g fill="none" stroke="var(--roof)" strokeWidth="9" opacity=".7">
          <path d="M116 128h40v30h44M200 186v-46h40M262 110v44h54M262 172h54" />
        </g>
      }
    />
  );
}

export function BulbShop() {
  return (
    <Front
      plain
      roof={
        <>
          <g stroke="var(--glass)" strokeWidth="9" strokeLinecap="round">
            <path d="M92-96L64-108M94-46L62-38M288-96l28-12M286-46l32 8M132-152l-18-24M248-152l18-24" />
          </g>
          <path
            d="M190-160a74 74 0 0144 134c-11 9-14 18-14 30h-60c0-12-3-21-14-30a74 74 0 0144-134z"
            fill="var(--glass)"
          />
          <path
            d="M172 2l-12-62 16 14 14-18 14 18 16-14-12 62"
            fill="none"
            stroke="var(--door)"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M144-112a50 50 0 0132-26" fill="none" stroke={lit} strokeWidth="10" strokeLinecap="round" />
          <path d="M158 6h64v13h-64zM162 34h56v14h-56z" fill="var(--shade)" />
          <path d="M160 19h60v15h-60z" fill="var(--roof)" />
        </>
      }
      inside={
        <>
          <path d="M140 110v24M214 110v14M286 110v30" stroke="var(--roof)" strokeWidth="4" />
          <path d="M122 152a18 18 0 0136 0zM196 142a18 18 0 0136 0zM268 158a18 18 0 0136 0z" fill="var(--roof)" />
        </>
      }
    />
  );
}

export function HotAndCold() {
  return (
    <>
      {/* the thermometer's the chimney */}
      <rect x="244" y="-130" width="44" height="220" rx="22" fill={lit} />
      <path d="M26 104L178 14l152 90v116H26z" fill="var(--wall)" />
      <path d="M26 206h304v14H26z" fill="var(--shade)" />
      <path d="M348 98L178-4v26l161 95z" fill="var(--door)" />
      <path d="M8 98L178-4v26L17 117z" fill="var(--roof)" />
      <path
        d="M2 94C22 70 40 74 56 56s30-14 46-34 32-14 48-30 22-6 28-6v22c-20 4-26 20-46 26s-22 20-42 28-26 18-44 28-20 18-34 20-20-6-12-16z"
        fill={lit}
      />
      <path d="M22 112l5 24 7-30M50 94l6 32 8-40M82 76l5 22 7-30M114 56l5 26 7-34" fill={lit} />
      <rect x="244" y="60" width="44" height="80" fill={lit} />
      <circle cx="266" cy="158" r="35" fill={lit} />
      <circle cx="266" cy="158" r="24" fill="var(--door)" />
      <path d="M259-60h14v210h-14z" fill="var(--door)" />
      <path d="M288-96h12M288-70h18M288-44h12M288-18h18M288 8h12" stroke="var(--roof)" strokeWidth="5" />
      <Door />
      <path d="M112 126h92v62h-92z" fill="var(--glass)" />
      <path d="M155 126h6v62h-6z" fill="var(--wall)" />
      <path d="M106 188h104v10H106z" fill="var(--roof)" />
      <g stroke="var(--roof)" strokeWidth="6" strokeLinecap="round" transform="translate(178 74)">
        {around(6, () => (
          <path d="M0 0v-25M-7-20l7 7 7-7" fill="none" />
        ))}
      </g>
    </>
  );
}

export function GardenShed() {
  return (
    <>
      <path d="M2 116L98 40l96 76v104H2z" fill="var(--wall)" />
      <path d="M-14 118L98 24l112 94-12 13L98 48-2 131z" fill="var(--roof)" />
      <path d="M2 208h192v12H2z" fill="var(--shade)" />
      <path d="M80 70a18 18 0 0136 0v18H80z" fill="var(--glass)" />
      <Door />
      <path d="M112 130h60v44h-60z" fill="var(--glass)" />
      <path d="M139 130h6v44h-6zM106 174h72v12h-72z" fill="var(--roof)" />
      <path
        d="M108 174c0-16 14-16 14-4 0-18 18-18 18-2 0-16 18-16 18 0 0-14 18-12 18 6z"
        fill="var(--h3, var(--roof))"
      />
      <path
        d="M114 162a5 5 0 1010 0 5 5 0 10-10 0M136 158a5 5 0 1010 0 5 5 0 10-10 0M158 160a5 5 0 1010 0 5 5 0 10-10 0"
        fill="var(--door)"
      />
      {/* the gnome */}
      <path d="M340 220V20" stroke="var(--glass)" strokeWidth="8" />
      <path d="M316-22h48v40a24 24 0 01-48 0z" fill="var(--shade)" />
      <path d="M222 220c-4-20 6-26 24-26h16v26zM322 220c4-20-6-26-24-26h-16v26z" fill="var(--roof)" />
      <path d="M218 206C208 140 230 92 272 92s64 48 54 114z" fill="var(--h3, var(--door))" />
      <path d="M216 176h112v16H216z" fill="var(--roof)" />
      <path d="M262 174h20v20h-20z" fill="var(--glass)" />
      <path d="M310 118c20 0 34 10 34 24l-16 8c-8-8-16-10-24-8z" fill="var(--h3, var(--door))" />
      <circle cx="342" cy="148" r="12" fill="#f0b48a" />
      <path d="M232 66h80v40h-80z" fill="#f0b48a" />
      <path
        d="M226 78C224 140 246 172 272 184C298 172 320 140 318 78C306 104 292 98 272 98S238 104 226 78z"
        fill={lit}
      />
      <circle cx="272" cy="88" r="13" fill="#e0956a" />
      <path d="M212 76C234 30 238-40 300-108C296-40 314 20 332 76C296 58 248 58 212 76z" fill="var(--door)" />
      <path
        d="M212 76C248 58 296 58 332 76"
        fill="none"
        stroke="var(--roof)"
        strokeWidth="6"
        strokeLinecap="round"
        opacity=".5"
      />
    </>
  );
}

export function SprayShop() {
  const bubbles = [
    [104, -108, 15],
    [70, -76, 24],
    [52, -132, 11],
    [22, -98, 14],
    [100, -40, 12],
    [40, -30, 17],
    [-4, -52, 9],
  ];
  return (
    <Front
      roof={
        <>
          {bubbles.map(([x, y, r]) => (
            <g key={x}>
              <circle cx={x} cy={y} r={r} fill={lit} opacity=".55" />
              <circle cx={x} cy={y} r={r} fill="none" stroke={lit} strokeWidth="4" />
            </g>
          ))}
          <path d="M152 48V-22c0-30 28-30 28-56h36c0 26 28 26 28 56v70z" fill="var(--glass)" />
          <path d="M152-10h92v40h-92z" fill={lit} />
          <path
            d="M176 10l12 10 26-24"
            fill="none"
            stroke="var(--door)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M174-86h48v14h-48z" fill="var(--roof)" />
          <path d="M160-126h64c18 0 28 12 28 30v10h-92z" fill="var(--door)" />
          <path d="M160-122h-22v26h22z" fill="var(--roof)" />
          <path d="M168-86c-4 18-16 24-20 42h13c4-14 18-22 22-42z" fill="var(--door)" />
        </>
      }
      inside={
        <path
          d="M144 110v50M132 186c0-20 6-28 12-28s12 8 12 28zM206 186v-22h26v22zM272 186v-40h8v-10h10v10h8v40z"
          fill="var(--roof)"
          stroke="var(--roof)"
          strokeWidth="4"
          opacity=".7"
        />
      }
    />
  );
}

export function Garage() {
  return (
    <>
      <path
        d="M80 8c0-22 16-26 44-32l30-34c6-6 12-8 22-8h62c12 0 20 4 28 12l26 30c22 2 34 10 34 32v10H80z"
        fill="var(--door)"
      />
      <path d="M144-26l22-26c4-4 6-4 12-4h22v30zM210-56h26c8 0 12 2 18 8l18 22h-62z" fill="var(--glass)" />
      <path d="M80 0h12v10H80zM316 0h12v10h-12z" fill={lit} />
      <circle cx="132" cy="8" r="25" fill="var(--roof)" />
      <circle cx="276" cy="8" r="25" fill="var(--roof)" />
      <circle cx="132" cy="8" r="11" fill={lit} />
      <circle cx="276" cy="8" r="11" fill={lit} />
      <path d="M12 48h344v172H12z" fill="var(--wall)" />
      <path d="M0 30h368v20H0z" fill="var(--roof)" />
      <path d="M12 60h344v12H12z" fill="var(--door)" />
      <path d="M12 78h344v5H12z" fill="var(--roof)" />
      <Door />
      <path d="M112 100h108v120H112zM234 100h108v120H234z" fill="var(--roof)" />
      <path d="M120 108h92v112h-92z" fill="var(--glass)" />
      <path d="M242 108h92v112h-92z" fill="var(--shade)" />
      <path d="M242 128h92M242 148h92M242 168h92M242 188h92" stroke="var(--roof)" strokeWidth="3" />
      <path d="M262 150h22v14h-22zM292 150h22v14h-22z" fill="var(--glass)" />
      {/* one's up on the lift */}
      <path d="M126 178h80v8h-80zM146 186h8v34h-8zM178 186h8v34h-8z" fill="var(--roof)" />
      <path d="M134 170v-16l10-20h44l10 20v16zM136 170h14v8h-14zM182 170h14v8h-14z" fill="var(--roof)" />
      <path d="M148 140h36l6 12h-48z" fill="var(--glass)" />
      <path d="M136 156h10v7h-10zM186 156h10v7h-10z" fill={lit} />
      {/* spare tires */}
      <g fill="var(--roof)">
        <ellipse cx="372" cy="212" rx="22" ry="8" />
        <ellipse cx="372" cy="198" rx="22" ry="8" />
        <ellipse cx="372" cy="184" rx="22" ry="8" />
      </g>
    </>
  );
}

export function RocketGarage() {
  return (
    <>
      <path d="M170 40V-62L122-6v46zM266 40V-62l48 56v46z" fill="var(--door)" />
      <path d="M218-176c40 34 52 84 52 132V70H166V-44c0-48 12-98 52-132z" fill={lit} />
      <path d="M250-130c14 28 20 56 20 86V70h-26V-44c0-34-4-60-10-88z" fill="var(--shade)" />
      <path d="M218-176c22 18 36 42 44 68h-88c8-26 22-50 44-68z" fill="var(--door)" />
      <circle cx="218" cy="-54" r="25" fill="var(--roof)" />
      <circle cx="218" cy="-54" r="17" fill="var(--glass)" />
      <path d="M12 100L178 6l166 94v120H12z" fill="var(--wall)" />
      <path d="M-6 98L178-8l184 106-9 15L178 14 3 113z" fill="var(--roof)" />
      {/* it didn't quite fit */}
      <path d="M146 24l-18-30 26 6-4-34 26 24 10-30 16 32 22-30 10 30 28-18-2 32 30-6-20 36z" fill="var(--roof)" />
      <path d="M12 208h332v12H12z" fill="var(--shade)" />
      <Door />
      <path d="M112 96h214v124H112z" fill="var(--roof)" />
      <path d="M120 104h198v116H120z" fill="var(--glass)" />
      <path d="M120 104h198v34H120z" fill="var(--shade)" />
      <path d="M120 115h198M120 126h198M120 138h198" stroke="var(--roof)" strokeWidth="2.5" />
      <path d="M218 138c26 26 36 48 34 82h-68c-2-34 8-56 34-82z" fill="var(--door)" />
      <path d="M218 164c14 18 18 34 17 56h-34c-1-22 3-38 17-56z" fill={lit} />
      <path d="M120 220c0-24 22-32 36-20 10-14 32-10 34 20zM246 220c2-30 24-34 34-20 14-12 38-4 38 20z" fill={lit} />
    </>
  );
}
