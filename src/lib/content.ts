/**
 * Single content source for the site.
 *
 * The design rule this file enforces: `--signal` may only mark a destination
 * that has been checked and resolves. A `Destination` is therefore either
 * verified (renders as a signal-marked link) or unavailable (renders as
 * graphite text with an honest reason, and no href at all).
 *
 * There is deliberately no third state. A URL that has not been checked is
 * `unavailable` until someone checks it.
 */

export type Destination =
  | { verified: true; label: string; href: string }
  | { verified: false; label: string; reason: string };

export type SpecRow = {
  key: string;
  value: string;
  destination?: Destination;
};

export type Project = {
  slug: string;
  name: string;
  /** Type and status, e.g. "Client project · Live" */
  badge: string;
  /** One line a non-technical reader understands in three seconds. */
  plain: string;
  /** Real specifics for the engineering reader. */
  technical: string;
  stack: string[];
  spec: SpecRow[];
  live: Destination;
  source: Destination;
  caseStudy?: { label: string; href: string };
};

export const profile = {
  name: "Raghav Sharma",
  first: "Raghav",
  last: "Sharma",
  role: "Cloud & full stack engineer",
  /** Headline. Kept short — it is set at hero scale. */
  headline: "I build cloud, full stack and AI systems that ship",
  location: "Greater Noida, India",
  email: "raghavramghat@gmail.com",
  resume: "/Raghav_Sharma_Resume.pdf",
  summary:
    "Cloud and full stack engineer with 5 months of professional SDLC experience and 2 paid client systems shipped to production. Builds AI/ML systems end to end. B.Tech CSE at Bennett University, expected 2028.",
  /**
   * About-section bio, written from the résumé. The first paragraph is the
   * lead and is set larger, so it is kept to two sentences; the detail follows.
   * Project-level specifics (the +26.6 pp lift, model names) live on the
   * project slides, not here.
   *
   * The AWS credentials are AWS Academy Graduate completions, so they are
   * named that way here rather than as "AWS-certified", which would imply the
   * paid associate exams.
   */
  bio: [
    "I'm a cloud and full stack engineer and a third-year Computer Science student at Bennett University (B.Tech, expected 2028). I have five months of professional SDLC experience and two paid client systems shipped to production.",
    "I'm an AWS Academy Graduate in Cloud Architecting and Data Engineering. I containerise services with Docker, automate build, test and deploy through CI/CD, and build AI/ML systems end to end — LLM agents, anomaly detection and computer vision. The most recent is a 4,500-line Python agent with 168 automated tests.",
    "Outside of code I run partnerships. As Hackloop's sponsorship head I prospected 10+ companies and closed 3 sponsorships that fully funded the event, and my outreach brought my GeeksforGeeks chapter its first international industry partner, Casio. So I can scope a project with a client, write the proposal, and then build it.",
  ],
  availability: "Available from January 2027 for paid full-stack, backend, and applied AI internships.",
} as const;

/** Presentation-only copy for the cinematic shell. */
export const display = {
  eyebrow: "Portfolio 2026",
  heroPills: [
    "Cloud & DevOps",
    "Full stack",
    "AI / ML systems",
    "AWS · Docker · CI/CD",
    "CS @ Bennett",
  ],
  stats: [
    // Two paid client systems per the résumé; GoStudy is the one shown as work.
    { value: "2", label: "Paid client systems" },
    { value: "150+", label: "LeetCode solved" },
    { value: "5", label: "Certifications" },
  ],
} as const;

/** Booking link. Stays unavailable until a real Calendly URL exists. */
export const bookingLink: Destination = {
  verified: false,
  label: "Book a 15-minute call",
  reason: "Booking link not set up yet",
};

