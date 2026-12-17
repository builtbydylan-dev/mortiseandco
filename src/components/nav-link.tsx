"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

/**
 * A link to a page on this site. Next.js leaves the scroll position alone when a link points at the
 * page you're already on, so the logo or "Home" would seem to do nothing halfway down the homepage.
 * Here, a link to the current page scrolls back to the top instead.
 */
export function NavLink({
  href,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (href !== window.location.pathname) return;
    e.preventDefault();
    // Drop a leftover #section from the address, so it matches the link.
    if (window.location.hash || window.location.search) window.history.replaceState(null, "", href);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
