import { guessKind, kindIds, type KindId } from "./kinds";
import { lookIds, type LookId } from "./looks";
import { tidyName } from "./name";

/** Whose website to show, and how. `picked` is false while we're guessing the kind from the name. */
export type FirstLook = { name: string; kind: KindId; picked: boolean; look: LookId };

const isOneOf = <T extends string>(list: T[], value: string | null): value is T => list.includes(value as T);

/** Reads a first look out of its address. */
export function readFirstLook(params: Pick<URLSearchParams, "get">): FirstLook {
  const name = tidyName(params.get("name") ?? "");
  const [kind, look] = [params.get("kind"), params.get("look")];
  const picked = isOneOf(kindIds, kind);
  return { name, picked, kind: picked ? kind : guessKind(name), look: isOneOf(lookIds, look) ? look : lookIds[0] };
}

/** The address of a first look, to open or to send to someone. */
export function firstLookPath({ name, kind, picked, look }: FirstLook) {
  const params = new URLSearchParams({ name });
  if (picked) params.set("kind", kind);
  if (look !== lookIds[0]) params.set("look", look);
  return `/first-look?${params}`;
}

/** What the browser tab says. */
export const firstLookTitle = (name: string) => `${name || "Your website"} · a first look by Mortise & Co.`;
