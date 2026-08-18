import Image from "next/image";
import { profile, socials, skillGroups } from "@/lib/content";
import { Github, LinkedIn, Envelope } from "@/components/ui/Icons";
import { TypewriterBio } from "@/components/ui/TypewriterBio";
import styles from "@/styles/sections/AboutSection.module.css";

const SOCIAL_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  GitHub: Github,
  LinkedIn: LinkedIn,
};

/** Flattened, de-duplicated skill list for the marquee. */
const MARQUEE = Array.from(
  new Set(skillGroups.flatMap((g) => g.items)),
).slice(0, 16);

/** Server component — only the typewriter ships JS. */
export function AboutSection() {
  return (
    <section className={styles.section} aria-labelledby="about-heading">
      {/* Photo, signature, socials */}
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
          <p className={styles.signature}>{profile.first}</p>
        </div>

        <div className={styles.socials}>
          <a
            href={`mailto:${profile.email}`}
            className={styles.socialLink}
            aria-label="Email"
          >
            <Envelope />
          </a>
          {socials.map((s) => {
            const Icon = SOCIAL_ICONS[s.label];
            return (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className={styles.socialLink}
              >
                {Icon && <Icon />}
              </a>
            );
          })}
        </div>
      </div>

      {/* Label, marquee, bio */}
      <div className={styles.content}>
        <h2 id="about-heading" className={styles.whoLabel}>
          Who I am
        </h2>

        <div className={styles.marqueeWrap} aria-hidden>
          <div className={styles.marqueeTrack}>
            {[...MARQUEE, ...MARQUEE].map((item, i) => (
              <span key={i} className={styles.marqueeItem}>
                {item}
                <span className={styles.marqueeDot}>·</span>
              </span>
            ))}
          </div>
        </div>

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
