"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The footer video is ~700 KB. It is attached only once the contact section is
 * actually reached, so it never competes with first paint.
 */
export function ContactVideo({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const v = ref.current;
    const scroller = document.querySelector("main");
    if (!v || !scroller) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const section = v.closest("section") as HTMLElement | null;
    if (!section) return;

    const onScroll = () => {
      const inRange =
        Math.abs(scroller.scrollTop - section.offsetTop) < window.innerHeight * 0.6;
      if (inRange && !v.src) {
        v.src = "/assets/footer-video.mp4";
        v.play().then(() => setReady(true)).catch(() => {});
      } else if (!inRange && v.src) {
        v.pause();
      }
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => scroller.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      data-ready={ready}
      className={className}
    />
  );
}
