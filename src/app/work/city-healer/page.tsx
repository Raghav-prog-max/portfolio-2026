import type { Metadata } from "next";
import Link from "next/link";
import { projects, type Destination } from "@/lib/content";
import styles from "@/styles/sections/CaseStudy.module.css";

export const metadata: Metadata = {
  title: "City Healer case study — Raghav Sharma",
  description:
    "A four-role healthcare platform, and the security audit that found nine ways to read another patient's records. What was broken, why, and how each fix works.",
};

const project = projects.find((p) => p.slug === "city-healer")!;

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

function LinkButton({ destination, solid }: { destination: Destination; solid?: boolean }) {
  if (!destination.verified) {
    return <span className={styles.unavailable}>{destination.reason}</span>;
  }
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

export default function CityHealerCaseStudy() {
  return (
    <article className={styles.page}>
      <div className={styles.inner}>
        <Link href="/" className={styles.back}>
          ← All work
        </Link>

        <p className={styles.badge}>{project.badge}</p>
        <h1 className={styles.title}>City Healer</h1>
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

        <div className={styles.actions}>
          <LinkButton destination={project.live} solid />
          <LinkButton destination={project.source} />
        </div>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>The problem</h2>
          <div>
            <p className={styles.para}>
              Care coordination fails in the gaps between parties. A patient does not
              know which hospital has a free bed; a hospital does not know a
              consultation happened elsewhere; a doctor writes a prescription the
              pharmacy never sees. City Healer models all four parties — patients,
              doctors, hospitals, admins — in one system so those handoffs are records
              rather than phone calls.
            </p>
            <p className={styles.para}>
              That design decision is also what makes it a genuinely hard security
              problem, which turned out to be the most useful thing about building it.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>Migrating off Firebase</h2>
          <div>
            <p className={styles.para}>
              It started on Firebase with Firestore. I moved it to SQLite behind an
              Express API with my own JWT auth, because the access rules I needed were
              relational: <em>a doctor may read a patient&apos;s records if an
              appointment links them</em>. Expressing that in security rules over
              documents meant duplicating relationships into every document and keeping
              the copies honest. In SQL it is a join.
            </p>
            <p className={styles.para}>
              The migration is the reason the authorisation model below can be written
              as a query rather than a pile of role checks — and the reason a doctor with
              no links sees nothing rather than everything.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>What I got wrong</h2>
          <div>
            <h3 className={styles.subhead}>
              An audit found nine ways to read another patient&apos;s records.
            </h3>
            <p className={styles.para}>
              This is the part worth reading. I audited the finished build and found nine
              blocking issues. Every one was reproduced against the running server before
              the fix and re-tested after.
            </p>
            <p className={styles.para}>
              <strong>
                The authentication middleware called <code>next()</code> when the
                Authorization header was absent.
              </strong> Not on failure — on absence. All
              36 API routes were reachable with no credentials at all. It now returns 401
              unless the route is on an explicit public allowlist, and that allowlist
              carries no patient data: registration, login, health, and the public
              hospital, doctor and medicine catalogues that make the landing page&apos;s
              bed census work without a session.
            </p>
            <p className={styles.para}>
              <strong>Any patient could make themselves an admin.</strong>{" "}
              <code>PUT /api/users/:uid</code> accepted a <code>role</code> field from
              any caller. Role changes now require ADMIN and are validated against an
              allowed set.
            </p>
            <p className={styles.para}>
              <strong>
                The records endpoint ran <code>SELECT *</code> with no filter.
              </strong> Every
              patient record, to anyone who asked. It is now scoped in SQL from the
              verified token: patients see their own, doctors see only patients they are
              linked to by an appointment, admins see all. Appointments, the queue and
              medicine orders had the same hole and the same fix. Emergency alerts —
              which carry name, phone and GPS — are now restricted to hospitals and
              admins, and chat requires being a party to that consultation.
            </p>
            <p className={styles.para}>
              <strong>There were guest-identity fallbacks throughout.</strong> An
              unverifiable token silently became a PATIENT; endpoints accepted
              <code> patientId</code> from the request body; strings like
              <code> &quot;guest-patient&quot;</code> and{" "}
              <code>&quot;anonymous-sos&quot;</code> stood in for real ownership. All
              removed. Ownership is now always derived from the verified token, never
              from request input. Anonymous access is opt-in behind{" "}
              <code>DEMO_MODE</code>, which defaults to false and binds the caller to a
              synthetic uid that matches no real patient, so ownership-scoped queries
              return nothing belonging to a real person.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>The lesson</h2>
          <div>
            <p className={styles.para}>
              Every one of those nine findings had the same shape: the interface enforced
              a rule the API had never been told about. The pages showed patients only
              their own records, so the system looked correct from the outside while the
              endpoints underneath were wide open.
            </p>
            <p className={styles.para}>
              Two habits came out of it that I now apply by default. Authorisation that
              lives only in the component tree is not authorisation — the server is the
              enforcement point and the client is a convenience. And access control
              should fail closed: a doctor account with no links sees zero records, which
              is the correct default for a system holding medical data.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>AI, kept server-side</h2>
          <div>
            <p className={styles.para}>
              Diagnostic suggestions run through Google&apos;s GenAI SDK on the server.
              The browser receives generated text and never a credential — the API key
              is not in the bundle, not in an environment variable prefixed for the
              client, and not retrievable by reading the network tab. Offline and
              failure paths fall back to canned responses rather than crashing the
              consultation view.
            </p>
          </div>
        </section>

        <div className={styles.cta}>
          <h2 className={styles.ctaTitle}>Need an application like this?</h2>
          <p className={styles.ctaBody}>
            Multi-user products with roles, real logic and an admin panel start at
            ₹60,000 and take three to six weeks.
          </p>
          <div className={styles.actions}>
            <Link href="/" className={`${styles.pillBtn} ${styles.pillSolid}`}>
              See what I offer <ArrowOut />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
