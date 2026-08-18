"use client";

import { useEffect, useRef, useState } from "react";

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
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // With reduced motion the text is simply present.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(total);
      setDone(true);
      return;
    }

    const scroller = document.querySelector("main");
    const section = el.closest("section");
    if (!scroller || !section) {
      setTyped(total);
      setDone(true);
      return;
    }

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

    const onScroll = () => {
      const inRange =
        Math.abs(scroller.scrollTop - (section as HTMLElement).offsetTop) <
        window.innerHeight * 0.5;
      if (inRange && !active) {
        active = true;
        run();
      }
      if (!inRange && active) {
        active = false;
        clearInterval(timer.current);
        setTyped(0);
        setDone(false);
      }
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      clearInterval(timer.current);
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [total]);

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
