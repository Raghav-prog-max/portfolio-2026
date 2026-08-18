type Gsap = typeof import("gsap").gsap;
type ScrollTriggerType = typeof import("gsap/ScrollTrigger").ScrollTrigger;

/**
 * GSAP is loaded on demand, never at module scope.
 *
 * Every consumer needs it only after mount (or on click), so keeping it out of
 * the initial chunk takes it off the critical path — the main chunk's parse and
 * execute was what largest paint was waiting behind. ScrollTrigger additionally
 * touches browser globals at import time and would break prerender.
 */
let gsapPromise: Promise<Gsap> | null = null;
let stPromise: Promise<ScrollTriggerType> | null = null;

export function loadGsap(): Promise<Gsap> {
  if (!gsapPromise) gsapPromise = import("gsap").then((m) => m.gsap);
  return gsapPromise;
}

export function loadScrollTrigger(): Promise<ScrollTriggerType> {
  if (!stPromise) {
    stPromise = Promise.all([loadGsap(), import("gsap/ScrollTrigger")]).then(
      ([gsap, mod]) => {
        gsap.registerPlugin(mod.ScrollTrigger);
        return mod.ScrollTrigger;
      },
    );
  }
  return stPromise;
}

/** Smooth-scroll the snap shell to a section index. Used by every CTA. */
export function scrollToSection(idx: number) {
  const scroller = document.querySelector("main");
  if (!scroller) return;
  loadGsap().then((gsap) => {
    gsap.to(scroller, {
      scrollTop: idx * window.innerHeight,
      duration: 1.0,
      ease: "power3.inOut",
    });
  });
}
