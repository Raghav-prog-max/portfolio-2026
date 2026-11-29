import { services, process } from "@/lib/content";
import { SECTION_IDS } from "@/lib/sections";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SectionLink } from "@/components/ui/SectionLink";
import { ArrowUpRight, Check } from "@/components/ui/Icons";
import styles from "@/styles/sections/ServicesSection.module.css";

/** Server component — only ScrollReveal and the one CTA ship JS. */
export function ServicesSection() {
  return (
    <section id={SECTION_IDS.services} className={styles.section} aria-labelledby="services-heading">
      <div className={styles.inner}>
        <div className={styles.header}>
          <ScrollReveal className={styles.headBlock}>
            <span className={styles.label}>Services</span>
            <h2 id="services-heading" className={styles.heading}>
              Work with me
            </h2>
          </ScrollReveal>
          <p className={styles.intro}>
            I take on a small number of freelance projects alongside university.
            Fixed scope, fixed price, a date — no hourly billing surprises.
          </p>
        </div>

        <ScrollReveal className={styles.cards} stagger={0.12} y={34}>
          {services.map((service) => (
            <article key={service.title} className={styles.card}>
              <h3 className={styles.cardTitle}>{service.title}</h3>
              <p className={styles.cardPitch}>{service.plain}</p>

              <p className={styles.includesLabel}>Includes</p>
              <ul className={styles.includes}>
                {service.includes.map((item) => (
                  <li key={item} className={styles.includeItem}>
                    <Check className={styles.includeIcon} />
                    {item}
                  </li>
                ))}
              </ul>

              <div className={styles.cardFoot}>
                <span className={styles.timeline}>{service.timeline}</span>
                <span className={styles.price}>{service.price}</span>
              </div>
            </article>
          ))}
        </ScrollReveal>

        <div className={styles.processStrip}>
          {process.map((p) => (
            <div key={p.step} className={styles.step}>
              <div className={styles.stepBody}>
                <span className={styles.stepTitle}>{p.step}</span>
                <span className={styles.stepDesc}>{p.detail}</span>
              </div>
            </div>
          ))}
          <SectionLink id={SECTION_IDS.contact} className={styles.startBtn}>
            Start a project <ArrowUpRight />
          </SectionLink>
        </div>
      </div>
    </section>
  );
}
