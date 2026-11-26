# portfolio-2026

Personal site for Raghav Sharma — cloud & full stack engineer, Bennett University.

**Live: https://portfolio-2026-pearl-eight.vercel.app**

| | |
|---|---|
| Case study | [/work/gostudy](https://portfolio-2026-pearl-eight.vercel.app/work/gostudy) |
| Case study | [/work/city-healer](https://portfolio-2026-pearl-eight.vercel.app/work/city-healer) |

## The rule this site is built around

Every external destination is modelled as a `Destination` in
[`src/lib/content.ts`](src/lib/content.ts), and it is one of exactly two things:

```ts
type Destination =
  | { verified: true;  label: string; href: string }
  | { verified: false; label: string; reason: string }
```

A verified destination renders as a link. An unverified one renders as plain
text stating why it is not reachable — never as a link, never with the marker.
There is deliberately no third state, and no styling path from "unverified" to
"looks clickable".

This exists because the previous version of this site shipped "Live Demo"
buttons that pointed at a GitHub profile root. A dead link on a portfolio costs
more credibility than the missing project would have.

Current verified links: the GoStudy deployment, and City Healer's deployment and
source. Currently unverified and stated as such: GoStudy's source (private client
repository), NeuroFS-DOS (not yet deployed or published), and the Credly
credential links.

## Stack

Next.js 16 (App Router) · TypeScript · CSS Modules · GSAP · Three.js

Deployed on Vercel. Every route is statically prerendered.

## Architecture notes

- **Scroll shell.** `SnapScroller` owns a GSAP-driven `goTo(idx)` scroller.
  Wheel deltas accumulate against a threshold so one trackpad flick advances
  exactly one section rather than stampeding through several, and the gesture
  falls through to any inner region that still has room to scroll.
- **Section stacking is load-bearing.** The intro, hero, about and projects
  sections are `position: sticky` with z-index 1–4 — each pins while the next
  slides over it. Every later section therefore carries a higher z-index
  (Skills 5 … Contact 9). A new section without one renders *underneath* the
  pinned sections.
- **Indices live in one place.** `src/lib/sections.ts` exports `SECTION_INDEX`
  and `TOTAL_SECTIONS`; the page and the navbar both read it, so they cannot
  drift apart.
- **Deferred hydration.** The page is a Server Component. Only the shell and the
  genuinely interactive sections are client code — Skills, Services, Experience,
  Credentials and Contact render on the server and ship no component JS of their
  own, with a single shared `ScrollReveal` island for their animations.
- **Motion is opt-out everywhere.** Every animated component checks
  `prefers-reduced-motion`; the Three.js renderer is never even constructed.

## Local development

```bash
npm install
npm run dev
```

`SITE_URL` resolves from `NEXT_PUBLIC_SITE_URL`, falling back to Vercel's
injected production hostname, falling back to the custom domain. The three never
disagree, so canonical links, the sitemap and OG tags always point at the origin
actually serving the page.
