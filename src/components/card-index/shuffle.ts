/*
 * Moves the cards between places on wide screens. Cards that don't match stand in the shade at the back.
 * A new match lights up where it stands. The best one is lifted out of the stack and comes down in front,
 * and flipping lifts the front card over to the back.
 *
 * Someone who types fast interrupts this with every letter. So a card that's still on its way keeps its
 * place in the stack until everything changes order, and the one in front stays until the next one lands.
 */

/** A card's place: 0 is the front, higher is further back, and -1 is in the shade. */
export type Places = Map<string, number>;

const LENGTH = 600;
/** The moment the lifted card is at its highest and everything takes its new order, front to back. */
const SWITCH = 0.42;
/** Where a card from the shade is lifted from, and where one put away goes. */
const MIDDLE = 3;
const REAR = 6;

/** Matches .card in card-index.module.css. `lift` is how far it's held up out of the stack. */
const at = (place: number, lift = 0, turn = 0) =>
  `translateY(calc(var(--strip) * ${-place} - ${lift}px)) scale(${1 - place * 0.034}) rotate(${turn}deg)`;

/** The order from front to back, as z-index. There's room for one card between two places. */
const depth = (place: number) => 40 - 2 * place;
/** In front, with a new card about to land on it. */
const UNDER = depth(0) - 1;
/** Being lifted over everything, to the back. */
const OVER = depth(0) + 1;

export function shuffle(deck: HTMLElement, before: Places, after: Places) {
  const cards = [...deck.children].flatMap((child) => {
    const el = child as HTMLElement;
    const id = el.dataset.card ?? "";
    const from = before.get(id) ?? -1;
    const to = after.get(id) ?? -1;
    const moving = el.getAnimations().length > 0;
    if (from === to && !(moving && to === -1)) return [];
    // Where it is right now, in case it's still on its way somewhere.
    const now = getComputedStyle(el);
    const lit = moving ? now.getPropertyValue("--lit") : from === -1 ? "0" : "1";
    // --p also sets how much light a card gets, so that changes along the way too.
    const p = moving ? now.getPropertyValue("--p") : String(from === -1 ? MIDDLE : from);
    const z = moving ? Number(now.zIndex) : undefined;
    return [{ el, from, to, lit, p, z, transform: moving ? now.transform : undefined }];
  });

  const next = cards.find((c) => c.to === 0);
  const last = cards.find((c) => c.from === 0);
  // Going to the next card: the front one is lifted over to the back, and the one behind it slides up.
  const over = next?.from === 1 && last?.to !== 1;
  // The card in front right now. That can still be the one before the last, waiting for the last one to land.
  const top = last && (last.z ?? UNDER) >= UNDER ? last : cards.find((c) => c.z && c.z >= UNDER && c.z < OVER);

  for (const card of cards) {
    const { el, from, to, lit } = card;
    // One that's already being put away just carries on, unless it has to wait for the next one.
    if (from === to && !(next && card === top)) continue;
    for (const animation of el.getAnimations()) animation.cancel();
    const start = card.transform ?? at(from === -1 ? (to === 0 ? MIDDLE : to) : from);
    let frames: Keyframe[];

    if (card === next && card.z && card.z >= UNDER) {
      // Just left the front, and comes straight back.
      frames = [
        { transform: start, "--lit": lit, zIndex: card.z, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        { transform: at(0), "--lit": 1, zIndex: depth(0) },
      ];
    } else if (card === next && !over) {
      const place = from === -1 ? MIDDLE : from;
      const z = card.z ?? depth(place) - 1;
      const held = { transform: at(place, 120, -1.1), "--lit": 1 };
      frames = [
        { transform: start, "--lit": lit, zIndex: z, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
        { ...held, zIndex: z, offset: SWITCH },
        { ...held, zIndex: depth(0), offset: SWITCH, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        { transform: at(0), "--lit": 1, zIndex: depth(0) },
      ];
    } else if (card.z === OVER || (card === last && over && (card.z ?? OVER) >= depth(1))) {
      const z = card.z ?? OVER;
      const held = { transform: at(0, 120, 1.1), "--lit": 1 };
      const then = to === -1 ? 1 : depth(to);
      frames = [
        { transform: start, "--lit": lit, zIndex: z, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
        { ...held, zIndex: z, offset: SWITCH },
        { ...held, zIndex: then, offset: SWITCH, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        { transform: at(to === -1 ? REAR : to), "--lit": to === -1 ? 0 : 1, zIndex: then },
      ];
    } else if (card === top) {
      // Stays put until the new one is above it. Then it goes to its place, or waits to be covered.
      const z = card.z ?? UNDER;
      const then = to === -1 ? UNDER : depth(to);
      const still = { transform: at(0), "--lit": 1, "--p": 0 };
      frames = [
        { transform: start, "--lit": lit, zIndex: z, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
        { ...still, zIndex: z, offset: SWITCH },
        { ...still, zIndex: then, offset: SWITCH, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        { transform: at(Math.max(to, 0)), "--lit": 1, zIndex: then },
      ];
    } else {
      // The rest change places inside the stack. They light up before they take their place, and go dark after.
      const place = to !== -1 ? to : from === 0 ? MIDDLE : from;
      const z = card.z ?? (from === -1 ? depth(to) - 1 : depth(from));
      const then = to === -1 ? depth(place) - 1 : depth(to);
      const light = { "--lit": to === -1 ? lit : 1, offset: SWITCH };
      frames = [
        { transform: start, "--lit": lit, zIndex: z, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { ...light, zIndex: z },
        { ...light, zIndex: then },
        { transform: at(place), "--lit": to === -1 ? 0 : 1, zIndex: then },
      ];
    }
    el.animate(
      frames.map((frame, i) => ({
        ...frame,
        visibility: "visible",
        ...(i === 0 ? { "--p": card.p } : {}),
        ...(i === frames.length - 1 ? { "--p": to === -1 ? card.p : to } : {}),
      })),
      LENGTH,
    );
  }
}
