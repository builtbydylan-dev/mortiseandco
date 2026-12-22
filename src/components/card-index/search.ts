import type { IndexCard } from "./cards";

/*
 * Finds cards the way people ask: whole questions or a single word, half-typed, with a typo, or in other
 * words than ours ("how much" finds prices, "pastor" finds churches).
 */

/** Words that say nothing about what someone is looking for. */
const FILLER = new Set(
  `a about am an and any are as ask asked asking at be been but by can could did do does for from get got had has have hello hey hi how i if in into is it
  just let like make makes me my of on or our please question questions should site sites so some take tell that the their them then there these they thing this to
  too us want was we website websites were what which will with work would you your`.split(/\s+/),
);

/** Each line is words that mean about the same here. Typing one also finds the others. */
const ALIKE = `
  cost costs price prices priced pricing much cheap cheaper expensive afford affordable budget pay payment payments charge charges fee fees rate rates quote dollars money
  long timeline fast quick quickly soon days week weeks when deadline turnaround rush
  church churches ministry ministries pastor pastors worship youth congregation parish
  sermon sermons livestream livestreams youtube video videos stream streaming
  google seo search ranking rank bing
  find finds finding found
  people customers visitors
  phone phones mobile iphone android tablet tablets responsive
  logo logos brand branding rebrand
  domain domains url dotcom
  hosting host hosted server
  edit edits editing editor change changes update updates updating cms
  care maintenance maintain upkeep support
  store stores shop ecommerce sell selling products checkout
  booking bookings book schedule scheduling appointment appointments calendar reservation reservations
  giving give donate donation donations tithe tithes
  start started begin beginning kickoff
  where based located location local near nearby ohio
  who founder owner team person dylan
  text copy copywriting copywriter wording words writing write
  photo photos picture pictures image images photography
  fix fixes fixed broken bug bugs repair
  secure security safe hacked ssl https padlock backups
  own owns ownership mine
  stats analytics statistics traffic
  newsletter newsletters email emails automation automations reminders
  old outdated redesign redo rebuild refresh
  menu menus restaurant diner cafe
  example examples portfolio
`
  .trim()
  .split("\n")
  .map((line) => line.trim().split(" "));

const alike = new Map<string, string[]>();
for (const line of ALIKE) for (const word of line) alike.set(word, [...(alike.get(word) ?? []), ...line]);

const WORD = /[\p{L}\p{N}]+/gu;
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']s\b/g, "")
    .replace(/[’']/g, "");
const wordsOf = (text = ""): string[] => plain(text).match(WORD) ?? [];

/** One letter wrong, missing, extra or swapped with the next. */
function nearly(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (s: string, from: number) => s.slice(from);
  return (
    rest(a, i + 1) === rest(b, i + 1) ||
    rest(a, i + 1) === rest(b, i) ||
    rest(a, i) === rest(b, i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, i + 2) === rest(b, i + 2))
  );
}

const ENDING = /^(e?s|e?d|ings?|e?rs?|ly)$/;

/**
 * How well a word on a card answers a word someone typed, and how much of it to light up. A word they're
 * still typing (`open`) can turn into anything, so "dom" already finds "domains".
 */
function fit(typed: string, word: string, open: boolean): { score: number; letters: number } | undefined {
  if (word === typed) return { score: 1, letters: word.length };
  if (word.startsWith(typed) && (open ? typed.length > 1 : ENDING.test(word.slice(typed.length))))
    return { score: 0.85, letters: typed.length };
  if (word.length > 2 && typed.startsWith(word) && ENDING.test(typed.slice(word.length)))
    return { score: 0.8, letters: word.length };
  if (alike.get(typed)?.includes(word)) return { score: 0.5, letters: word.length };
}

export type Found = {
  /** The cards that match, best first. */
  cards: IndexCard[];
  /** How many letters of a word to light up. */
  lit: (word: string) => number;
};

export function createSearch(cards: IndexCard[]) {
  const entries = cards.map((card) => ({
    card,
    title: wordsOf(card.title),
    body: wordsOf(
      [card.text, card.tab, card.price, ...(card.lines ?? []).flatMap((l) => [l.strong, l.text, l.note])].join(" "),
    ),
    more: wordsOf(card.words),
    phrase: plain(card.title),
  }));
  const vocabulary = [...new Set(entries.flatMap((e) => [...e.title, ...e.body, ...e.more]))];

  return function find(question: string): Found {
    let all = wordsOf(question);
    const last = /\s$/.test(question) ? undefined : all.at(-1);
    // The word being typed right now doesn't count until it has three letters or finds something.
    if (last && last.length < 3 && !vocabulary.some((known) => fit(last, known, true))) all = all.slice(0, -1);
    const telling = all.filter((word) => !FILLER.has(word));
    const typed = [...new Set(telling.length ? telling : all)];
    if (!typed.length) return { cards, lit: () => 0 };

    // Every word on the cards that fits something that was typed. Typos only count when nothing else does.
    const fits = typed.map((word) => {
      const found = new Map<string, { score: number; letters: number }>();
      for (const known of vocabulary) {
        const f = fit(word, known, word === last);
        if (f) found.set(known, f);
      }
      if (!found.size && word.length > 4)
        for (const known of vocabulary)
          if (nearly(word, known)) found.set(known, { score: 0.6, letters: known.length });
      return found;
    });

    const best = (words: string[], found: (typeof fits)[number]) =>
      words.reduce((top, w) => Math.max(top, found.get(w)?.score ?? 0), 0);
    const scores = entries.map((e) =>
      fits.map(
        (found) =>
          best(e.title, found) * 5 +
          best(e.more, found) * (e.card.kind === "work" ? 1.5 : 3.5) +
          best(e.body, found) * 2,
      ),
    );
    // A word that's on nearly every card says less than one that's on two.
    const weights = typed.map((_, t) => Math.log(1 + entries.length / (1 + scores.filter((s) => s[t] > 0).length)));
    const phrase = plain(question)
      .replace(/[?!.]+$/, "")
      .trim();

    const ranked = entries
      .map((e, i) => {
        const matched = scores[i].filter((s) => s > 0).length / typed.length;
        // One word in a long question isn't an answer.
        const score = matched < 1 / 3 ? 0 : scores[i].reduce((sum, s, t) => sum + s * weights[t], 0) * matched ** 1.5;
        const sameWords = phrase.length > 3 && e.phrase.includes(phrase);
        return { card: e.card, score, rank: score * (e.card.kind === "questions" ? 1.25 : 1) * (sameWords ? 2 : 1) };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.rank - a.rank);
    const enough = (ranked[0]?.score ?? 0) * 0.28;

    return {
      cards: ranked.filter((r) => r.score >= enough).map((r) => r.card),
      lit: (word) => fits.reduce((most, found) => Math.max(most, found.get(plain(word))?.letters ?? 0), 0),
    };
  };
}

const NUMBERS = "one two three four five six seven eight nine ten eleven twelve".split(" ");

/** "how much for 7 pages?" or "a one pager" → 7 or 1 */
export function pagesAskedFor(question: string) {
  const [, word] = new RegExp(`\\b(\\d{1,2}|${NUMBERS.join("|")})[\\s-]*page(?:s|rs?)?\\b`, "i").exec(question) ?? [];
  if (!word) return undefined;
  const pages = NUMBERS.indexOf(word.toLowerCase()) + 1 || Number(word);
  return pages >= 1 && pages <= 30 ? pages : undefined;
}
