/**
 * Single source of truth for the home page's section anchors.
 *
 * Section order is the one the brief requires: engineering proof first,
 * commercial offer second — hero, about, work, skills, experience,
 * credentials, then services and contact. A recruiter can stop before
 * `services` and still have seen everything they came for.
 *
 * Every id here is set on a direct child of `<main>` (or on an element inside
 * one), and navigation resolves it with `scrollToSection` in `gsap.ts`, which
 * measures real layout. Sections are free to be taller than the viewport.
 *
 * Stacking: hero, about and the projects pin (`position: sticky`) with
 * z-index 2/3/4, so every later section carries a higher z-index
 * (see SkillsSection.module.css) or the pinned ones cover it.
 */
export const SECTION_IDS = {
  top: "top",
  about: "about",
  work: "work",
  skills: "skills",
  services: "services",
  experience: "experience",
  credentials: "credentials",
  contact: "contact",
} as const;

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS];

export const NAV_ITEMS: readonly { label: string; id: SectionId }[] = [
  { label: "About", id: SECTION_IDS.about },
  { label: "Work", id: SECTION_IDS.work },
  { label: "Skills", id: SECTION_IDS.skills },
  { label: "Experience", id: SECTION_IDS.experience },
  { label: "Services", id: SECTION_IDS.services },
  { label: "Contact", id: SECTION_IDS.contact },
];

const ALL_IDS = new Set<string>(Object.values(SECTION_IDS));

export function isSectionId(id: string): id is SectionId {
  return ALL_IDS.has(id);
}
