"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap } from "@/lib/gsap";
import { TOTAL_SECTIONS } from "@/lib/sections";

/** A trackpad flick emits dozens of wheel events; only act once past this. */
const WHEEL_THRESHOLD = 42;

/**
 * The scroll shell. This is the only client code the page itself needs — the
 * sections it wraps are server-rendered and ship no component JS of their own.
 */
export function SnapScroller({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);
  const idxRef = useRef(0);
  const busyRef = useRef(false);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    document.documentElement.classList.add("snap-locked");

    // The browser restores scrollTop on reload, which would leave the index
    // out of sync with what is actually on screen and make the first gesture
    // jump somewhere unexpected.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    // Keyboard and reduced-motion users get the native scroller. Hijacking the
    // wheel is a design choice; trapping someone who cannot tolerate the
    // animation is not.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      return () => document.documentElement.classList.remove("snap-locked");
    }

    let detach: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then((gsap) => {
      if (cancelled) return;

      let tween: gsap.core.Tween | null = null;
      let wheelAccum = 0;
      let settleTimer: ReturnType<typeof setTimeout> | undefined;

      /**
       * True when the wheel is over something with its own scrollbar that has
       * not yet hit the end in this direction — the inner region should scroll
       * natively instead of the page jumping a whole section.
       */
      function overInnerScroller(target: EventTarget | null, dy: number) {
        let node = target as HTMLElement | null;
        while (node && node !== el) {
          const style = getComputedStyle(node);
          const scrollsY =
            /(auto|scroll)/.test(style.overflowY) &&
            node.scrollHeight > node.clientHeight + 1;
          if (scrollsY) {
            const atTop = node.scrollTop <= 0;
            const atEnd = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
            if ((dy < 0 && !atTop) || (dy > 0 && !atEnd)) return true;
          }
          const scrollsX =
            /(auto|scroll)/.test(style.overflowX) &&
            node.scrollWidth > node.clientWidth + 1;
          if (scrollsX) return true; // horizontal strips (mobile cards) own the gesture
          node = node.parentElement;
        }
        return false;
      }

      function goTo(idx: number) {
        if (idx >= TOTAL_SECTIONS) idx = TOTAL_SECTIONS - 1;
        if (idx < 0) idx = 0;
        if (idx === idxRef.current || busyRef.current) return;

        idxRef.current = idx;
        busyRef.current = true;
        tween?.kill();
        tween = gsap.to(el, {
          scrollTop: idx * window.innerHeight,
          duration: 0.75,
          ease: "power2.inOut",
          onComplete: () => {
            // Short settle so momentum tail does not immediately fire again,
            // but not so long that a deliberate second flick feels ignored.
            setTimeout(() => {
              busyRef.current = false;
              wheelAccum = 0;
            }, 120);
          },
        });
      }

      function onWheel(e: WheelEvent) {
        if (overInnerScroller(e.target, e.deltaY)) return;
        e.preventDefault();
        if (busyRef.current) return;

        // Accumulate so a light trackpad nudge does not skip a section, and a
        // hard flick advances exactly one.
        wheelAccum += e.deltaY;
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          wheelAccum = 0;
        }, 140);

        if (Math.abs(wheelAccum) >= WHEEL_THRESHOLD) {
          const dir = wheelAccum > 0 ? 1 : -1;
          wheelAccum = 0;
          goTo(idxRef.current + dir);
        }
      }

      // Any native scroll (keyboard focus, anchor, momentum) re-syncs the index.
      function onScroll() {
        if (busyRef.current) return;
        idxRef.current = Math.round(el!.scrollTop / window.innerHeight);
      }

      function onKey(e: KeyboardEvent) {
        const target = e.target as HTMLElement;
        if (target.closest("a, button, input, textarea, select")) return;
        if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
          e.preventDefault();
          goTo(idxRef.current + 1);
        }
        if (e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault();
          goTo(idxRef.current - 1);
        }
        if (e.key === "Home") {
          e.preventDefault();
          goTo(0);
        }
        if (e.key === "End") {
          e.preventDefault();
          goTo(TOTAL_SECTIONS - 1);
        }
      }

      let touchY = 0;
      function onTouchStart(e: TouchEvent) {
        touchY = e.touches[0].clientY;
      }
      function onTouchEnd(e: TouchEvent) {
        const dy = touchY - e.changedTouches[0].clientY;
        if (Math.abs(dy) < 40 || busyRef.current) return;
        if (overInnerScroller(e.target, dy)) return;
        goTo(idxRef.current + (dy > 0 ? 1 : -1));
      }

      const isMobile = window.matchMedia("(max-width: 767px)").matches;

      el.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("keydown", onKey);
      // On phones the native scroller is left alone — snap-hijacking a touch
      // scroll is the fastest way to make a 20-second scan feel broken.
      if (!isMobile) {
        el.addEventListener("touchstart", onTouchStart, { passive: true });
        el.addEventListener("touchend", onTouchEnd, { passive: true });
      }

      // Start at the top with the index agreeing with the viewport.
      el.scrollTop = 0;
      idxRef.current = 0;

      detach = () => {
        clearTimeout(settleTimer);
        el.removeEventListener("wheel", onWheel);
        el.removeEventListener("scroll", onScroll);
        window.removeEventListener("keydown", onKey);
        el.removeEventListener("touchstart", onTouchStart);
        el.removeEventListener("touchend", onTouchEnd);
        tween?.kill();
      };
    });

    return () => {
      cancelled = true;
      document.documentElement.classList.remove("snap-locked");
      detach?.();
    };
  }, []);

  return (
    <main
      id="main"
      ref={mainRef}
      // Focusable so the skip link actually lands somewhere: with the wheel
      // hijacked, a plain #main hash jump does not move the custom scroller.
      tabIndex={-1}
      style={{ height: "100vh", overflowY: "scroll", overscrollBehavior: "none" }}
    >
      {children}
    </main>
  );
}
