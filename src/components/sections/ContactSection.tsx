import Image from "next/image";
import { profile, socials, bookingLink } from "@/lib/content";
import { SECTION_IDS } from "@/lib/sections";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ContactVideo } from "@/components/ui/ContactVideo";
import { ArrowUpRight } from "@/components/ui/Icons";
import styles from "@/styles/sections/ContactSection.module.css";

/** Server component — only ScrollReveal and the lazy video ship JS. */
export function ContactSection() {
  const year = new Date().getFullYear();

  return (
    <section id={SECTION_IDS.contact} className={styles.section} aria-labelledby="contact-heading">
      <div className={styles.bgMedia}>
        <Image
          src="/assets/footer.png"
          alt=""
          fill
          quality={65}
          sizes="100vw"
          className={styles.bgImage}
          aria-hidden
        />
      </div>
      <ContactVideo videoClassName={styles.bgVideo} buttonClassName={styles.videoToggle} />
      <div className={styles.vignette} aria-hidden />

      <ScrollReveal className={styles.inner} y={26}>
        <span className={styles.eyebrow}>Contact</span>

        <h2 id="contact-heading" className={styles.heading}>
          Tell me what you need <span className={styles.accent}>built</span>
        </h2>

        <p className={styles.body}>
          Hiring for a summer internship, or running a business that needs a site or
          an internal tool? Send me the details. I reply within a day.
        </p>

        <div className={styles.actions}>
          <a
            href={`mailto:${profile.email}`}
            className={`${styles.pillBtn} ${styles.pillBtnSolid}`}
          >
            Email me <ArrowUpRight />
          </a>
          {bookingLink.verified && (
            <a
              href={bookingLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.pillBtn}
            >
              {bookingLink.label} <ArrowUpRight />
            </a>
          )}
          <a
            href={profile.resume}
            download
            className={`${styles.pillBtn} ${styles.pillBtnGhost}`}
          >
            Download résumé
          </a>
        </div>
      </ScrollReveal>

      <div className={styles.bottomBar}>
        <span>
          © {year} {profile.name} · {profile.location}
        </span>
        <div className={styles.socialRow}>
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
