import type { ReactNode } from "react";
import { tidy } from "../rounds/kit";

/** White by day, lit up at night. */
export const lit = "var(--lit, var(--wall))";
export const water = "#9adcf0";

/** The front door, always in the same spot, because that's where the path comes up. */
export function Door({ arched = false, color = "var(--door)" }) {
  return arched ? (
    <>
      <path d="M46 220v-70a22 22 0 0144 0v70z" fill={color} />
      <path d="M56 176v-24a12 12 0 0124 0v24z" fill="var(--glass)" />
      <circle cx="82" cy="190" r="3" fill="var(--wall)" />
    </>
  ) : (
    <>
      <path d="M46 106h44v14H46z" fill="var(--glass)" />
      <path d="M46 126h44v94H46z" fill={color} />
      <rect x="55" y="136" width="26" height="36" rx="3" fill="var(--glass)" />
      <circle cx="82" cy="184" r="3" fill="var(--wall)" />
    </>
  );
}

/** A striped one with a scalloped edge. */
export function Awning({ x = 104, y = 84, w = 224, stripes = 10, drop = 26 }) {
  const wide = tidy(w / stripes);
  const scallop = `a${tidy(wide / 2)} ${tidy(wide / 2)} 0 01${-wide} 0`;
  const colored = Array.from(
    { length: Math.ceil(stripes / 2) },
    (_, i) => `M${tidy(x + i * 2 * wide)} ${y}h${wide}v${drop}${scallop}z`,
  );
  return (
    <>
      <path d={`M${x} ${y}h${tidy(wide * stripes)}v${drop}${scallop.repeat(stripes)}z`} fill="var(--wall)" />
      <path d={colored.join("")} fill="var(--door)" />
    </>
  );
}

/** A low shop with a flat roof, made for something big to stand on. */
export function Front({ roof, inside, plain }: { roof: ReactNode; inside?: ReactNode; plain?: boolean }) {
  return (
    <>
      {roof}
      <path d="M20 66h316v154H20z" fill="var(--wall)" />
      <path d="M8 48h340v20H8z" fill="var(--roof)" />
      <path d="M20 68h316v9H20zM20 208h316v12H20z" fill="var(--shade)" />
      <Door />
      <path d="M116 110h200v76H116z" fill="var(--glass)" />
      {inside}
      <path d="M180 110h5v76h-5zM247 110h5v76h-5z" fill="var(--wall)" />
      {plain ? <path d="M106 92h220v16H106z" fill="var(--door)" /> : <Awning />}
      <path d="M112 188h208v14H112z" fill="var(--roof)" />
    </>
  );
}