export const socials = [
  { label: "GitHub", href: "https://github.com/Raghav-prog-max" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/raghav-sharma-948b32324" },
] as const;

/**
 * Proof line — above the fold, names the most recent shipped client project.
 */
export const proof = {
  lead: "Most recently shipped:",
  project: "GoStudy",
  description:
    "an online catalogue and self-service admin CMS for a school-supplies wholesaler in Kaithal, Haryana, in daily production use.",
  caseStudy: { label: "Read the case study", href: "/work/gostudy" },
} as const;

export const projects: Project[] = [
  {
    slug: "gostudy",
    name: "GoStudy",
    badge: "Freelance client project",
    plain:
      "An online catalogue for a school-supplies wholesaler, and an admin panel the owner runs himself.",
    technical:
      "E-commerce catalogue and admin CMS for a GST-registered school-supplies wholesaler in Kaithal, Haryana — ten categories and twenty products behind dynamic per-product routes. The custom authenticated admin panel exists so a non-technical owner manages his own inventory: bcrypt-hashed passwords, database-backed sessions that store only the token's SHA-256 digest, and an image-upload pipeline writing to a mounted volume. Checkout is deliberately replaced with a WhatsApp bulk-enquiry flow — bulk buyers negotiate on volume, they do not add to cart — and that endpoint is unauthenticated, so it is throttled per IP and per phone number.",
    stack: ["Next.js", "JavaScript", "Prisma 7", "SQLite via libSQL", "Railway"],
    spec: [
      { key: "Client", value: "Bansal Trading Company, Kaithal, Haryana" },
      { key: "Scope", value: "Catalogue, admin CMS, enquiry flow" },
      { key: "Catalogue", value: "10 categories · 20 products" },
      { key: "Auth", value: "bcrypt, sessions storing SHA-256 token digests" },
      // gostudy-production.up.railway.app returned Railway's "Application not
      // found" on 26 Nov 2026, so the link stays off until it resolves again.
      { key: "Deploy", value: "Railway — public URL currently offline" },
      {
        key: "Source",
        value: "Private client repository",
      },
    ],
    live: {
      verified: false,
      label: "Live site",
      reason: "Live URL currently offline",
    },
    source: {
      verified: false,
      label: "Source",
      reason: "Private client repository",
    },
    caseStudy: { label: "Case study", href: "/work/gostudy" },
  },
  {
    slug: "backstop",
    name: "Backstop",
    badge: "Razorpay AI Buildathon · Track 03",
    plain:
      "An AI agent that finds revenue at risk and works to recover it, inside rules it is not allowed to break.",
    technical:
      "A ~4,500-line Python agent built around a deterministic 8-rule policy engine — every deny, defer, suppress and hard-stop decision is persisted, so any case can be audited and replayed. State lives in an event-sourced, append-only ledger with full replay, and dispatch is exactly-once through the transactional outbox pattern and idempotency keys. On a 6,000-case synthetic batch it measured a +26.6 pp recovery lift (95% CI ±3.8) against a 580-case untouched holdout, across 24 slices under Benjamini-Hochberg FDR control. The lift stays significant in eight deliberately mis-tuned simulator worlds, and CI runs its 168 tests on Python 3.11–3.13.",
    stack: ["Python", "FastAPI", "React", "Vite", "SQLite", "GitHub Actions"],
    spec: [
      { key: "Event", value: "Razorpay AI Buildathon, Track 03" },
      { key: "Policy", value: "8 deterministic rules, every decision logged" },
      { key: "Ledger", value: "Event-sourced, append-only, transactional outbox" },
      { key: "Result", value: "+26.6 pp lift vs untouched holdout (95% CI ±3.8)" },
      { key: "Robustness", value: "Significant lift in all 8 stress-test worlds" },
      { key: "Tests", value: "168, run in CI on Python 3.11–3.13" },
      {
        key: "Source",
        value: "Public repository",
        destination: {
          verified: true,
          label: "github.com/Raghav-prog-max/backstop",
          href: "https://github.com/Raghav-prog-max/backstop",
        },
      },
    ],
    live: {
      verified: false,
      label: "Live site",
      reason: "Runs locally — no hosted demo",
    },
    source: {
      verified: true,
      label: "Source",
      href: "https://github.com/Raghav-prog-max/backstop",
    },
    caseStudy: { label: "Case study", href: "/work/backstop" },
  },
  {
    slug: "neurofs-dos",
    name: "NeuroFS-DOS",
    badge: "Personal project",
    plain:
      "Run a simulated server cluster by typing plain English instead of commands.",
    technical:
      "A simulated machine — a filesystem, a cache, a CPU scheduler and a small replicated cluster — that you drive by typing commands or by asking in plain English. Gemini 2.5 Flash turns a request into commands for the same interpreter a person types into; the plan is shown before it runs and anything outside the command grammar is dropped, so a hallucinated instruction can make an odd but valid change and never corrupt the machine. Every structure is hand-written: an n-ary tree filesystem with a trie path index, an O(1) LRU cache, four scheduling algorithms, and least-loaded replication with a heartbeat failure detector. The kernel runs server-side on SQLite-backed sessions, with 130 tests including a security suite.",
    stack: ["Next.js 16", "React 19", "TypeScript", "SQLite", "Gemini 2.5 Flash"],
    spec: [
      { key: "Domain", value: "Operating systems, distributed systems" },
      { key: "Scheduling", value: "FCFS, SJF, Round Robin, Priority" },
      { key: "AI", value: "Gemini plans, a closed grammar disposes; rule-based fallback" },
      { key: "Fault model", value: "Heartbeat detector; keys re-replicated when a node fails" },
      { key: "Tests", value: "130, including a security suite" },
      { key: "Deploy", value: "Not currently deployed" },
      {
        key: "Source",
        value: "Public repository",
        destination: {
          verified: true,
          label: "github.com/Raghav-prog-max/neurofs-dos",
          href: "https://github.com/Raghav-prog-max/neurofs-dos",
        },
      },
    ],
    live: {
      verified: false,
      label: "Live site",
      reason: "Not currently deployed",
    },
    // github.com/Raghav-prog-max/neurofs-dos returned 200 on 27 Nov 2026.
    source: {
      verified: true,
      label: "Source",
      href: "https://github.com/Raghav-prog-max/neurofs-dos",
    },
    caseStudy: { label: "Case study", href: "/work/neurofs-dos" },
  },
  {
    slug: "city-healer",
    name: "City Healer",
    badge: "Personal project",
    plain:
      "One platform where patients, doctors, hospitals and admins coordinate care in real time.",
    technical:
      "A four-role RBAC healthcare coordination platform over an Express API of 36 routes on SQLite. I security-audited it and closed unauthenticated endpoints, privilege escalation and IDOR-style cross-patient data exposure, re-testing every fix. JWT middleware verifies every token server-side before business logic runs, and record access is a SQL relationship derived from the verified token rather than a role check — a doctor sees only patients linked to them by an appointment. AI diagnostic suggestions run through Google's GenAI SDK on the server, so the API key never reaches the client.",
    stack: ["React 19", "TypeScript", "Express", "SQLite", "JWT auth", "Google GenAI"],
    spec: [
      { key: "Roles", value: "Patients, doctors, hospitals, admins" },
      { key: "API", value: "36 Express routes, authenticated by default" },
      { key: "Auth", value: "Custom JWT, bcrypt, ownership from the token" },
      { key: "Security", value: "Audited; IDOR, escalation and open endpoints closed" },
      // city-healer-production.up.railway.app returned Railway's "Application
      // not found" on 26 Nov 2026, so the link stays off until it resolves again.
      { key: "Deploy", value: "Railway — public URL currently offline" },
      {
        key: "Source",
        value: "Public repository",
        destination: {
          verified: true,
          label: "github.com/Raghav-prog-max/city-healer",
          href: "https://github.com/Raghav-prog-max/city-healer",
        },
      },
    ],
    live: {
      verified: false,
      label: "Live site",
      reason: "Live URL currently offline",
    },
    source: {
      verified: true,
      label: "Source",
      href: "https://github.com/Raghav-prog-max/city-healer",
    },
    caseStudy: { label: "Case study", href: "/work/city-healer" },
  },
  {
    slug: "netwatch",
    name: "NetWatch",
    badge: "Microsoft Innovate 2026 · Team of 6",
    plain:
      "Spots attacks in network traffic, both the known kinds and new ones, and puts them in front of a security analyst.",
    // The résumé lists PostgreSQL for the inference service; the public repo's
    // alert store is SQLite, so neither is named here until the two agree.
    technical:
      "An ML network intrusion detection system trained on CIC-IDS2017. A supervised LightGBM classifier catches known attack families, and an Isolation Forest trained only on benign traffic flags novel ones the classifier has never seen. I owned integration and deployment of the FastAPI inference service and the Next.js SOC dashboard that surfaces the anomalous traffic, and was one of the team's two pitch presenters.",
    stack: ["Python", "FastAPI", "Next.js", "LightGBM", "Isolation Forest"],
    spec: [
      { key: "Event", value: "Microsoft Innovate 2026, one of 2 presenters" },
      { key: "My part", value: "Inference service and SOC dashboard integration" },
      { key: "Models", value: "LightGBM (known attacks), Isolation Forest (novel)" },
      { key: "Data", value: "CIC-IDS2017, 2.56M flows, split by time" },
      { key: "False alerts", value: "37.9 per 10,000 benign flows (budget: 50)" },
      {
        key: "Source",
        value: "Public repository",
        destination: {
          verified: true,
          label: "github.com/Raghav-prog-max/Net-Watch",
          href: "https://github.com/Raghav-prog-max/Net-Watch",
        },
      },
    ],
    live: {
      verified: false,
      label: "Live site",
      reason: "Not currently deployed",
    },
    source: {
      verified: true,
      label: "Source",
      href: "https://github.com/Raghav-prog-max/Net-Watch",
    },
    caseStudy: { label: "Case study", href: "/work/netwatch" },
  },
  {
    slug: "deep-shield",
    name: "Deep Shield",
    // A team project: the repository's history shows teammates built the
    // deepfake and forensics modules and trained the models. Only the parts
    // in Raghav's own commits are described as his.
    badge: "Global AI Summit · Team project",
    plain:
      "Checks images and video for threats, deepfakes and edits, and hands the evidence to a human reviewer.",
    technical:
      "A four-module media-analysis system for human review — threat and anomaly detection, deepfake and synthetic-image detection, video events, and visual forensics — returning findings in one shared schema, with every score kept separate and advisory. My part: the FastAPI backend, the threat-detection and video-event engines (YOLO with ByteTrack, and explainable zone, loitering, crowding and unattended-object rules), the cross-module evidence linker, a durable SQLite job queue with worker leases, PDF reports and the protected deployment. Teammates built the deepfake and forensics modules and trained the models.",
    stack: ["Python", "FastAPI", "PyTorch", "OpenCV", "SQLite", "Docker"],
    spec: [
      { key: "Event", value: "Global AI Summit project showcase, Nov 2026" },
      { key: "My part", value: "Backend, threat and video-event engines, jobs, reports, deployment" },
      { key: "Modules", value: "Threat, deepfake, video events, forensics" },
      { key: "Tests", value: "36, passing with real inference" },
      { key: "Status", value: "Runs end to end locally; hosted backend not deployed yet" },
      {
        key: "Source",
        value: "Public repository",
        destination: {
          verified: true,
          label: "github.com/Raghav-prog-max/deep-shield",
          href: "https://github.com/Raghav-prog-max/deep-shield",
        },
      },
    ],
    // The landing page is hosted, but its analysis API returns 404 (the
    // project's own status record, 19 Nov 2026), so it is not a working demo.
    live: {
      verified: false,
      label: "Live site",
      reason: "Hosted analysis not live yet",
    },
    // github.com/Raghav-prog-max/deep-shield returned 200 on 27 Nov 2026.
    source: {
      verified: true,
      label: "Source",
      href: "https://github.com/Raghav-prog-max/deep-shield",
    },
    caseStudy: { label: "Case study", href: "/work/deep-shield" },
  },
];

/**
 * The résumé's Technical Skills groups, trimmed to things a reader scans as
 * skills: practices and sub-topics already implied by a neighbour (deployment
 * automation by CI/CD, CPU scheduling by operating systems, bcrypt by auth)
 * are left out so the real signal is not diluted.
 */
export const skillGroups = [
  {
    label: "Cloud & DevOps",
    items: ["AWS", "Docker", "CI/CD (GitHub Actions)", "Git", "Vercel", "Railway"],
  },
  {
    label: "Languages",
    items: ["TypeScript", "JavaScript (ES6+)", "Python", "C", "C++", "SQL"],
  },
  {
    label: "Frontend",
    items: ["React 19", "Next.js 15", "Vite", "Tailwind CSS"],
  },
  {
    label: "Backend",
    items: ["Node.js", "Express", "FastAPI", "REST API design", "JWT & session auth", "RBAC", "Idempotent endpoints", "Transactional outbox"],
  },
  {
    label: "Databases",
    items: ["PostgreSQL", "SQLite", "Prisma", "Firebase", "Schema design", "Migrations", "Event sourcing"],
  },
  {
    label: "AI / ML",
    items: ["Computer vision", "Deep learning", "LLM agents", "Gemini 2.5 Flash", "Google GenAI SDK", "LightGBM", "Isolation Forest", "Anomaly detection", "Statistical evaluation"],
  },
  {
    label: "Testing & security",
    items: ["Unit, integration & regression tests", "IDOR & access-control fixes"],
  },
  {
    label: "CS fundamentals",
    items: ["DSA (150+ LeetCode)", "OOP", "Operating systems", "Distributed systems", "Computer networks"],
  },
];

export type Service = {
  title: string;
  plain: string;
  includes: string[];
  timeline: string;
  price: string;
};

export const services: Service[] = [
  {
    title: "Business and marketing websites",
    plain:
      "A fast, responsive site that ranks and converts. Built in Next.js, not a page builder, so it loads quickly and you own the code.",
    includes: ["Custom design", "Mobile first", "SEO setup", "Contact forms", "Analytics", "One month support after launch"],
    timeline: "1–2 weeks",
    price: "From ₹20,000",
  },
  {
    title: "Web applications and dashboards",
    plain:
      "Multi-user products with real logic behind them: logins, roles, databases, live updates, admin panels.",
    includes: ["Auth and role-based access", "Database design", "Admin dashboard", "Deployment", "Documentation"],
    timeline: "3–6 weeks",
    price: "From ₹60,000",
  },
  {
    title: "AI features in an existing product",
    plain:
      "Chat, summarisation, document question-answering or intent-driven automation added to software you already run. Your API keys stay on the server.",
    includes: ["Prompt and pipeline design", "Secure backend integration", "Cost controls", "Fallback handling"],
    timeline: "1–3 weeks",
    price: "From ₹30,000",
  },
];

export const process = [
  { step: "Call", detail: "Fifteen minutes. We work out what you actually need." },
  { step: "Proposal", detail: "Fixed price, fixed timeline, in writing." },
  { step: "Build", detail: "You watch progress on a live preview link throughout." },
  { step: "Launch", detail: "Deployed, handed over, supported for 30 days." },
];

export type Role = {
  org: string;
  title: string;
  period: string;
  type: string;
  points: string[];
};

/** Reverse relevance order, not chronological. */
export const experience: Role[] = [
  {
    org: "Downpour Consultancy Services",
    title: "Full stack developer",
    period: "Jan 2026 — Jun 2026",
    // The completion certificate names this an internship; the tag keeps that.
    type: "Internship",
    points: [
      "Shipped 10+ client features and fixes across the full stack — React UI components, Node.js/Express RESTful endpoints and the PostgreSQL relational data layer — built to written functional specifications over 5 months.",
      "Debugged and resolved defects through code review, root-cause analysis and regression testing; validated front-end/back-end integration over REST APIs against requirements.",
    ],
  },
  {
    org: "Freelance",
    title: "Full stack developer",
    period: "2026 — present",
    type: "Self-employed · Remote",
    points: [
      "Delivered 2 paid client systems across the full SDLC — requirements, schema design, build, Railway cloud deployment, support — including GoStudy, a catalogue and admin CMS in daily production use.",
      "Engineered a secure authentication layer with bcrypt password hashing and server-side sessions that persist only SHA-256 token digests, plus a validated image-upload pipeline.",
    ],
  },
  {
    org: "Hackloop",
    title: "Sponsorship head",
    period: "Jul 2025 — present",
    type: "Leadership",
    points: [
      "Prospected 10+ companies and closed 3 sponsorships that fully funded the event.",
    ],
  },
  {
    org: "GeeksforGeeks Student Chapter",
    title: "Head of marketing",
    period: "Nov 2025 — May 2026",
    type: "Leadership",
    points: [
      "Ran 5+ technical events reaching 5,000+ students, and secured the chapter's first international industry partnership, with Casio.",
    ],
  },
];

export const education = {
  degree: "B.Tech, Computer Science and Engineering",
  institution: "Bennett University, Greater Noida",
  period: "Expected 2028",
} as const;

/** The résumé's Achievements line, one item per entry. */
export const achievements = [
  "150+ LeetCode problems solved across core data structures and algorithms",
  "Razorpay AI Buildathon, Track 03 — Backstop",
  "Microsoft Innovate 2026 — NetWatch, one of 2 presenters",
] as const;

export type Certification = {
  title: string;
  issuer: string;
  year: string;
  credential: Destination;
};

/**
 * Credential links are unavailable until the Credly URLs are supplied —
 * they render without the signal marker rather than pointing at a profile page.
 */
export const certifications: Certification[] = [
  {
    title: "AWS Academy Graduate — Cloud Architecting",
    issuer: "AWS Academy",
    year: "2026",
    credential: { verified: false, label: "Credential", reason: "Credly link not supplied" },
  },
  {
    title: "AWS Academy Graduate — Data Engineering",
    issuer: "AWS Academy",
    year: "2026",
    credential: { verified: false, label: "Credential", reason: "Credly link not supplied" },
  },
  {
    title: "AWS Academy Graduate — Cloud Security Foundations",
    issuer: "AWS Academy",
    year: "2025",
    credential: { verified: false, label: "Credential", reason: "Credly link not supplied" },
  },
  {
    title: "AWS Academy Graduate — Cloud Foundations",
    issuer: "AWS Academy",
    year: "2025",
    credential: { verified: false, label: "Credential", reason: "Credly link not supplied" },
  },
  {
    title: "The Bits and Bytes of Computer Networking",
    issuer: "Google / Coursera",
    year: "2026",
    credential: { verified: false, label: "Credential", reason: "Credly link not supplied" },
  },
];
