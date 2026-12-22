"use client";

import dynamic from "next/dynamic";

/**
 * The 404 page, in a piece of its own. Next.js sends not-found.tsx along with every page of the site, and this
 * way that's only these few lines: the lift itself is loaded when there's really no page.
 */
export const Lift = dynamic(() => import("./lift").then(({ Lift }) => Lift));
