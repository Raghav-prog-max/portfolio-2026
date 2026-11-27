"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * The contact section's ambient video, with a pause control.
 *
 * It loops for longer than five seconds, so WCAG 2.2.2 requires a way to stop
 * it. The video (~700 KB) is attached only once the section is reached, plays
 * while the section is on screen, and pauses when it leaves. Once the visitor
 * pauses it, it stays paused.
 */
export function ContactVideo({
  videoClassName,
  buttonClassName,
}: {
  videoClassName?: string;
  buttonClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  useEffect(() => {
    const v = ref.current;
    const scroller = document.querySelector("main");
    if (!v || reduced) return;

    const section = v.closest("section") as HTMLElement | null;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (userPaused.current) return;
          if (!v.src) v.src = "/assets/footer-video.mp4";
          v.play().then(() => setReady(true)).catch(() => {});
        } else if (v.src) {
          v.pause();
        }
      },
      { root: scroller, threshold: 0.25 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [reduced]);

  function toggle() {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      if (!v.src) v.src = "/assets/footer-video.mp4";
      v.play().then(() => setReady(true)).catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  }

  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        data-ready={ready}
        className={videoClassName}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {!reduced && ready && (
        <button
          type="button"
          className={buttonClassName}
          onClick={toggle}
          aria-label={playing ? "Pause background video" : "Play background video"}
        >
          {playing ? (
            <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <rect x="2" y="1" width="4" height="12" rx="1" />
              <rect x="8" y="1" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <polygon points="3,1 13,7 3,13" />
            </svg>
          )}
        </button>
      )}
    </>
  );
}
