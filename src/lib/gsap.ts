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

/**
 * Where a section starts in `<main>`'s normal flow.
 *
 * `offsetTop` cannot be used: the pinned sections are `position: sticky`, and a
 * stuck element reports where it is painted, not where it sits in the flow.
 * Sticky never changes layout, so the flow position is simply the summed
 * height of every earlier child of the scroller.
 */
function flowOffset(target: HTMLElement, scroller: HTMLElement): number | null {
  let child: HTMLElement | null = target;
  while (child && child.parentElement !== scroller) child = child.parentElement;
  if (!child) return null;

  let top = 0;
  for (let el = scroller.firstElementChild; el && el !== child; el = el.nextElementSibling) {
    top += (el as HTMLElement).offsetHeight;
  }
  return top;
}

/**
 * Scroll the page shell to the section with this id. Used by the navbar and
 * every in-page CTA. Returns false when there is nothing to scroll to (for
 * example on a case-study route), so a link can fall back to its href.
 */
export function scrollToSection(id: string, { instant = false } = {}): boolean {
  const scroller = document.querySelector("main");
  const target = document.getElementById(id);
  if (!scroller || !target) return false;

  const top = flowOffset(target, scroller);
  if (top === null) return false;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (instant || reduced) {
    scroller.scrollTop = top;
    return true;
  }

  loadGsap().then((gsap) => {
    gsap.to(scroller, { scrollTop: top, duration: 1.0, ease: "power3.inOut" });
  });
  return true;
}
