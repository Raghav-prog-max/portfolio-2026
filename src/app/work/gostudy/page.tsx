import type { Metadata } from "next";
import Link from "next/link";
import { projects, type Destination } from "@/lib/content";
import styles from "@/styles/sections/CaseStudy.module.css";

export const metadata: Metadata = {
  title: "GoStudy case study — Raghav Sharma",
  description:
    "How a school-supplies wholesaler in Kaithal got an online catalogue, a self-service admin panel, and a WhatsApp enquiry flow instead of a checkout.",
};

const project = projects.find((p) => p.slug === "gostudy")!;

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

export default function GoStudyCaseStudy() {
  return (
    <article className={styles.page}>
      <div className={styles.inner}>
        <Link href="/" className={styles.back}>
          ← All work
        </Link>

        <p className={styles.badge}>{project.badge}</p>
        <h1 className={styles.title}>GoStudy</h1>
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
          <h2 className={styles.blockLabel}>The client</h2>
          <div>
            <p className={styles.para}>
              Bansal Trading Company is a GST-registered school-supplies wholesaler in
              Kaithal, Haryana. They sell boards, slates, chalk, study tables and games
              to shops and institutions. Before this the business had no web presence —
              buyers found them by phone and word of mouth, and the product range lived
              in the owner&apos;s head and a set of photographs.
            </p>
            <p className={styles.para}>
              The constraint that shaped everything: the owner is not technical and was
              never going to call a developer every time a price changed. Whatever got
              built had to be something he could run himself, indefinitely, without me.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>The decision</h2>
          <div>
            <h3 className={styles.subhead}>No checkout. A WhatsApp enquiry instead.</h3>
            <p className={styles.para}>
              The obvious build was an online store with a cart and a payment gateway.
              That would have been the wrong product. Wholesale buyers do not purchase a
              single slate at list price — they ask for a rate on two hundred, negotiate
              on volume, and settle terms over a phone call. A cart button would have
              collected nothing and charged the client a gateway fee for the privilege.
            </p>
            <p className={styles.para}>
              So the catalogue ends in a bulk-enquiry flow that hands the buyer to
              WhatsApp with the product and quantity already filled in. It matches how
              the business already sells, which is why it gets used. That endpoint is
              public by necessity and sends email, so it is rate-limited per IP and per
              phone number to keep it from becoming someone else&apos;s mail server.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>The admin panel</h2>
          <div>
            <p className={styles.para}>
              The customer-facing catalogue is the smaller half of the build. The larger
              half is a custom authenticated CMS with tabs for products, categories,
              filters, price bands, the home page, enquiries and users — everything the
              owner needs in order never to file a support ticket.
            </p>
            <p className={styles.para}>
              Products carry a draft and publish state, so a half-finished listing is
              never visible to buyers. Images go through an upload pipeline onto a
              mounted volume rather than into the repository. Sessions are
              database-backed and store only the SHA-256 digest of the token, passwords
              are bcrypt-hashed, changing a password revokes every existing session, and
              repeated failed logins are throttled.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>What I got wrong</h2>
          <div>
            <p className={styles.para}>
              A security pass on the finished build found two real leaks worth recording.
              The products API returned unpublished drafts to anyone who asked — the page
              hid them, the endpoint did not — and the settings endpoint exposed internal
              enquiry-routing configuration publicly. Both were cases of the interface
              enforcing a rule the API had never been told about.
            </p>
            <p className={styles.para}>
              Both now branch on an admin check server-side. SVG was also removed from the
              upload allowlist, since a same-origin SVG can carry script and become stored
              XSS. The lesson generalises: authorisation that lives only in the component
              tree is not authorisation.
            </p>
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>Result</h2>
          <div>
            <p className={styles.para}>
              Live on Railway and in daily use — 20 products across 10 categories and
              three admin accounts at the time of writing. A health endpoint reports the
              resolved database and storage driver and returns 503 if either is
              misconfigured, so a broken deploy announces itself rather than quietly
              serving an empty catalogue.
            </p>
            <p className={styles.para}>
              The product count and the admin accounts have both grown since handover,
              without me touching it. That is the actual result: the brief was an owner
              who could run his own inventory, and the numbers moving on their own are
              the evidence it worked.
            </p>
          </div>
        </section>

        <div className={styles.cta}>
          <h2 className={styles.ctaTitle}>Need something similar?</h2>
          <p className={styles.ctaBody}>
            Catalogue sites and admin tools like this one start at ₹60,000 and take three
            to six weeks.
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
