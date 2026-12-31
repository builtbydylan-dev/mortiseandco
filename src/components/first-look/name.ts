/** The longest name we take. "First Presbyterian Church of Northeast Ohio" is 43 letters. */
export const NAME_LIMIT = 48;

const small = new Set(["a", "an", "and", "at", "by", "for", "in", "of", "on", "the", "to"]);

/**
 * A name the way its owner would write it on a sign: no stray spaces, a proper apostrophe, and capitals
 * if they were typing in a hurry ("noras bakery").
 */
export function tidyName(typed: string) {
  const name = typed
    .replace(/[\s\p{C}]+/gu, " ")
    .trim()
    .slice(0, NAME_LIMIT)
    .trim()
    .replaceAll("'", "’");
  if (name !== name.toLowerCase()) return name;
  return name
    .split(" ")
    .map((word, i) => (i && small.has(word) ? word : word.replace(/\p{L}/u, (letter) => letter.toUpperCase())))
    .join(" ");
}
