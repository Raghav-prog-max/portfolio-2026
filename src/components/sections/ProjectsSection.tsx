"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { loadGsap, loadScrollTrigger } from "@/lib/gsap";
import { projects, type Destination } from "@/lib/content";
import { SECTION_IDS } from "@/lib/sections";
import styles from "@/styles/sections/ProjectsSection.module.css";

const PROJECTS = projects;
const N = PROJECTS.length;

/**
 * Real screenshots only. A project without one gets the typographic fallback
 * backdrop — never an image that says "screenshot coming soon".
 */
const IMAGES: Partial<Record<string, string>> = {
  gostudy: "/assets/project-gostudy.jpg",
  backstop: "/assets/project-backstop.png",
};

/** The horizontal, pinned carousel. Everywhere else the slides stack. */
const HORIZONTAL = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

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

/** "Live URL currently offline · Private client repository", or null. */
function unavailableNote(...destinations: Destination[]): string | null {
  const reasons = destinations.flatMap((d) => (d.verified ? [] : [d.reason]));
  return reasons.length ? reasons.join(" · ") : null;
}

/**
 * A destination only renders as a button when it has been checked and resolves.
 * The reasons for the ones that do not are gathered into a single plain line
 * under the buttons (see `unavailableNote`) — there is no styling path from
 * "unverified" to "looks clickable".
 */
