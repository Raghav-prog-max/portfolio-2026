import { education, certifications, achievements } from "@/lib/content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import styles from "@/styles/sections/CredentialsSection.module.css";

/** Server component — only ScrollReveal ships JS. */
export function CredentialsSection() {
  return (
    <section className={styles.section} aria-labelledby="credentials-heading">
      <div className={styles.inner}>
        <ScrollReveal>
          <span className={styles.label}>Credentials</span>
          <h2 id="credentials-heading" className={styles.heading}>
            Education, achievements and certifications
          </h2>
        </ScrollReveal>

        <ScrollReveal className={styles.education}>
          <p className={styles.railLabel}>Education</p>
          <div>
            <h3 className={styles.degree}>{education.degree}</h3>
            <p className={styles.institution}>
              {education.institution} · {education.period}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal className={styles.achievements}>
          <p className={styles.railLabel}>Achievements</p>
          <ul className={styles.achievementList}>
            {achievements.map((item) => (
              <li key={item} className={styles.achievementItem}>
                {item}
              </li>
            ))}
          </ul>
        </ScrollReveal>

        <ScrollReveal as="ul" className={styles.certList} stagger={0.07} y={18}>
          {certifications.map((cert) => (
            <li key={cert.title} className={styles.certItem}>
              <span className={styles.certTitle}>{cert.title}</span>
              <span className={styles.certIssuer}>{cert.issuer}</span>
              {cert.credential.verified ? (
                <a
                  href={cert.credential.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.certLink}
                >
                  <span className={styles.verifiedDot} aria-hidden />
                  {cert.credential.label}
                </a>
              ) : (
                <span className={styles.certYear}>{cert.year}</span>
              )}
            </li>
          ))}
        </ScrollReveal>

        <p className={styles.pending}>
          Credential links appear here once the Credly URLs are added.
        </p>
      </div>
    </section>
  );
}
