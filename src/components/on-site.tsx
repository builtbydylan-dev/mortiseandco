"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Shows our own header or footer, except where a visitor's website has the whole window. */
export function OnSite({ children }: { children: ReactNode }) {
  return usePathname() === "/first-look" ? null : children;
}
