"use client";

import type { MouseEvent, ReactNode } from "react";
import { scrollToSection } from "@/lib/gsap";
import type { SectionId } from "@/lib/sections";

/**
 * An in-page link to a home-page section.
 *
 * It is a real `<a href="#id">`, so it works without JavaScript, can be opened
 * in a new tab and copied as a shareable URL. On the home page the click is
 * upgraded to a smooth scroll of the `<main>` shell, and the hash is written
 * to the address bar. Off the home page, pass `href="/#id"` and it navigates.
 */
export function SectionLink({
  id,
  href = `#${id}`,
  className,
  onNavigate,
  children,
}: {
  id: SectionId;
  href?: string;
  className?: string;
  onNavigate?: () => void;
  children: ReactNode;
}) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks open a new tab or window as usual.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    if (scrollToSection(id)) {
      e.preventDefault();
      history.replaceState(null, "", `#${id}`);
    }
    onNavigate?.();
  }

  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
