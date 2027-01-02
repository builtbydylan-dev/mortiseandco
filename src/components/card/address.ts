import { guessKind } from "../first-look/guess";
import type { KindId } from "../first-look/kinds";
import { tidyName } from "../first-look/name";
import { sampleKinds } from "../first-look/samples";

/** What the card is dressed up as, and whose name is on the sign if it isn't ours. */
export type Outfit = { kind: KindId; name?: string };

/** Reads mortiseandco.com/card?as=bakery, or ?name=Nora's Bakery for a card with their own name on the sign. */
export function readOutfit(params: Pick<URLSearchParams, "get">): Outfit | undefined {
  const name = tidyName(params.get("name") ?? "") || undefined;
  const kind = sampleKinds.find((kind) => kind === params.get("as"));
  if (kind) return { kind, name };
  return name ? { kind: guessKind(name), name } : undefined;
}

export function cardPath(outfit?: Outfit) {
  const params = new URLSearchParams();
  if (outfit?.name) params.set("name", outfit.name);
  if (outfit && (!outfit.name || outfit.kind !== guessKind(outfit.name))) params.set("as", outfit.kind);
  const query = params.toString();
  return query ? `/card?${query}` : "/card";
}
