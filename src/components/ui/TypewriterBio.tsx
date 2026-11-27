"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * The typewriter reveal from the original About section.
 *
 * Every character is always in the DOM — only its colour changes — so typing
 * never reflows the paragraph or shifts the line breaks. Kept as a small client
 * island so the rest of the section stays server-rendered.
 */
export function TypewriterBio({
  paragraphs,
  classNames,
}: {
  paragraphs: readonly string[];
  classNames: {
    wrap: string;
    bio: string;
    typed: string;
    untyped: string;
    lastTyped: string;
  };
}) {
  // Paragraph start offsets against one continuous character index (+2 for the
  // blank line between paragraphs).
  const starts: number[] = [];
  paragraphs.reduce((acc, p, i) => {
    starts[i] = acc;
    return acc + p.length + 2;
  }, 0);
  const total = paragraphs.reduce((n, p) => n + p.length + 2, 0);

  const sectionRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const [typedCount, setTyped] = useState(0);
  const [typingDone, setDone] = useState(false);

  // With reduced motion the text is simply present — derived, not set.
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  const typed = reduced ? total : typedCount;
  const done = reduced || typingDone;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;

    // <main> is the scroller on the home page; anywhere else, the viewport.
    const scroller = document.querySelector("main");

    let active = false;

    const run = () => {
      clearInterval(timer.current);
      let i = 0;
      setDone(false);
      setTyped(0);
      timer.current = setInterval(() => {
        i = Math.min(i + 6, total);
        setTyped(i);
        if (i >= total) {
          clearInterval(timer.current);
          setDone(true);
        }
      }, 16);
    };

    // Types when the bio itself is a third into view; resets once it has left
    // entirely. Watching the element, not the section's top, keeps it correct
    // however tall the section grows.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.3 && !active) {
          active = true;
          run();
        } else if (entry.intersectionRatio === 0 && active) {
          active = false;
          clearInterval(timer.current);
          setTyped(0);
          setDone(false);
        }
      },
      { root: scroller, threshold: [0, 0.3] },
    );
    observer.observe(el);

    return () => {
      clearInterval(timer.current);
      observer.disconnect();
    };
  }, [total, reduced]);

  return (
    <div ref={sectionRef} className={classNames.wrap}>
      {paragraphs.map((para, pi) => (
        <p key={pi} className={classNames.bio}>
          {para.split("").map((char, i) => {
            const gi = starts[pi] + i;
            const cls =
              gi < typed
                ? gi === typed - 1 && !done
                  ? classNames.lastTyped
                  : classNames.typed
                : classNames.untyped;
            return (
              <span key={i} className={cls}>
                {char}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}
