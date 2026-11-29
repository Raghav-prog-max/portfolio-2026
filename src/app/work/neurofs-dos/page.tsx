import type { Metadata } from "next";
import { Block, CaseStudyLayout, CTA } from "@/components/case-study/CaseStudy";
import styles from "@/styles/sections/CaseStudy.module.css";

export const metadata: Metadata = {
  title: "NeuroFS-DOS case study — Raghav Sharma",
  description:
    "A simulated machine you can drive in plain English, where the AI can only type into the same terminal you do — and a straight account of what the simulation is and is not.",
};

/*
 * Drawn from github.com/Raghav-prog-max/neurofs-dos (head 7046ee9): the
 * architecture volume in docs/, the security test suite and the commit
 * history. The "Honest limits" block restates that document's own §10.
 */
export default function NeuroFsCaseStudy() {
  return (
    <CaseStudyLayout slug="neurofs-dos" cta={CTA.aiFeatures}>
      <Block label="The idea">
        <p className={styles.para}>
          Operating-system and distributed-systems mechanisms are usually taught as
          diagrams. NeuroFS-DOS runs them instead: a filesystem, a cache, a CPU
          scheduler and a small replicated cluster inside one kernel, with an
          instrument bench that shows each one change as you work.
        </p>
        <p className={styles.para}>
          You can type commands, or ask in plain English — &ldquo;add two nodes and
          show the cluster&rdquo; — and watch the plan run. The interesting
          engineering problem is the second half of that sentence: how to let a
          language model drive a system without letting it break one.
        </p>
      </Block>

      <Block label="One way in">
        <p className={styles.para}>
          Every state change passes through one function, <code>Kernel.exec</code>,
          which takes a line of text. Every button on every panel produces an ordinary
          command string and posts it to the same endpoint the prompt uses; there is
          no privileged path from the interface to the kernel. That is what keeps the
          command log a complete account of a session however it was driven, and it
          makes the coupling visible — a single <code>write</code> touches the tree,
          the trie index, the cache and replication at once.
        </p>
      </Block>

      <Block label="An AI that cannot break it">
        <p className={styles.para}>
          Gemini 2.5 Flash never receives a handle on any subsystem. It returns
          strings. Planning and execution are separate endpoints, so the plan — an
          intent and its commands — is on screen before any of it runs, and anything
          outside the command grammar is dropped and listed as rejected, so an invalid
          suggestion reads as the model&apos;s error rather than yours.
        </p>
        <p className={styles.para}>
          The grammar is declared once; the help text and the model&apos;s instructions
          are generated from it, and a test walks every declared command through the
          kernel so the two cannot drift apart. The worst a hallucination can do is an
          odd but valid change, never a corrupted data structure. With no key, a
          timeout or an unreadable reply, a rule-based planner answers instead, and the
          interface says which one did.
        </p>
      </Block>

      <Block label="Hand-written, on purpose">
        <p className={styles.para}>
          No library is allowed to hide the thing being demonstrated. The filesystem
          is an n-ary tree with name-keyed children, so resolving a path costs its
          depth. A trie indexes every path for autocomplete. The cache is an LRU that
          gets O(1) eviction from a JavaScript <code>Map</code>&apos;s insertion order
          and counts its own hits, misses and evictions. The scheduler runs FCFS, SJF,
          Round Robin and Priority and draws the Gantt chart.
        </p>
        <p className={styles.para}>
          The cluster places each key on the two least-loaded healthy nodes. A
          heartbeat detector marks a node suspect after three seconds and down after
          six, and a node going down — by timeout or by hand — takes the same path:
          its keys are re-replicated onto the survivors.
        </p>
      </Block>

      <Block label="What I got wrong">
        <h3 className={styles.subhead}>
          The first version&apos;s machine lived in the browser tab.
        </h3>
        <p className={styles.para}>
          It ran its own kernel in the page. Reload, and the machine was gone; and the
          machine on screen and any state on the server were two different things that
          happened to agree. I rebuilt it so the server is the only authority: each
          request rebuilds a kernel from a SQLite snapshot, runs the batch, writes it
          back and returns the state it produced, so the panels and the transcript can
          no longer disagree.
        </p>
        <p className={styles.para}>
          Then I reviewed the new surface. Most of it held: parameterised SQL, tokens
          stored as digests and compared in constant time, a wrong token
          indistinguishable from a missing session, and planning authorised before it
          spends an upstream call. <strong>One real finding, confirmed by probe rather
          than by reading:</strong> five operations walk the filesystem recursively, so
          depth was bounded only by the call stack — about 8,300 levels before a stack
          overflow. Worse, a tree deep enough to save but too deep to rebuild left the
          session permanently unloadable: a stored denial of service, one command per
          level. Depth is now capped at 64, checked on every write and again when a
          snapshot is rebuilt, and a security test suite pins it alongside the other
          guarantees.
        </p>
      </Block>

      <Block label="Honest limits">
        <p className={styles.para}>
          The architecture documents list the claims a reader might make next to the
          reality, and they belong here too. The cluster is objects in a map inside one
          process, so no real network partition is possible. Replication calls are
          recorded in an RPC log, not transported. The heartbeat detector is correct
          but never fires on its own, because nothing drives heartbeats on a stored
          session — nodes fail when you fail them. And it simulates operating-system
          mechanisms; there is no process isolation and no memory management.
        </p>
        <p className={styles.para}>
          None of that undermines the point, which is to make the mechanisms
          observable. Saying it up front is what lets someone reading the code trust
          what is genuinely there: a hand-built, correctly bounded simulation of
          interacting subsystems, with 130 tests.
        </p>
      </Block>
    </CaseStudyLayout>
  );
}
