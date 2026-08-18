"use client";

import { useEffect, useRef, type ReactNode, createElement } from "react";
import { loadGsap } from "@/lib/gsap";

type Tag = "div" | "dl" | "ul";

/**
 * Scroll-triggered reveal for server-rendered content.
 *
 * The children are RSC output — passing them through this wrapper costs no
 * component JS, only this one small client module shared by every section.
 * `stagger > 0` animates the direct children in sequence instead of the block.
 */
export function ScrollReveal({
  children,
  className,
  as = "div",
  stagger = 0,
  y = 22,
}: {
  children: ReactNode;
  className?: string;
  as?: Tag;
  stagger?: number;
  y?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scroller = document.querySelector("main");
    const section = el.closest("section");
    if (!scroller || !section) return;

    const targets: Element[] = stagger > 0 ? Array.from(el.children) : [el];
    if (!targets.length) return;

    let detach: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then((gsap) => {
      if (cancelled) return;

      let active = false;
      const reset = () => gsap.set(targets, { opacity: 0, y });
      const play = () => {
        reset();
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          stagger,
        });
      };

      reset();

      const onScroll = () => {
        const inRange =
          Math.abs(scroller.scrollTop - (section as HTMLElement).offsetTop) <
          window.innerHeight * 0.5;
        if (inRange && !active) {
          active = true;
          play();
        }
        if (!inRange && active) {
          active = false;
          reset();
        }
      };

      scroller.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      detach = () => scroller.removeEventListener("scroll", onScroll);
    });

    return () => {
      cancelled = true;
      detach?.();
    };
  }, [stagger, y]);

  return createElement(as, { ref, className }, children);
}
