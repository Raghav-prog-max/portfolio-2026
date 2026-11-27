import type { Metadata } from "next";
import { Block, CaseStudyLayout, CTA } from "@/components/case-study/CaseStudy";
import styles from "@/styles/sections/CaseStudy.module.css";

export const metadata: Metadata = {
  title: "Deep Shield case study — Raghav Sharma",
  description:
    "A team-built media-analysis system for human review. My part: the backend, the threat and video-event engines, the job queue, reports and deployment — and what I caught before release.",
};

/*
 * A team project. "I" covers only work in Raghav's own commits to
 * github.com/Raghav-prog-max/deep-shield (backend, M01 and M03 engines, the
 * linker, jobs, reports, deployment, status and release verification) and the
 * OpenVINO prototype benchmarked on his laptop on 8 Nov 2026. The deepfake and
 * forensics modules and all model training are credited to teammates.
 */
export default function DeepShieldCaseStudy() {
  return (
    <CaseStudyLayout slug="deep-shield" cta={CTA.hire}>
      <Block label="The project">
        <p className={styles.para}>
          Deep Shield looks at images and video and hands a human reviewer what it
          found: possible threats, signs of a deepfake or an AI-generated image,
          events over time, and signs of editing. Four modules return their findings
          in one shared format, built as a team for the Global AI Summit project
          showcase.
        </p>
        <p className={styles.para}>
          Every output is advisory. No module identifies a person or infers intent,
          and model scores and rule triggers stay separate instead of being blended
          into one confident-looking number.
        </p>
      </Block>

      <Block label="My part">
        <p className={styles.para}>
          I built the backend: the FastAPI service, Module 01 (threat and anomaly
          detection) and Module 03 (video events), the layer that links findings
          across modules, the job queue and worker, the PDF reports and the protected
          deployment. I also wrote the project&apos;s status and release-verification
          records.
        </p>
        <p className={styles.para}>
          Teammates built the deepfake and forensics modules and trained the models —
          including a different detector for Module 01 and a learned temporal model
          added on top of my Module 03 rules — and built the landing page.
        </p>
      </Block>

      <Block label="Prototype first">
        <p className={styles.para}>
          Before writing the engines, I prototyped detection and tracking on my own
          laptop to see where the time actually goes. Through OpenVINO, the YOLO
          detector took 88.8 ms a frame on the CPU, 6.9 ms on the integrated Arc GPU
          and 11.2 ms on the NPU, and all three found the same number of objects in every test frame. But with
          tracking, drawing and writing video added, the GPU and NPU both landed near
          20 frames a second: the bottleneck had moved to work on the CPU, not the
          model.
        </p>
        <p className={styles.para}>
          The other lesson shaped the rules. On a clip with far fewer people in it,
          the tracker produced 45 track IDs, because tracks break and restart.
          Anything built on &ldquo;the same person for 30 seconds&rdquo; has to treat
          its output as a candidate, not a fact.
        </p>
      </Block>

      <Block label="Rules you can read">
        <p className={styles.para}>
          Modules 01 and 03 detect and track people and bags, then raise events from
          rules a reviewer can read and check: a person&apos;s footpoint crossing into
          or out of a zone; staying in a zone past a dwell time (30 seconds by
          default); four or more people together for five seconds; rapid movement;
          and a bag that stays put — moving less than three-quarters of a typical
          person&apos;s height — with nobody near it for a minute.
        </p>
        <p className={styles.para}>
          Zones are polygons in normalised coordinates, so they survive a change of
          resolution. Every event carries the rule that fired and its own numbers —
          seconds without a nearby person, pixels moved, the threshold it crossed —
          and is reported as a candidate. The engine&apos;s stated limitations say
          the thresholds need calibrating per camera, because they do.
        </p>
      </Block>

      <Block label="Linking, not blending">
        <p className={styles.para}>
          Findings from different modules are linked when they overlap in time,
          within a second, or in the image — a tenth of their combined area, or half
          of the smaller box. A link is navigation: it tells the reviewer two findings
          concern the same moment and place. It is not a combined score, and every
          link says so in the explanation attached to it. Track numbers belong to the
          module that produced them.
        </p>
      </Block>

      <Block label="Jobs that survive a crash">
        <p className={styles.para}>
          Analysing a video can take minutes, so an upload becomes a job in a SQLite
          queue, processed by a separate worker. A worker claims a job with a lease
          and renews it with a heartbeat every third of the lease. If the worker dies,
          the lease goes stale and another picks the job up; after three attempts the
          job fails with a message instead of looping. A worker can only finish a job
          it still holds, so one that stalls and comes back cannot overwrite a
          result.
        </p>
        <p className={styles.para}>
          The deployment runs on one Docker host: Caddy serves HTTPS with a password
          in front of the review app, the API and worker are reachable only inside the
          Compose network, data lives on persistent volumes, and uploaded files are
          deleted once their job finishes.
        </p>
      </Block>

      <Block label="What I caught before release">
        <h3 className={styles.subhead}>Two integration problems, one of them a hole.</h3>
        <p className={styles.para}>
          <strong>The API had been opened to every website.</strong> A wildcard in
          the allowed origins, plus a middleware that sent{" "}
          <code>Access-Control-Allow-Origin: *</code> and permission for private
          network access on every response, meant any page a reviewer visited could
          call the analysis server running on their own machine and read what it
          returned. I limited it to the review app&apos;s own origins.
        </p>
        <p className={styles.para}>
          <strong>Deleted evidence was not always deleted.</strong> The retention
          purge only looked in the default evidence folders, so a deployment that
          configured its own folders kept files it believed it had removed. It now
          purges wherever each module actually writes.
        </p>
        <p className={styles.para}>
          Then the release check, with real inference switched on rather than the
          stand-in model CI uses: all 36 tests passed, and an image and a video went through the production
          frontend, a separate worker and the queue. Every module that applied completed,
          every evidence file and both PDF reports downloaded, and both jobs were gone after
          deletion.
        </p>
      </Block>

      <Block label="Where it stands">
        <p className={styles.para}>
          It runs end to end locally. The landing page is hosted, but the analysis
          backend is not deployed yet — the status record I wrote says so plainly,
          rather than letting a hosted preview imply that analysis works online. The
          evaluation figures in the repository are stated with their sample sizes
          and caveats; using this for real would first need evaluation on
          consented footage from the cameras it would run on.
        </p>
      </Block>
    </CaseStudyLayout>
  );
}
