"use client";

import { useEffect, useRef, Fragment } from "react";
import Link from "next/link";
import { Github, LinkedIn, Envelope, ArrowUpRight } from "@/components/ui/Icons";
import { loadGsap, scrollToSection } from "@/lib/gsap";
import { profile, display, proof, socials } from "@/lib/content";
import { SECTION_INDEX } from "@/lib/sections";
import HeroBackground from "@/components/three/HeroBackground";
import styles from "@/styles/sections/HeroSection.module.css";

const SOCIAL_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  GitHub: Github,
  LinkedIn: LinkedIn,
};

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const greetRef = useRef<HTMLParagraphElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const firstName = useRef<HTMLParagraphElement>(null);
  const lastName = useRef<HTMLParagraphElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const langsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const proofRef = useRef<HTMLDivElement>(null);
  const availRef = useRef<HTMLDivElement>(null);
  const socialRef = useRef<HTMLDivElement>(null);

  function scrollTo(idx: number) {
    scrollToSection(idx);
  }

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fadeY = [
      greetRef.current, roleRef.current, firstName.current, lastName.current,
      pillsRef.current, langsRef.current, ctaRef.current, statsRef.current,
    ].filter(Boolean);
    const fadeX = [proofRef.current, availRef.current].filter(Boolean);

    let observer: IntersectionObserver | null = null;
    let tl: gsap.core.Timeline | null = null;
    let cancelled = false;

    loadGsap().then((gsap) => {
      if (cancelled) return;

      gsap.set(fadeY, { opacity: 0, y: 30 });
      gsap.set(fadeX, { opacity: 0, x: 20 });
      if (socialRef.current) gsap.set(socialRef.current, { opacity: 0, x: -20 });

      tl = gsap.timeline({ paused: true });
      tl.to(greetRef.current,  { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" })
        .to(roleRef.current,   { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.3")
        .to(firstName.current, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.2")
        .to(lastName.current,  { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.4")
        .to(pillsRef.current,  { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.3")
        .to(langsRef.current,  { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.3")
        .to(ctaRef.current,    { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, "-=0.2")
        .to(statsRef.current,  { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.2")
        .to(proofRef.current,  { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }, "-=0.5")
        .to(availRef.current,  { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }, "-=0.3")
        .to(socialRef.current, { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }, "-=0.4");

      observer = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            tl?.play();
            observer?.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      observer.observe(section);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      tl?.kill();
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Introduction summary">
      <HeroBackground />

      <div ref={socialRef} className={styles.socialSidebar}>
        <a href={`mailto:${profile.email}`} className={styles.socialLink} aria-label="Email">
          <Envelope size={15} />
          <span className={styles.socialLabel}>Email</span>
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
              <span className={styles.socialLabel}>{s.label}</span>
            </a>
          );
        })}
      </div>

      <div className={styles.content}>
        <div className={styles.greeting}>
          <p ref={greetRef} className={styles.greetText}>
            {display.eyebrow}
          </p>
          <p ref={roleRef} className={styles.roleText}>
            {profile.role}
          </p>
        </div>

        <div className={styles.nameBlock}>
          <p ref={firstName} className={styles.name}>{profile.first}</p>
          <p ref={lastName} className={styles.name}>{profile.last}</p>
        </div>

        <div ref={pillsRef} className={styles.pills}>
          {display.heroPills.map((tag, i) => (
            <Fragment key={tag}>
              <span className={styles.pill}>{tag}</span>
              {i < display.heroPills.length - 1 && (
                <span className={styles.pillDot} aria-hidden="true" />
              )}
            </Fragment>
          ))}
        </div>

        <div ref={langsRef} className={styles.langs}>
          {display.languages.map((lang) => (
            <span key={lang} className={styles.langChip}>{lang}</span>
          ))}
        </div>

        <div ref={ctaRef} className={styles.ctaRow}>
          <button
            type="button"
            className={styles.viewBtn}
            onClick={() => scrollTo(SECTION_INDEX.work)}
          >
            See the work <ArrowUpRight />
          </button>
          <button
            type="button"
            className={styles.hireBtn}
            onClick={() => scrollTo(SECTION_INDEX.services)}
          >
            Hire me for a project <ArrowUpRight />
          </button>
        </div>

        <div ref={statsRef} className={styles.stats}>
          {display.stats.map((s) => (
            <div key={s.label} className={styles.statCard}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.cardsCol}>
        {/* Proof line — above the fold, names the most recent shipped client project. */}
        <div ref={proofRef} className={styles.taglineCard}>
          <p className={styles.taglineText}>
            {proof.lead}{" "}
            <span className={styles.taglineAccent}>{proof.project}</span>, {proof.description}
          </p>
          <Link href={proof.caseStudy.href} className={styles.proofLink}>
            {proof.caseStudy.label} <ArrowUpRight />
          </Link>
        </div>

        <div ref={availRef} className={styles.availCard}>
          <div className={styles.availHeader}>
            <span className={styles.availDot} />
            <span className={styles.availStatus}>Open to work</span>
          </div>
          <p className={styles.locationLine}>Summer 2027 internships</p>
          <p className={styles.locationLine}>Taking freelance projects now</p>
          <p className={styles.locationLineMuted}>Based in {profile.location}</p>
        </div>
      </div>
    </section>
  );
}

