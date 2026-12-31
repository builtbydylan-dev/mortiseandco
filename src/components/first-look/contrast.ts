/** How bright a color ("#rrggbb") looks, from 0 to 1. */
function brightness(color: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const share = parseInt(color.slice(at, at + 2), 16) / 255;
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

/** How far apart two colors are, from 1 to 21, as the accessibility guidelines count it. Text needs 4.5. */
export function contrast(one: string, other: string) {
  const [dark, light] = [brightness(one), brightness(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

/** Whichever of two colors is easier to read on `ground`. */
export const readable = (ground: string, one: string, other: string) =>
  contrast(ground, one) > contrast(ground, other) ? one : other;
