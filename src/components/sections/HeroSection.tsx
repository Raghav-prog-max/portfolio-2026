import type { CSSProperties } from "react";
import Link from "next/link";
import { Github, LinkedIn, Envelope, ArrowUpRight } from "@/components/ui/Icons";
import { SectionLink } from "@/components/ui/SectionLink";
import { profile, display, proof, socials } from "@/lib/content";
import { SECTION_IDS } from "@/lib/sections";
import HeroBackground from "@/components/three/HeroBackground";
import styles from "@/styles/sections/HeroSection.module.css";

const SOCIAL_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  GitHub: Github,
  LinkedIn: LinkedIn,
};

/** Stagger for the CSS entrance; the global reduced-motion rule collapses it. */
const rise = (delay: number) => ({ "--rise-delay": `${delay}s` }) as CSSProperties;

/**
 * The first screen. Server component — only the WebGL backdrop and the two
 * in-page links ship JS.
 *
 * The entrance is CSS, not GSAP, so it runs at first paint instead of waiting
 * for hydration. The <h1> is the LCP element: it animates transform only and
 * never starts invisible.
 */
export function HeroSection() {
  return (
    <section
      id={SECTION_IDS.top}
      data-stack
      className={styles.section}
      aria-labelledby="hero-heading"
    >
      <HeroBackground />

      <div className={`${styles.socialSidebar} ${styles.riseSide}`} style={rise(0.7)}>
        <a href={`mailto:${profile.email}`} className={styles.socialLink} aria-label="Email">
          <Envelope size={15} />
          <span className={styles.socialLabel} aria-hidden>Email</span>
        </a>
        {socials.map((s) => {
          const Icon = SOCIAL_ICONS[s.label];
          return (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label={s.label}
            >
              {Icon && <Icon size={15} />}
              <span className={styles.socialLabel} aria-hidden>{s.label}</span>
            </a>
          );
        })}
      </div>

      <div className={styles.layout}>
        <div className={styles.content}>
          <p className={`${styles.greeting} ${styles.rise}`} style={rise(0)}>
            <span className={styles.greetText}>{display.eyebrow}</span>
            <span className={styles.roleText}>{profile.role}</span>
          </p>

          <h1 id="hero-heading" className={styles.name}>
            <span>{profile.first}</span>
            <span>{profile.last}</span>
          </h1>

          <p className={`${styles.headline} ${styles.rise}`} style={rise(0.2)}>
            {profile.headline}
          </p>

          <ul className={`${styles.pills} ${styles.rise}`} style={rise(0.3)}>
            {display.heroPills.map((tag) => (
              <li key={tag} className={styles.pill}>{tag}</li>
            ))}
          </ul>

          <div className={`${styles.ctaRow} ${styles.rise}`} style={rise(0.4)}>
            <SectionLink id={SECTION_IDS.work} className={styles.viewBtn}>
              See the work <ArrowUpRight />
            </SectionLink>
            <SectionLink id={SECTION_IDS.services} className={styles.hireBtn}>
              Hire me for a project <ArrowUpRight />
            </SectionLink>
          </div>

          <dl className={`${styles.stats} ${styles.rise}`} style={rise(0.5)}>
            {display.stats.map((s) => (
              <div key={s.label} className={styles.statCard}>
                <dt className={styles.statLabel}>{s.label}</dt>
                <dd className={styles.statValue}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.cardsCol}>
          {/* Proof line — above the fold, names the most recent shipped client project. */}
          <div className={`${styles.taglineCard} ${styles.riseSide}`} style={rise(0.45)}>
            <p className={styles.taglineText}>
              {proof.lead}{" "}
              <span className={styles.taglineAccent}>{proof.project}</span>, {proof.description}
            </p>
            <Link href={proof.caseStudy.href} className={styles.proofLink}>
              {proof.caseStudy.label} <ArrowUpRight />
            </Link>
          </div>

          <div className={`${styles.availCard} ${styles.riseSide}`} style={rise(0.6)}>
            <div className={styles.availHeader}>
              <span className={styles.availDot} aria-hidden />
              <span className={styles.availStatus}>Open to work</span>
            </div>
            <p className={styles.locationLine}>Summer 2027 internships</p>
            <p className={styles.locationLine}>Taking freelance projects now</p>
            <p className={styles.locationLineMuted}>Based in {profile.location}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
