import { projects } from "./content";

/**
 * Single source of truth for section indices (nav buttons scroll to these).
 *
 * Section order is the one the brief requires: engineering proof first,
 * commercial offer second. A recruiter can stop before `services` and still
 * have seen everything they came for.
 *
 * Layout: 0=intro 1=hero 2=about 3..3+P-1=projects, then skills, services,
 * experience, credentials, contact.
 *
 * Stacking matters as much as order: intro/hero/about/projects are
 * position:sticky with z-index 1/2/3/4, so every later section carries a higher
 * z-index (see SkillsSection.module.css) or the pinned ones cover it.
 */
const P = projects.length;

export const SECTION_INDEX = {
  intro: 0,
  hero: 1,
  about: 2,
  work: 3,
  skills: 3 + P,
  services: 4 + P,
  experience: 5 + P,
  credentials: 6 + P,
  contact: 7 + P,
} as const;

export const TOTAL_SECTIONS = SECTION_INDEX.contact + 1;

export const NAV_ITEMS = [
  { label: "About", idx: SECTION_INDEX.about },
  { label: "Work", idx: SECTION_INDEX.work },
  { label: "Skills", idx: SECTION_INDEX.skills },
  { label: "Services", idx: SECTION_INDEX.services },
  { label: "Experience", idx: SECTION_INDEX.experience },
  { label: "Contact", idx: SECTION_INDEX.contact },
] as const;
