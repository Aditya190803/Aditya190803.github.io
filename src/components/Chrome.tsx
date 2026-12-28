"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Brand } from "./Site";

const NAV = [
  { href: "/#work", label: "Work", match: "/#work" },
  { href: "/projects", label: "Projects", match: "/projects" },
  { href: "/services", label: "Services", match: "/services" },
  { href: "/examples", label: "Examples", match: "/examples" },
  { href: "/blog", label: "Blog", match: "/blog" },
  { href: "/resume", label: "Résumé", match: "/resume" },
];

export function Header() {
  const path = usePathname();
  const links = NAV.map((n) => (
    <Link
      key={n.href}
      href={n.href}
      aria-current={path === n.match ? "page" : path.startsWith(`${n.match}/`) ? "true" : undefined}
    >
      {n.label}
    </Link>
  ));
  return (
    <header className="hdr">
      <div className="frame hdr-in">
        <Brand />
        <nav className="nav" aria-label="Main">
          {links}
        </nav>
        <Link className="btn btn-line btn-sm hdr-cta" href="/#contact">
          Contact
        </Link>
        {/* Phones: a native popover, so Escape and tapping outside close it without extra code. */}
        <button className="btn btn-line btn-sm menu-btn" type="button" popoverTarget="menu">
          Menu
        </button>
        <nav
          className="menu"
          id="menu"
          popover="auto"
          aria-label="Menu"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) e.currentTarget.hidePopover();
          }}
        >
          {links}
        </nav>
      </div>
    </header>
  );
}

/**
 * Fades sections in once as they scroll into view. Content is only hidden when
 * the `js` class is on <html> (set in layout), so it stays visible without JS.
 */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in), .rule:not(.in)"));
    // Mark the card a deep link landed on. `:target` misses client-side navigations.
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash) document.getElementById(hash)?.classList.add("landed");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  return null;
}
