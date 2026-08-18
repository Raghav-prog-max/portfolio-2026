import Image from "next/image";
import { experience } from "@/lib/content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import styles from "@/styles/sections/WorkExperienceSection.module.css";

/** Server component — only ScrollReveal ships JS. */
export function ExperienceSection() {
  return (
    <section className={styles.section} aria-labelledby="experience-heading">
      <div className={styles.bgImg} aria-hidden>
        <Image
          src="/assets/work-experience.webp"
          alt=""
          fill
          quality={70}
          sizes="100vw"
          className={styles.bgImgEl}
        />
      </div>

      <div className={styles.header}>
        <h2 id="experience-heading" className={styles.label}>
          Experience
        </h2>
        <span className={styles.labelRight}>Ordered by relevance</span>
      </div>

      <div className={styles.timeline}>
        <div className={styles.timelineBody}>
          <div className={styles.snakeLine} />

          <ScrollReveal className={styles.entries} stagger={0.1} y={28}>
            {experience.map((role) => (
              <div key={role.org} className={styles.entry}>
                <div className={styles.dot}>
                  <span className={styles.dotNum} aria-hidden>
                    {role.org[0]}
                  </span>
                </div>

                <div className={styles.card}>
                  <div className={styles.cardHead}>
                    <span className={styles.period}>{role.period}</span>
                    <span className={styles.typeTag}>{role.type}</span>
                  </div>
                  <h3 className={styles.company}>{role.org}</h3>
                  <p className={styles.role}>{role.title}</p>
                  <ul className={styles.bullets}>
                    {role.points.map((point) => (
                      <li key={point} className={styles.bullet}>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
