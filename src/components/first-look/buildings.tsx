import type { ReactElement } from "react";
import type { KindId } from "./kinds";

/*
 * A building for each kind of place. They all stand on y = 220 and have their front door at x = 46 to 90, where
 * the path comes up. Colors come from the look around them: --wall, --shade, --roof, --glass and --door.
 */

function Church() {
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

function Cafe() {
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

function Workshop() {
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

function Salon() {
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

function Shop() {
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

export const buildings: Record<KindId, () => ReactElement> = {
  church: Church,
  food: Cafe,
  trades: Workshop,
  beauty: Salon,
  other: Shop,
};
