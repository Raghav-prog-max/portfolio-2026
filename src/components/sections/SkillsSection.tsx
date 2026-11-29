import { skillGroups } from "@/lib/content";
import { SECTION_IDS } from "@/lib/sections";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import styles from "@/styles/sections/SkillsSection.module.css";

/** Server component — only ScrollReveal ships JS. */
export function SkillsSection() {
  return (
    <section id={SECTION_IDS.skills} className={styles.section} aria-labelledby="skills-heading">
      <div className={styles.inner}>
        <ScrollReveal className={styles.header}>
          <span className={styles.label}>Skills</span>
          <h2 id="skills-heading" className={styles.heading}>
            What I work with
          </h2>
          <p className={styles.intro}>
            The stack behind the projects, grouped the way I use it.
          </p>
        </ScrollReveal>

        <ScrollReveal as="dl" className={styles.groups} stagger={0.08}>
          {skillGroups.map((group) => (
            <div key={group.label} className={styles.row}>
              <dt className={styles.groupLabel}>{group.label}</dt>
              <dd className={styles.chips}>
                {group.items.map((item) => (
                  <span key={item} className={styles.chip}>
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
