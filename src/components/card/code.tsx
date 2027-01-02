import { encode } from "uqr";

/** A code to scan, as the shape of its dark squares. `of` is how many of those fit next to each other. */
export type Code = { shape: string; of: number };

export function codeFor(url: string): Code {
  const { data } = encode(url, { ecc: "M", boostEcc: true, border: 0 });
  const rows = data.map((row, y) =>
    // Squares next to each other are one long one, or there'd be hairlines between them.
    Array.from(
      row
        .map((dark) => (dark ? "x" : " "))
        .join("")
        .matchAll(/x+/g),
      ({ index, 0: run }) => `M${index} ${y}h${run.length}v1h-${run.length}z`,
    ).join(""),
  );
  return { shape: rows.join(""), of: data.length };
}
