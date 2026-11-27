import type { ReactNode } from "react";
import Link from "next/link";
import { projects, type Destination, type Project } from "@/lib/content";
import styles from "@/styles/sections/CaseStudy.module.css";

/**
 * Shared shell for every /work/<slug> case study.
 *
 * The header — badge, title, plain-English lede, key facts and any verified
 * links — comes from the project's entry in content.ts, so a case study can
 * never disagree with its slide on the home page. Each page supplies only its
 * prose, as <Block>s, and its closing call to action.
 */

function ArrowOut() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2 10L10 2M10 2H4M10 2V8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Only a checked, resolving destination renders, as a button. An unverified
 * one renders nothing here: the key-facts table already states why.
 */
function LinkButton({ destination, solid }: { destination: Destination; solid?: boolean }) {
  if (!destination.verified) return null;
  return (
    <a
      href={destination.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.pillBtn} ${solid ? styles.pillSolid : ""}`}
    >
      {destination.label} <ArrowOut />
    </a>
  );
}

/** One titled section of a case study: label on the left, prose on the right. */
export function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className={styles.block}>
      <h2 className={styles.blockLabel}>{label}</h2>
      <div>{children}</div>
    </section>
  );
}

/** Look a project up by slug, failing the build if the slug is wrong. */
export function getProject(slug: string): Project {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`No project with slug "${slug}" in content.ts`);
  return project;
}

/** Previous and next case study, in the same order as the Work section. */
function siblings(slug: string) {
  const withStudies = projects.filter((p) => p.caseStudy);
  const i = withStudies.findIndex((p) => p.slug === slug);
  return {
    prev: i > 0 ? withStudies[i - 1] : undefined,
    next: i >= 0 && i < withStudies.length - 1 ? withStudies[i + 1] : undefined,
  };
}

export function CaseStudyLayout({
  slug,
  cta,
  children,
}: {
  slug: string;
  cta: { title: string; body: string; label: string; href: string };
  children: ReactNode;
}) {
  const project = getProject(slug);
  const { prev, next } = siblings(slug);

  return (
    <article className={styles.page}>
      <div className={styles.inner}>
        <Link href="/#work" className={styles.back}>
          ← All work
        </Link>

        <p className={styles.badge}>{project.badge}</p>
        <h1 className={styles.title}>{project.name}</h1>
        <p className={styles.lede}>{project.plain}</p>

        <dl className={styles.spec}>
          {project.spec.map((row) => (
            <div key={row.key} className={styles.specRow}>
              <dt className={styles.specKey}>{row.key}</dt>
              <dd className={styles.specVal}>
                {row.value}
                {row.destination?.verified && (
                  <a
                    href={row.destination.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.specLink}
                  >
                    <span className={styles.verifiedDot} aria-hidden />
                    {row.destination.label}
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>

        {(project.live.verified || project.source.verified) && (
          <div className={styles.actions}>
            <LinkButton destination={project.live} solid />
            <LinkButton destination={project.source} />
          </div>
        )}

        {children}

        <div className={styles.cta}>
          <h2 className={styles.ctaTitle}>{cta.title}</h2>
          <p className={styles.ctaBody}>{cta.body}</p>
          <div className={styles.actions}>
            <Link href={cta.href} className={`${styles.pillBtn} ${styles.pillSolid}`}>
              {cta.label} <ArrowOut />
            </Link>
          </div>
        </div>

        {(prev || next) && (
          <nav className={styles.siblings} aria-label="More case studies">
            {prev?.caseStudy ? (
              <Link href={prev.caseStudy.href} className={styles.sibling}>
                <span className={styles.siblingDir}>← Previous</span>
                <span className={styles.siblingName}>{prev.name}</span>
              </Link>
            ) : (
              <span />
            )}
            {next?.caseStudy && (
              <Link
                href={next.caseStudy.href}
                className={`${styles.sibling} ${styles.siblingNext}`}
              >
                <span className={styles.siblingDir}>Next →</span>
                <span className={styles.siblingName}>{next.name}</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </article>
  );
}

/** Call-to-action presets, matching the Services section's real offers. */
export const CTA = {
  catalogue: {
    title: "Need something similar?",
    body: "Catalogue sites and admin tools like this one start at ₹60,000 and take three to six weeks.",
    label: "See what I offer",
    href: "/#services",
  },
  aiFeatures: {
    title: "Want AI in your product without giving it the keys?",
    body: "Chat, summarisation, document Q&A or intent-driven automation added to software you already run, with the model's output checked before anything acts on it. From ₹30,000, one to three weeks.",
    label: "See what I offer",
    href: "/#services",
  },
  webApp: {
    title: "Need an application like this?",
    body: "Multi-user products with roles, real logic and an admin panel start at ₹60,000 and take three to six weeks.",
    label: "See what I offer",
    href: "/#services",
  },
  hire: {
    title: "Hiring for a Summer 2027 internship?",
    body: "I reply to every email within a day, and the résumé has the rest of the work.",
    label: "Get in touch",
    href: "/#contact",
  },
} as const;
