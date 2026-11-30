# portfolio-2026

Personal site for Raghav Sharma — cloud & full stack engineer, Bennett University.

**Live: https://portfolio-2026-pearl-eight.vercel.app**

| | |
|---|---|
| Case study | [/work/gostudy](https://portfolio-2026-pearl-eight.vercel.app/work/gostudy) |
| Case study | [/work/backstop](https://portfolio-2026-pearl-eight.vercel.app/work/backstop) |
| Case study | [/work/neurofs-dos](https://portfolio-2026-pearl-eight.vercel.app/work/neurofs-dos) |
| Case study | [/work/city-healer](https://portfolio-2026-pearl-eight.vercel.app/work/city-healer) |
| Case study | [/work/netwatch](https://portfolio-2026-pearl-eight.vercel.app/work/netwatch) |
| Case study | [/work/deep-shield](https://portfolio-2026-pearl-eight.vercel.app/work/deep-shield) |

Every case study uses `CaseStudyLayout` (`src/components/case-study/`): the
header and key facts come from the project's entry in `content.ts`, so a case
study cannot disagree with its slide. A page supplies only its prose blocks and
a closing call to action. Facts in a case study are taken from that project's
own repository — its docs, tests and commit history — and nothing else.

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

Current verified links (checked 27 Nov 2026): the public source of Backstop,
NeuroFS-DOS, City Healer, NetWatch and Deep Shield. Currently unverified and stated as such:
the GoStudy and City Healer deployments (Railway returns "Application not
found"), GoStudy's source (private client repository), every other live demo
(not deployed), and the Credly credential links.

## Stack

Next.js 16 (App Router) · TypeScript · CSS Modules · GSAP · Three.js

Deployed on Vercel. Every route is statically prerendered.

The Vercel project is connected to this repository: every push to `main`
deploys to production, and every other branch or pull request gets a preview
deployment (behind Vercel login). Pull requests from forks wait for approval
before they build. A manual deploy still works with
`vercel deploy --scope raghav-prog-maxs-projects` (add `--prod` for
production); the scope is required, because the local link alone is refused.

## Architecture notes

- **Scroll shell.** `PageScroller` makes `<main>` the scroll container and
  leaves scrolling native — wheel, trackpad, touch, keyboard and a visible
  scrollbar, with no snapping. The project slides' ScrollTrigger, the reveals,
  the navbar and the nav links all read or drive `<main>`'s `scrollTop`.
- **Sections size to their content.** Every section is `min-height: 100vh`,
  never a fixed height with `overflow: hidden`, so nothing is clipped on a short
  screen or at a large text size.
- **Selected work has two layouts.** By default the projects stack
  vertically, one screen each — what phones, reduced-motion visitors and
  no-JS visitors get, with every slide fully readable. On a wide screen with
  motion allowed, `ProjectsSection` sets `data-mode="horizontal"`: the section
  pins, the track scrolls sideways, scrolling settles on the nearest project,
  and tabbing into a project scrolls to it. Switching layouts never moves what
  the visitor is looking at.
- **Section order is proof first, offer second:** hero, about, work, skills,
  experience, credentials, then services and contact.
- **Section stacking is load-bearing.** The hero and about sections
  (`data-stack`) and the pinned projects are `position: sticky` with z-index
  2–4 — each pins while the next slides over it. `PageScroller` sets each
  `data-stack` section's `top` to `min(0, viewport − height)`, so one taller
  than the viewport scrolls fully into view before it pins. Every later section
  carries a higher z-index (Skills 5 … Contact 9); a new section without one
  renders *underneath* the pinned sections.
- **Navigation is by id, not index.** `src/lib/sections.ts` lists the section
  ids. Nav items and CTAs are real `<a href="#id">` links (`SectionLink`):
  shareable, openable in a new tab, and working without JS. `scrollToSection`
  measures each section's position in the flow rather than assuming one
  viewport per section, and `/#work` from another page lands on that section.
- **Visibility is observed, not computed.** `ScrollReveal`, `TypewriterBio`
  and `ContactVideo` use an `IntersectionObserver` rooted on `<main>`, so they
  stay correct however tall a section grows.
- **Deferred hydration.** The page is a Server Component, and so is the hero.
  Only the shell, the WebGL backdrop, the project slides and small islands
  (`SectionLink`, `ScrollReveal`, the typewriter, the contact video) ship
  component JS.
- **Contrast floor.** Orange text on a light surface uses `--accent-ink`, never
  `--accent`; labels never go below 12px (`--text-small`); the focus ring is
  two-tone so it reads on the orange hero, white, cream and near-black alike.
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
