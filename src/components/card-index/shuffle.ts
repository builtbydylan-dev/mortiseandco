/*
 * Moves the cards between places on wide screens. Cards that don't match stand in the shade at the back.
 * A new match lights up where it stands. The best one is lifted out of the stack and comes down in front,
 * and flipping lifts the front card over to the back.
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
const depth = (place: number) => 40 - 2 * place;

export function shuffle(deck: HTMLElement, before: Places, after: Places) {
  const cards = [...deck.children].flatMap((child) => {
    const el = child as HTMLElement;
    const id = el.dataset.card ?? "";
    const from = before.get(id) ?? -1;
    const to = after.get(id) ?? -1;
    if (from === to) return [];
    // Where it is right now, in case it's still on its way somewhere.
    const moving = el.getAnimations().length > 0;
    const now = getComputedStyle(el);
    const lit = moving ? now.getPropertyValue("--lit") : from === -1 ? "0" : "1";
    // --p also sets how much light a card gets, so that changes along the way too.
    const p = moving ? now.getPropertyValue("--p") : String(from === -1 ? MIDDLE : from);
    return [{ el, from, to, lit, p, transform: moving ? now.transform : undefined }];
  });

  const next = cards.find((c) => c.to === 0);
  const last = cards.find((c) => c.from === 0);
  // Going to the next card: the front one is lifted over to the back, and the one behind it slides up.
  const over = next?.from === 1 && last?.to !== 1;

  for (const card of cards) {
    const { el, from, to, lit } = card;
    for (const animation of el.getAnimations()) animation.cancel();
    const start = card.transform ?? at(from === -1 ? (to === 0 ? MIDDLE : to) : from);
    let frames: Keyframe[];

    if (card === next && !over) {
      const place = from === -1 ? MIDDLE : from;
      const held = { transform: at(place, 120, -1.1), "--lit": 1 };
      frames = [
        { transform: start, "--lit": lit, zIndex: depth(place) - 1, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
        { ...held, zIndex: depth(place) - 1, offset: SWITCH },
        { ...held, zIndex: 40, offset: SWITCH, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        { transform: at(0), "--lit": 1, zIndex: 40 },
      ];
    } else if (card === last && over) {
      const held = { transform: at(0, 120, 1.1), "--lit": 1 };
      const behind = to === -1 ? 1 : depth(to);
      frames = [
        { transform: start, "--lit": lit, zIndex: 41, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
        { ...held, zIndex: 41, offset: SWITCH },
        { ...held, zIndex: behind, offset: SWITCH, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        { transform: at(to === -1 ? REAR : to), "--lit": to === -1 ? 0 : 1, zIndex: behind },
      ];
    } else if (card === last && to === -1) {
      // Stays put until the new one lands on it.
      frames = [
        { transform: start, "--lit": lit, zIndex: 39 },
        { transform: at(0), "--lit": 1, zIndex: 39 },
      ];
    } else {
      const z = from === -1 ? depth(to) - 1 : from === 0 ? 39 : depth(from);
      frames = [
        { transform: start, "--lit": lit, zIndex: z, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { zIndex: z, offset: SWITCH },
        { zIndex: to === -1 ? z : depth(to), offset: SWITCH },
        { transform: at(to === -1 ? from : to), "--lit": to === -1 ? 0 : 1, zIndex: to === -1 ? z : depth(to) },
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
