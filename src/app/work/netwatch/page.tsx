import type { Metadata } from "next";
import { Block, CaseStudyLayout, CTA } from "@/components/case-study/CaseStudy";
import styles from "@/styles/sections/CaseStudy.module.css";

export const metadata: Metadata = {
  title: "NetWatch case study — Raghav Sharma",
  description:
    "An intrusion-detection system built by a team of six for Microsoft Innovate 2026, and the evaluation fixes that stopped its numbers flattering it.",
};

/*
 * Results are from docs/model_card.md, generated from reports/metrics.json on
 * 7 Oct 2026, in github.com/Raghav-prog-max/Net-Watch (head 157f5d9). "I" is
 * used only for work in commits authored by Raghav; the rest is "we".
 */
export default function NetWatchCaseStudy() {
  return (
    <CaseStudyLayout slug="netwatch" cta={CTA.hire}>
      <Block label="The system">
        <p className={styles.para}>
          NetWatch watches network traffic for a security analyst. Two models score
          every flow: a LightGBM classifier that names five known attack families, and
          an Isolation Forest trained only on normal traffic, which asks whether a flow
          looks normal at all — the part meant to catch attacks nobody trained it on.
        </p>
        <p className={styles.para}>
          A classifier always answers with a class it knows, so a novel attack arrives
          with a confident, wrong name. An out-of-family check reports it as Unknown
          instead. An alert reaches the analyst when either model objects, carrying a
          severity, the features that drove it and a MITRE ATT&amp;CK technique; the
          analyst&apos;s decision is stored as the label for the next model. Nothing
          in the system blocks or drops traffic.
        </p>
      </Block>

      <Block label="My part">
        <p className={styles.para}>
          We were a team of six at Microsoft Innovate 2026, and I was one of the two
          who pitched it. I owned the integration: putting the trained models behind
          the FastAPI scoring service, connecting the dashboard to the live API, making
          the Docker Compose deployment actually run, and the CI that builds and tests
          all of it on every pull request. Teammates built the original backend and
          most of the dashboard&apos;s interface.
        </p>
        <p className={styles.para}>
          Most of my commits, though, were about one thing: finding the places where
          our numbers flattered the model.
        </p>
      </Block>

      <Block label="What we got wrong">
        <h3 className={styles.subhead}>Six ways the results looked better than they were.</h3>
        <p className={styles.para}>
          <strong>The headline counted one model.</strong> It said 42.9 false alerts
          per 10,000 normal flows, inside the 0.5% budget. But the system alerts when
          either model objects, and measured as a system it raised 109 — more than
          twice the budget. The report now leads with the system figure, and the team
          re-split the budget between the two models from a trade-off table I added.
        </p>
        <p className={styles.para}>
          <strong>The &ldquo;honest&rdquo; split leaked.</strong> Flows were split by
          five-minute block so that no moment appeared in both training and test. But
          an attack session runs 20 to 60 minutes, so neighbouring minutes of one
          session landed on both sides: 88% of attack test flows had a training flow
          of the same family within five minutes. Each family now runs train, gap,
          validate, gap, test in time order, and a test fails the build if it ever
          leaks again.
        </p>
        <p className={styles.para}>
          <strong>The demo replayed what the models had learned.</strong> About 80% of
          the &ldquo;live&rdquo; normal and known traffic came from the training and
          validation sets. It now replays only held-out flows.
        </p>
        <p className={styles.para}>
          <strong>Alerts showed the answer.</strong> The analyst&apos;s alert page
          displayed the ground-truth attack family, carried through from the replay
          tool. A real network tap has no such label, and showing it decides the
          triage. It is gone.
        </p>
        <p className={styles.para}>
          <strong>&ldquo;100% of never-seen attacks shown as Unknown&rdquo; rested on
          two flows</strong>, because only the share of those families that happened to
          land in the test split was scored. All 47 are scored now.
        </p>
        <p className={styles.para}>
          <strong>Some of the dashboard was made up.</strong> API endpoints returned
          hard-coded values — macro-F1 0.92, drift always &ldquo;Stable&rdquo; — so the
          dashboard could not be wrong in an interesting way. They now serve the real
          report, or say that there is none yet.
        </p>
      </Block>

      <Block label="What it catches">
        <p className={styles.para}>
          Trained and tested on CIC-IDS2017 — 2.56 million flows after cleaning — the
          full system raised <strong>37.9 false alerts per 10,000 normal flows</strong>,
          inside the budget of 50. End to end, macro-F1 is 0.700; the classifier on its
          own scores 0.934 across normal traffic and the five known families. Of the 47 flows from families it
          was never trained on, 23 raised an alert: all 11 Heartbleed flows and 12 of
          36 Infiltration.
        </p>
        <p className={styles.para}>
          The weak spot is reported first, not buried. Remove a family from training
          entirely and the system rarely finds it: 2.4% of PortScan, and none of Bot,
          which sits too close to normal traffic for either model to separate. Before
          trusting any of these figures, I re-derived every number our metrics code
          reports a second way, on a different dataset, NSL-KDD; they agreed.
        </p>
      </Block>
    </CaseStudyLayout>
  );
}
