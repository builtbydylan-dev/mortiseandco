"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Shows our own header or footer, except where something has the whole window: a visitor's website, or Dylan's card. */
export function OnSite({ children }: { children: ReactNode }) {
  return ["/first-look", "/card"].includes(usePathname()) ? null : children;
}
