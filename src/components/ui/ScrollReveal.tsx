"use client";

import { useEffect, useRef, type ReactNode } from "react";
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
  // Typed as a div for JSX; at runtime it may be a <dl> or <ul>, and is only
  // ever used as a plain Element.
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scroller = document.querySelector("main");
    if (!scroller) return;

    const targets: Element[] = stagger > 0 ? Array.from(el.children) : [el];
    if (!targets.length) return;

    let observer: IntersectionObserver | undefined;
    let cancelled = false;

    loadGsap().then((gsap) => {
      if (cancelled) return;

      const reset = () => gsap.set(targets, { opacity: 0, y });
      const play = () => {
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          stagger,
        });
      };

      reset();

      // Watch the block itself, not its section's top: sections can be taller
      // than the viewport, and content must never vanish halfway through one.
      // It plays once the block is 15% into view, and resets only after it has
      // left entirely, so it replays on the next visit.
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) play();
          else if (entry.intersectionRatio === 0) reset();
        },
        { root: scroller, rootMargin: "0px 0px -15% 0px", threshold: 0 },
      );
      observer.observe(el);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [stagger, y]);

  const Tag = as as "div";
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
