import Image from "next/image";
import { profile } from "@/lib/content";
import { SECTION_IDS } from "@/lib/sections";
import { TypewriterBio } from "@/components/ui/TypewriterBio";
import styles from "@/styles/sections/AboutSection.module.css";

/**
 * Server component — only the typewriter ships JS.
 *
 * No social icons here: the hero carries them at the top of the page and the
 * footer at the bottom; a third set in between was repetition.
 */
export function AboutSection() {
  return (
    <section
      id={SECTION_IDS.about}
      data-stack
      className={styles.section}
      aria-labelledby="about-heading"
    >
      {/* Photo and signature */}
      <div className={styles.photoCol}>
        <div className={styles.photoWrap}>
          <div className={styles.photoFrame}>
            <Image
              src="/assets/about.webp"
              alt={`${profile.name} speaking at a campus event`}
              fill
              quality={80}
              sizes="(min-width: 768px) 30vw, 100vw"
              className={styles.photoImg}
            />
          </div>
          <p className={styles.signature} aria-hidden>{profile.first}</p>
        </div>
      </div>

      {/* Same heading pattern as every other section: label, then title. */}
      <div className={styles.content}>
        <p className={styles.eyebrow}>About</p>
        <h2 id="about-heading" className={styles.heading}>
          Who I am
        </h2>

        <TypewriterBio
          paragraphs={profile.bio}
          classNames={{
            wrap: styles.bioWrap,
            bio: styles.bio,
            typed: styles.typed,
            untyped: styles.untyped,
            lastTyped: styles.lastTyped,
          }}
        />
      </div>
    </section>
  );
}
