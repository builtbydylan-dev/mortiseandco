/*
 * Sets a name as large as it can be in the room it has, in as many lines as that takes. The page and the
 * picture on the homepage computer both use this, so a name breaks into the same lines on both.
 */

/** How wide each character is, in thousandths of the type size: from " " to "~", in the order of their codes. */
const WIDTHS = {
  young: [
    250, 373, 402, 760, 723, 883, 813, 214, 454, 454, 582, 600, 316, 511, 313, 500, 602, 397, 543, 529, 575, 537, 608,
    572, 558, 608, 313, 316, 600, 600, 600, 540, 1042, 786, 719, 749, 790, 755, 694, 772, 898, 407, 525, 798, 699, 1036,
    891, 822, 700, 822, 798, 723, 788, 808, 784, 1207, 853, 794, 745, 397, 500, 397, 600, 598, 600, 619, 609, 514, 619,
    515, 402, 522, 681, 347, 303, 631, 347, 1036, 681, 574, 631, 625, 530, 542, 410, 659, 600, 932, 603, 578, 544, 456,
    600, 456, 600,
  ],
  caprasimo: [
    250, 308, 432, 600, 600, 811, 869, 228, 499, 499, 600, 600, 300, 284, 300, 472, 600, 600, 600, 600, 600, 600, 600,
    600, 600, 600, 300, 300, 500, 600, 500, 482, 799, 827, 717, 720, 802, 691, 661, 794, 802, 414, 627, 827, 633, 884,
    830, 778, 684, 781, 776, 645, 701, 820, 803, 1040, 795, 780, 686, 499, 472, 499, 500, 500, 500, 567, 632, 526, 650,
    530, 424, 578, 679, 356, 369, 734, 365, 964, 671, 602, 666, 648, 535, 477, 463, 678, 627, 989, 602, 619, 514, 499,
    500, 499, 667,
  ],
  shoulders: [
    217, 239, 370, 692, 441, 636, 582, 191, 277, 277, 254, 512, 240, 414, 239, 389, 474, 256, 457, 471, 480, 481, 466,
    447, 467, 466, 239, 240, 526, 492, 526, 441, 666, 443, 441, 455, 461, 382, 378, 457, 455, 216, 422, 459, 374, 691,
    508, 462, 437, 462, 445, 441, 385, 453, 457, 733, 436, 430, 388, 329, 389, 329, 412, 656, 257, 444, 464, 429, 464,
    430, 311, 467, 470, 218, 219, 423, 218, 718, 470, 449, 464, 464, 325, 409, 322, 466, 411, 706, 388, 416, 371, 364,
    216, 361, 516,
  ],
};

export type Face = keyof typeof WIDTHS;

/** How wide a text is in one of the faces above, in ems. */
const measure = (face: Face) => (text: string) => {
  let width = 0;
  for (const letter of text.normalize("NFD")) {
    if (/\p{M}/u.test(letter)) continue; // an accent sits on the letter before it
    const code = letter === "’" ? 44 : (letter.codePointAt(0) ?? 0);
    width += WIDTHS[face][code - 32] ?? (code < 0x2e80 ? 750 : 1200);
  }
  return width / 1000;
};

export type Room = {
  /** From one line to the next, in ems. */
  leading: number;
  /** The most lines to use. */
  lines: number;
  /** The largest the type gets, as a share of the room's height. Keeps a short name from shouting. */
  tallest: number;
};

/** Words that shouldn't end a line: they go with the one after them. */
const LEANING = /^(&|\+|and|of|the|at|in|on|for|by|a|an|st\.?|mt\.?|dr\.?)$/i;

/**
 * Breaks a name into lines for a room `shape` times as wide as it is high. `letters` says which face it's in, or
 * how wide a text is in ems. `width` is the longest line's.
 */
export function fit(name: string, room: Room, shape: number, letters: Face | ((text: string) => number)) {
  const widthOf = typeof letters === "string" ? measure(letters) : letters;
  const pairs: string[] = [];
  const loose: string[] = [];
  let leaning = false;
  for (const word of name.split(" ")) {
    if (leaning) pairs[pairs.length - 1] += ` ${word}`;
    else pairs.push(word);
    leaning = LEANING.test(word);
    // An “&” can end a line, but it never gets one to itself.
    if (loose.length && /^[&+]$/.test(word)) loose[loose.length - 1] += ` ${word}`;
    else loose.push(word);
  }
  const free = fill(loose, room, shape, widthOf);
  const kept = fill(pairs, room, shape, widthOf);
  return kept.size > free.size * 0.8 ? kept : free;
}

function fill(
  texts: string[],
  { leading, lines: most, tallest }: Room,
  shape: number,
  widthOf: (text: string) => number,
) {
  const space = widthOf(" ");
  const words = texts.map((text) => ({ text, width: widthOf(text) }));

  const wrap = (limit: number) => {
    const lines: typeof words = [];
    for (const word of words) {
      const line = lines.at(-1);
      if (line && line.width + space + word.width <= limit) {
        line.text += ` ${word.text}`;
        line.width += space + word.width;
      } else {
        lines.push({ ...word });
      }
    }
    return lines;
  };

  const name = texts.join(" ");
  let best = { lines: [name], width: widthOf(name), size: 0 };
  // The right limit is the width of some run of words, so those are the ones to try.
  for (let from = 0; from < words.length; from++) {
    let limit = -space;
    for (const word of words.slice(from)) {
      limit += space + word.width;
      const lines = wrap(limit + 1e-6);
      if (lines.length > most) continue;
      const width = Math.max(...lines.map((line) => line.width));
      const size = Math.min(shape / width, 1 / (lines.length * leading), tallest);
      const better = size > best.size + 1e-6 || (size > best.size - 1e-6 && width < best.width);
      if (better) best = { lines: lines.map((line) => line.text), width, size };
    }
  }
  return best;
}
