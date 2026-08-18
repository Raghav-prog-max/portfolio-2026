"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToSection } from "@/lib/gsap";
import { profile, display } from "@/lib/content";
import { SECTION_INDEX } from "@/lib/sections";
import styles from "@/styles/sections/VideoIntro.module.css";

export function VideoIntro() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The intro text entrance is pure CSS (see the module's introRise keyframes).
    // It used to be a GSAP timeline, but that only starts after hydration — and
    // since the <h1> is the LCP element, largest paint was waiting on the whole
    // JS bundle. CSS animates at first paint instead.

    // The video is 645 KB of decoration. It is attached once the browser is
    // idle so it never competes with first paint.
    const attach = () => {
      const v = videoRef.current;
      if (!v || v.src) return;
      v.src = "/assets/about-me.mp4";
      if (!reduced) v.play().catch(() => {});
    };

    const idle = (
      window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      }
    );
    const useIdle = typeof idle.requestIdleCallback === "function";
    const id = useIdle
      ? idle.requestIdleCallback!(attach, { timeout: 2500 })
      : window.setTimeout(attach, 1200);

    return () => {
      if (useIdle) idle.cancelIdleCallback?.(id);
      else clearTimeout(id);
    };
  }, []);

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    // If the idle attach has not run yet, pressing play should fetch it now.
    if (!v.src) v.src = "/assets/about-me.mp4";
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  function scrollOn() {
    scrollToSection(SECTION_INDEX.hero);
  }

  return (
    <section className={styles.section} aria-label="Introduction">
      <div className={styles.bgStill} aria-hidden />

      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster="/assets/about.webp"
        aria-label={`${profile.name} introduction`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={styles.mainVideo}
      />

      <div className={styles.overlay} />

      <div className={styles.heroContent}>
        <p className={styles.eyebrow}>{display.eyebrow}</p>
        <h1 className={styles.name}>
          {profile.first}
          <br />
          {profile.last}
        </h1>
        <p className={styles.role}>{profile.headline}</p>
      </div>

      {!playing && (
        <button
          type="button"
          className={styles.playOverlay}
          onClick={togglePlay}
          aria-label="Play intro video"
        >
          <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
            <circle cx="36" cy="36" r="35" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
            <polygon points="29,20 56,36 29,52" fill="white" />
          </svg>
        </button>
      )}

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.ctrlBtn}
          onClick={togglePlay}
          aria-label={playing ? "Pause video" : "Play video"}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <rect x="2" y="1" width="4" height="12" rx="1" />
              <rect x="8" y="1" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <polygon points="3,1 13,7 3,13" />
            </svg>
          )}
        </button>
      </div>

      <button type="button" className={styles.scrollCue} onClick={scrollOn}>
        <span className={styles.scrollLabel}>Scroll</span>
        <span className={styles.scrollLine} />
      </button>
    </section>
  );
}