function LinkButton({
  destination,
  variant,
}: {
  destination: Destination;
  variant: "live" | "repo";
}) {
  if (!destination.verified) return null;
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

/**
 * Selected work.
 *
 * Two layouts from one markup. By default the slides stack vertically, one
 * screen each — that is what a phone, a reduced-motion visitor and a visitor
 * without JavaScript get, and every slide is fully readable. On a wide screen
 * with motion allowed, the section pins and the same slides scroll sideways,
 * settling on the nearest slide when scrolling stops. Both layouts are the same
 * total height, so switching never moves anything else on the page.
 */
export function ProjectsSection() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [writeUpIdx, setWriteUpIdx] = useState<number | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const section = sectionRef.current;
    const track = trackRef.current;
    const scroller = document.querySelector("main");
    if (!wrap || !section || !track || !scroller) return;

    let killed = false;
    let mm: ReturnType<Awaited<ReturnType<typeof loadGsap>>["matchMedia"]> | undefined;

    Promise.all([loadGsap(), loadScrollTrigger()]).then(([gsap, ScrollTrigger]) => {
      if (killed) return;
      mm = gsap.matchMedia();

      // Everything created in here is reverted automatically when the media
      // query stops matching (a resize below 768px, reduced motion switched on).
      // The two layouts are not always exactly the same height (the stacked
      // header, a slide that needed more than one screen). If the visitor is
      // already below this section when the layout switches — a /#contact
      // link, say — move the scroll by the difference so what they are looking
      // at stays put.
      const switchMode = (horizontal: boolean) => {
        const before = wrap.offsetHeight;
        // Read before the switch: a page that gets shorter clamps scrollTop
        // immediately, and adding the delta to the clamped value overshoots.
        const top = scroller.scrollTop;
        const below = top >= wrap.offsetTop + before;
        if (horizontal) wrap.dataset.mode = "horizontal";
        else delete wrap.dataset.mode;
        const delta = wrap.offsetHeight - before;
        if (delta && below) scroller.scrollTop = top + delta;
      };

      mm.add(HORIZONTAL, () => {
        switchMode(true);
        ScrollTrigger.refresh();

        contentRefs.current.forEach((el, i) => {
          if (el && i > 0) gsap.set(el, { opacity: 0, y: 30 });
        });

        const tl = gsap.timeline({ paused: true });
        tl.to(track, { xPercent: -(((N - 1) / N) * 100), ease: "none", duration: N - 1 }, 0);
        for (let i = 0; i < N - 1; i++) {
          const curr = contentRefs.current[i];
          const next = contentRefs.current[i + 1];
          if (curr) {
            tl.to(curr, { opacity: 0, y: -40, filter: "blur(6px)", duration: 0.2, ease: "power2.in" }, i + 0.3);
          }
          if (next) tl.set(next, { opacity: 1, y: 0 }, i + 0.44);
        }

        const st = ScrollTrigger.create({
          trigger: wrap,
          scroller,
          start: "top top",
          end: () => `+=${(N - 1) * scroller.clientHeight}`,
          // Stopping between two projects settles on the nearer one, so a
          // half-shifted slide with a clipped title is never where you land.
          snap: {
            snapTo: 1 / (N - 1),
            // Nearest slide to where scrolling stopped — not a momentum
            // projection or the next one in the scroll direction, either of
            // which could skip past the project you stopped on.
            inertia: false,
            directional: false,
            duration: { min: 0.2, max: 0.5 },
            delay: 0.12,
            ease: "power2.inOut",
          },
          onUpdate: (self) => {
            tl.progress(self.progress);
            const activeIdx = Math.round(self.progress * (N - 1));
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

        // Keyboard: tabbing into a slide that is off to the side scrolls the
        // page to that slide, so focus never lands on something invisible.
        const onFocusIn = (e: FocusEvent) => {
          const slide = (e.target as Element).closest<HTMLElement>("[data-slide]");
          if (!slide) return;
          const i = Number(slide.dataset.slide);
          const top = st.start + (i * (st.end - st.start)) / (N - 1);
          const go = () => {
            scroller.scrollLeft = 0;
            if (Math.abs(scroller.scrollTop - top) > 1) scroller.scrollTop = top;
          };
          go();
          requestAnimationFrame(go);
        };
        section.addEventListener("focusin", onFocusIn);

        return () => {
          section.removeEventListener("focusin", onFocusIn);
          switchMode(false);
        };
      });
    });

    return () => {
      killed = true;
      mm?.revert();
    };
  }, []);

  return (
    <div
      id={SECTION_IDS.work}
      ref={wrapRef}
      className={styles.wrap}
      style={{ "--n": N } as CSSProperties}
    >
      <section ref={sectionRef} className={styles.section} aria-labelledby="work-heading">
        <div className={styles.topBar}>
          <h2 id="work-heading" className={styles.sectionLabel}>Selected work</h2>
          <div className={styles.counter} aria-hidden>
            <span ref={counterRef} className={styles.cCur}>01</span>
            <span className={styles.cSep}> / </span>
            <span className={styles.cTot}>0{N}</span>
          </div>
        </div>

        <div ref={trackRef} className={styles.track}>
          {PROJECTS.map((proj, i) => {
            const note = unavailableNote(proj.live, proj.source);
            const writeUpOpen = writeUpIdx === i;
            const writeUpId = `write-up-${proj.slug}`;
            return (
              <article
                key={proj.slug}
                data-slide={i}
                className={styles.slide}
                aria-labelledby={`project-${proj.slug}`}
              >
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
                  ref={(el) => {
                    contentRefs.current[i] = el;
                  }}
                  className={styles.slideContent}
                >
                  <div className={styles.slideLeft}>
                    <div className={styles.meta}>
                      <span className={styles.typeTag}>{proj.badge}</span>
                      <span className={styles.slideIndex} aria-hidden>
                        0{i + 1} / 0{N}
                      </span>
                    </div>
                    <h3 id={`project-${proj.slug}`} className={styles.title}>
                      {proj.name}
                    </h3>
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
                    {note && <p className={styles.unavailableNote}>{note}</p>}
                  </div>

                  {/* Key facts first — scannable in seconds. The full write-up
                      replaces them on request, whole, never cut mid-sentence. */}
                  <div className={`${styles.slideRight} ${writeUpOpen ? styles.writeUpOpen : ""}`}>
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

                    <p id={writeUpId} className={styles.desc}>
                      {proj.technical}
                    </p>

                    <button
                      type="button"
                      className={styles.detailToggle}
                      aria-expanded={writeUpOpen}
                      aria-controls={writeUpId}
                      onClick={() => setWriteUpIdx((p) => (p === i ? null : i))}
                    >
                      {writeUpOpen ? "Back to key facts" : "Read the full write-up"}
                    </button>

                    <ul className={styles.stack} aria-label="Built with">
                      {proj.stack.map((t) => (
                        <li key={t} className={styles.tag}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className={styles.bottomUI} aria-hidden>
          <div className={styles.progressTrack}>
            <div ref={progressRef} className={styles.progressBar} />
          </div>
        </div>
      </section>
    </div>
  );
}
