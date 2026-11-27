import type { Metadata } from "next";
import { Block, CaseStudyLayout, CTA } from "@/components/case-study/CaseStudy";
import styles from "@/styles/sections/CaseStudy.module.css";

export const metadata: Metadata = {
  title: "Backstop case study — Raghav Sharma",
  description:
    "A revenue-recovery agent for the Razorpay AI Buildathon where the model proposes and a deterministic policy engine disposes — and the measurement that keeps its results honest.",
};

/*
 * Every figure here is from the public repository (README, ARCHITECTURE.md and
 * the commit history of github.com/Raghav-prog-max/backstop, head 2c9b465).
 * The batch numbers come from a synthetic generator, and the page says so.
 */
export default function BackstopCaseStudy() {
  return (
    <CaseStudyLayout slug="backstop" cta={CTA.aiFeatures}>
      <Block label="The brief">
        <p className={styles.para}>
          Track 03 of the Razorpay AI Buildathon asked for an agent that recovers
          revenue at risk: failed card payments, lapsed mandates, overdue invoices.
          The obvious build is a language model that writes better dunning emails.
        </p>
        <p className={styles.para}>
          None of the four acceptance criteria were about how good the messages read.
          They asked for money recovered across a batch, compliant escalation, stopping
          rules with an audit trail, and evidence beyond cherry-picked successes — all
          four about restraint and proof. So the design came down to one line:{" "}
          <strong>the model proposes; a deterministic policy engine disposes.</strong>
        </p>
      </Block>

      <Block label="Where the model may speak">
        <p className={styles.para}>
          Diagnosis runs in tiers, cheapest and most certain first. The card network
          often knows best: a Mastercard Merchant Advice Code 03 means never retry,
          and codes 24–30 give the retry time directly, so that advice outranks
          everything else. Then gateway codes, then a cohort model that learns during
          the batch.
        </p>
        <p className={styles.para}>
          Only the last tier calls a model — Claude, on the roughly 7% of cases whose
          code maps to nothing but which carry free text: a customer reply, a support
          note, a forwarded bank SMS. It must return one cause from a closed list and
          quote the text that proves it. If the quote is not actually in the text, the
          answer is discarded as <code>UNKNOWN</code>, whatever confidence it claims.
          It names a cause. It never chooses an action.
        </p>
      </Block>

      <Block label="Rules it cannot break">
        <p className={styles.para}>
          Whether to spend a message, a retry or a phone call is decided by eight
          versioned rules, PR-01 to PR-08, with four outcomes kept deliberately apart:{" "}
          <strong>deny</strong> this action on this channel, <strong>defer</strong>{" "}
          the right action to a better time (requeued, never dropped),{" "}
          <strong>suppress</strong> a case not worth working, and{" "}
          <strong>hard stop</strong> all contact. Collapsing them is how compliance
          bugs hide.
        </p>
        <p className={styles.para}>
          Every evaluation is written to an append-only ledger whether or not it
          allowed anything. So the audit trail is not instrumentation added afterwards:
          the &ldquo;Why not&rdquo; view — every case the engine declined and the exact
          rule that stopped it — is a read over the ledger, and any case can be
          replayed event by event. Dispatch goes through a transactional outbox keyed
          by an idempotency key, because contacting a customer twice is a compliance
          incident, not a bug.
        </p>
      </Block>

      <Block label="What I got wrong">
        <h3 className={styles.subhead}>
          Two rules were wrong, and one was hiding behind caution.
        </h3>
        <p className={styles.para}>
          When I checked every regulatory constant against its primary source, two
          TRAI rules failed. <strong>PR-01 refused any contact to a number on the
          Do-Not-Disturb registry</strong> — but DND scrubbing applies to promotional
          messages only. The rule was declining to tell customers that their
          subscription payment had failed: about 180 legitimate service messages in
          every 6,000-case batch. <strong>PR-02 applied a 9 a.m. window to every
          contact</strong>, when the promotional window opens at 10 and service
          messages are not confined to it at all.
        </p>
        <p className={styles.para}>
          Both came from one missing distinction, so service versus promotional is now
          a field on every action — defaulting to promotional, so a caller that forgets
          gets the safer treatment — and every regulatory value is pinned by a test
          that names its rule.
        </p>
        <p className={styles.para}>
          The second mistake was in the measurement. Escalating a case to a human
          ended it for the agent, and at first that also ended its chance to pay on its
          own — a chance its untouched twin in the holdout still had. The agent was
          being charged for recoveries it had handed away, and B2B receivables showed
          a flat lift until I corrected it. The fix was a measurement rule, not a
          tuning knob.
        </p>
      </Block>

      <Block label="Measuring it honestly">
        <p className={styles.para}>
          Every batch keeps an untouched holdout. Gross recovery credits the agent
          with everything the treated cases paid; only the gap over the holdout is
          attributable, and that is the headline. On a 6,000-case synthetic batch,
          51.9% of treated cases recovered against 25.3% of the holdout:{" "}
          <strong>a +26.6 percentage-point lift, ±3.8, significant at 95%.</strong>
        </p>
        <p className={styles.para}>
          The interval is Agresti–Caffo rather than Wald, because Wald collapses to ±0
          when a small cohort recovers all or nothing and calls a one-versus-one
          comparison significant. About two dozen slices — by cause, amount and issuer
          — are tested at once, so a Benjamini–Hochberg correction runs across all of
          them, and a slice that passes alone but not together is reported as chance.
          The rupee total carries its own bootstrap interval; at a 10% holdout that
          interval spans zero, because 580 cases cannot pin down a total built from
          invoices spanning four orders of magnitude, and the report says so on the
          line itself.
        </p>
      </Block>

      <Block label="Tuned to itself?">
        <p className={styles.para}>
          The simulator was calibrated by the same person who wrote the agent, so a
          lift measured only there is a fact about the repository. Two guards against
          that. The planner is told nothing about what works: there is no table of
          action effects in the code, only a posterior per case type, cause, action,
          template and stage that learns from outcomes, with Thompson sampling
          choosing among them.
        </p>
        <p className={styles.para}>
          And the batch is re-run in worlds that are deliberately wrong — customers
          who mostly fix themselves, actions that half work, templates with nothing to
          learn, buyers who break promises, customers who tire twice as fast, and all
          of it at once. The lift stayed significantly positive in every seed of all
          eight, and moved where it should: +17 points when most cases recover on
          their own, +14 when everything the agent does works half as well.
        </p>
      </Block>

      <Block label="Built to be checked">
        <p className={styles.para}>
          The core runs with no database, queue or API keys — the pipeline is
          standard-library Python — so anyone can reproduce the batch in one command.
          It is about 4,500 lines, with 168 tests that CI runs on Python 3.11, 3.12 and
          3.13. An optional FastAPI service and React console show the batch report,
          the Why-not view and ledger replay live.
        </p>
      </Block>
    </CaseStudyLayout>
  );
}
