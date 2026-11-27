"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { scrollToSection } from "@/lib/gsap";
import { isSectionId } from "@/lib/sections";

/** Keys that scroll a page natively, and how far each one moves. */
const SCROLL_KEYS: Record<string, (viewport: number) => number> = {
  ArrowDown: () => 80,
  ArrowUp: () => -80,
  PageDown: (vh) => vh * 0.875,
  PageUp: (vh) => -vh * 0.875,
  " ": (vh) => vh * 0.875,
};

/**
 * The scroll shell. `<main>` is the page's scroll container: the project
 * slides' ScrollTrigger, the reveal animations, the navbar and the nav links
 * all read or drive its scrollTop, so the document itself stays locked.
 *
 * Scrolling inside it is fully native — wheel, trackpad, touch, keyboard and
 * the scrollbar move it freely, with no snapping from section to section.
 *
 * Sections size to their content. The pinned ones (`data-stack`) get a `top`
 * of `min(0, viewport − own height)`: one that fits pins at the top as before,
 * and one taller than the viewport scrolls until its bottom edge is on screen
 * and pins there, so nothing in it is ever hidden behind the next section.
 */
export function PageScroller({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    document.documentElement.classList.add("snap-locked");

    // Give <main> focus so the keyboard scrolls it natively from the start.
    el.focus({ preventScroll: true });

    // Once focus moves outside <main> (the navbar, say), the keyboard would
    // otherwise scroll nothing, because the document is locked. Scroll <main>
    // the way the browser would.
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (el!.contains(document.activeElement)) return; // native handles it
      const target = e.target as HTMLElement;
      // Text fields keep their keys, and Space still presses a focused button.
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === " " && target.closest("a, button, [role='button'], summary")) return;

      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        el!.scrollTo({ top: e.key === "Home" ? 0 : el!.scrollHeight, behavior: "smooth" });
        return;
      }
      const step = SCROLL_KEYS[e.key];
      if (!step) return;
      e.preventDefault();
      const dir = e.key === " " && e.shiftKey ? -1 : 1;
      el!.scrollBy({ top: dir * step(window.innerHeight), behavior: "smooth" });
    }

    // Pinned sections taller than the viewport pin by their bottom edge.
    const stacked = Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-stack]"));
    function fitStack() {
      const viewport = el!.clientHeight;
      for (const section of stacked) {
        section.style.top = `${Math.min(0, viewport - section.offsetHeight)}px`;
      }
    }
    const ro = new ResizeObserver(fitStack);
    ro.observe(el);
    stacked.forEach((s) => ro.observe(s));
    fitStack();

    // A shared link like /#work lands on that section. The browser cannot do
    // this itself, because the document is not what scrolls. Layout is final
    // by the time an effect runs, so this happens synchronously — deferring it
    // to a later frame let it land after (and undo) a visitor's first scroll.
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (isSectionId(hash)) scrollToSection(hash, { instant: true });

    window.addEventListener("keydown", onKey);
    return () => {
      ro.disconnect();
      document.documentElement.classList.remove("snap-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <main
      id="main"
      ref={mainRef}
      // Focusable so the skip link lands somewhere and the keyboard scrolls it.
      tabIndex={-1}
      style={{
        height: "100vh",
        overflowY: "scroll",
        overflowX: "hidden",
        overscrollBehavior: "none",
        outline: "none",
      }}
    >
      {children}
    </main>
  );
}
