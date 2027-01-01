import { guessKind } from "./guess";
import { kindIds, type KindId } from "./kinds";
import { lookIds, type LookId } from "./looks";
import { tidyName } from "./name";

/** Whose website to show, and how. `picked` is true once they chose the kind, so it doesn't follow the name anymore. */
export type FirstLook = { name: string; kind: KindId; picked: boolean; look: LookId };

/** What some kinds were called in links people may still have. */
const renamed: Record<string, KindId> = { food: "restaurant", trades: "handy", beauty: "salon" };

const isOneOf = <T extends string>(list: T[], value: string | null): value is T => list.includes(value as T);

/** Reads a first look out of its address. */
export function readFirstLook(params: Pick<URLSearchParams, "get">): FirstLook {
  const name = tidyName(params.get("name") ?? "");
  const asked = params.get("kind") ?? "";
  const [kind, look] = [renamed[asked] ?? asked, params.get("look")];
  const picked = isOneOf(kindIds, kind);
  return { name, picked, kind: picked ? kind : guessKind(name), look: isOneOf(lookIds, look) ? look : lookIds[0] };
}

/** The address of a first look, to open or to send to someone. */
export function firstLookPath({ name, kind, picked, look }: FirstLook) {
  const params = new URLSearchParams({ name });
  if (picked || kind !== guessKind(name)) params.set("kind", kind);
  if (look !== lookIds[0]) params.set("look", look);
  return `/first-look?${params}`;
}

/** What the browser tab says. */
export const firstLookTitle = (name: string) => `${name || "Your website"} · a first look by Mortise & Co.`;
