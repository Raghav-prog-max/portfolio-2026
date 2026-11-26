"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { loadGsap, loadScrollTrigger } from "@/lib/gsap";
import { projects, type Destination } from "@/lib/content";
import styles from "@/styles/sections/ProjectsSection.module.css";

const PROJECTS = projects;

/** Projects without a screenshot get the typographic fallback backdrop. */
const IMAGES: Partial<Record<string, string>> = {
  gostudy: "/assets/project-gostudy.jpg",
  backstop: "/assets/project-backstop.png",
  "neurofs-dos": "/assets/project-neurofs.png",
  "city-healer": "/assets/project-cityhealer.png",
};

function ArrowOut() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2 10L10 2M10 2H4M10 2V8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * A destination only renders as a button when it has been checked and resolves.
 * Otherwise the reason is stated in place — there is no styling path from
 * "unverified" to "looks clickable".
 */
function LinkButton({
  destination,
  variant,
}: {
  destination: Destination;
  variant: "live" | "repo";
}) {
  if (!destination.verified) {
    return <span className={styles.unavailableBtn}>{destination.reason}</span>;
  }
  return (
    <a
      href={destination.href}
      target="_blank"
      rel="noopener noreferrer"
      className={variant === "live" ? styles.liveBtn : styles.repoBtn}
    >
      <span>{destination.label}</span>
      <ArrowOut />
    </a>
  );
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [detailIdx, setDetailIdx] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scroller = document.querySelector("main");
    if (!scroller) return;

    const n = PROJECTS.length;

    let killed = false;
    let tl: gsap.core.Timeline | null = null;
    let st: ReturnType<typeof import("gsap/ScrollTrigger").ScrollTrigger.create> | null = null;

    Promise.all([loadGsap(), loadScrollTrigger()]).then(([gsap, ScrollTrigger]) => {
      if (killed) return;

      contentRefs.current.forEach((el, i) => {
        if (el && i > 0) gsap.set(el, { opacity: 0, y: 30 });
      });

      tl = gsap.timeline({ paused: true });
      tl.to(track, { xPercent: -(((n - 1) / n) * 100), ease: "none", duration: n - 1 }, 0);

      for (let i = 0; i < n - 1; i++) {
        const curr = contentRefs.current[i];
        const next = contentRefs.current[i + 1];
        if (curr) {
          tl.to(curr, { opacity: 0, y: -40, filter: "blur(6px)", duration: 0.2, ease: "power2.in" }, i + 0.3);
        }
        if (next) {
          tl.set(next, { opacity: 1, y: 0 }, i + 0.44);
        }
      }

      st = ScrollTrigger.create({
        trigger: section,
        scroller,
        start: "top top",
        end: () => `+=${(n - 1) * window.innerHeight}`,
        onUpdate: (self) => {
          tl?.progress(self.progress);
          const activeIdx = Math.round(self.progress * (n - 1));
          if (progressRef.current) {
            gsap.set(progressRef.current, {
              scaleX: self.progress,
              transformOrigin: "left center",
              overwrite: true,
            });
          }
          if (counterRef.current) counterRef.current.textContent = `0${activeIdx + 1}`;
        },
      });
    });

    return () => {
      killed = true;
      st?.kill();
      tl?.kill();
    };
  }, []);

  return (
    <div style={{ height: `${PROJECTS.length * 100}vh` }}>
      <section ref={sectionRef} className={styles.section} aria-label="Selected work">
        <div className={styles.topBar}>
          <span className={styles.sectionLabel}>Selected work</span>
          <div className={styles.counter}>
            <span ref={counterRef} className={styles.cCur}>01</span>
            <span className={styles.cSep}> / </span>
            <span className={styles.cTot}>0{PROJECTS.length}</span>
          </div>
        </div>

        <div
          ref={trackRef}
          className={styles.track}
          style={{ width: `${PROJECTS.length * 100}vw` }}
        >
          {PROJECTS.map((proj, i) => (
            <div key={proj.slug} className={styles.slide}>
              <div className={styles.slideBg}>
                {IMAGES[proj.slug] ? (
                  <Image
                    src={IMAGES[proj.slug]!}
                    alt=""
                    fill
                    quality={72}
                    sizes="100vw"
                    className={styles.slideImg}
                    priority={i === 0}
                  />
                ) : (
                  <div className={styles.slideFallback} aria-hidden>
                    <span className={styles.fallbackMark}>{proj.name}</span>
                  </div>
                )}
                <div className={styles.slideOverlayLeft} aria-hidden />
                <div className={styles.slideOverlayBottom} aria-hidden />
                <div className={styles.slideVignette} aria-hidden />
              </div>

              <div
                ref={(el) => { contentRefs.current[i] = el; }}
                className={styles.slideContent}
              >
                <div className={styles.slideLeft}>
                  <div className={styles.meta}>
                    <span className={styles.typeTag}>{proj.badge}</span>
                  </div>
                  <h2 className={styles.title}>{proj.name}</h2>
                  <p className={styles.subtitle}>{proj.plain}</p>

                  <div className={styles.btnRow}>
                    <LinkButton destination={proj.live} variant="live" />
                    <LinkButton destination={proj.source} variant="repo" />
                    {proj.caseStudy && (
                      <Link href={proj.caseStudy.href} className={styles.caseBtn}>
                        <span>{proj.caseStudy.label}</span>
                        <ArrowOut />
                      </Link>
                    )}
                  </div>
                </div>

                <div
                  className={`${styles.slideRight} ${detailIdx === i ? styles.detailOpen : ""}`}
                >
                  <p className={styles.desc}>{proj.technical}</p>

                  <dl className={styles.specTable}>
                    {proj.spec.map((row) => (
                      <div key={row.key} className={styles.specRow}>
                        <dt className={styles.specKey}>{row.key}</dt>
                        <dd className={styles.specVal}>
                          {row.value}
                          {row.destination?.verified && (
                            <a
                              href={row.destination.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.specLink}
                            >
                              <span className={styles.verifiedDot} aria-hidden />
                              {row.destination.label}
                            </a>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    className={styles.detailToggle}
                    aria-expanded={detailIdx === i}
                    onClick={() => setDetailIdx((p) => (p === i ? null : i))}
                  >
                    {detailIdx === i ? "Hide detail" : "Technical detail"}
                  </button>

                  <div className={styles.stack}>
                    {proj.stack.map((t) => (
                      <span key={t} className={styles.tag}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.bottomUI}>
          <p className={styles.verifyNote}>
            A link is shown only when it has been checked and resolves.
          </p>
          <div className={styles.progressTrack}>
            <div ref={progressRef} className={styles.progressBar} />
          </div>
        </div>
      </section>
    </div>
  );
}
