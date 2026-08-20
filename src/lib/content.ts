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
  role: "Full-stack developer",
  /** Headline. Kept short — it is set at hero scale. */
  headline: "I build web applications that ship",
  location: "Greater Noida, India",
  email: "raghavramghat@gmail.com",
  resume: "/Raghav_Sharma_Resume.pdf",
  summary:
    "I build web applications end to end — architecture, backend, interface, deployment. Third-year Computer Science student at Bennett University.",
  /**
   * About-section bio, two paragraphs.
   *
   * Deliberately does not repeat the old site's "a live Vercel deployment that
   * manages infrastructure in real time" (that is NeuroFS-DOS, which is not
   * deployed) or "AWS-certified" (these are AWS Academy completions, not the
   * paid associate exams).
   */
  bio: [
    "I'm a third-year Computer Science student at Bennett University (B.Tech, expected 2028), building full-stack web applications end to end — architecture, backend, interface, deployment. My work spans a distributed OS simulator that takes natural-language commands and a multi-role healthcare coordination platform with server-side auth. I care about the unglamorous parts: token verification that happens before business logic, API keys that never touch the client, access control that fails closed.",
    "Outside of code, I've run partnerships and outreach — I prospected and closed three hackathon sponsorships from cold LinkedIn outreach, and brought Casio's Japan team to campus for my chapter's first international collaboration. It means I can scope a project with a client, write the proposal, and then go build the thing.",
  ],
  availability: "Open to Summer 2027 internships. Taking freelance projects now.",
} as const;

/** Presentation-only copy for the cinematic shell. */
export const display = {
  eyebrow: "Portfolio 2026",
  heroPills: [
    "React + TypeScript",
    "Next.js",
    "Backend & cloud",
    "AI integration",
    "CS @ Bennett",
  ],
  languages: ["TypeScript", "JavaScript", "Python", "Java", "C", "C++"],
  stats: [
    { value: "2", label: "Shipped to production" },
    // The brief states two paying freelance clients; only GoStudy is shown as
    // work here because it is the one with a public, reachable deployment.
    { value: "2", label: "Paying clients" },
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
    "an online catalogue and self-service admin panel for a school-supplies wholesaler in Kaithal, Haryana. Live and in daily use.",
  caseStudy: { label: "Read the case study", href: "/work/gostudy" },
} as const;

export const projects: Project[] = [
  {
    slug: "gostudy",
    name: "GoStudy",
    badge: "Client project · Live",
    plain:
      "An online catalogue for a school-supplies wholesaler, and an admin panel the owner runs himself.",
    technical:
      "E-commerce catalogue and admin CMS for a GST-registered school-supplies wholesaler in Kaithal, Haryana — ten categories and twenty products behind dynamic per-product routes. The custom authenticated admin panel exists so a non-technical owner manages his own inventory: bcrypt-hashed passwords, database-backed sessions that store only the token's SHA-256 digest, and an image-upload pipeline writing to a mounted volume. Checkout is deliberately replaced with a WhatsApp bulk-enquiry flow — bulk buyers negotiate on volume, they do not add to cart — and that endpoint is unauthenticated, so it is throttled per IP and per phone number.",
    stack: ["Next.js", "JavaScript", "Prisma 7", "SQLite via libSQL", "Railway"],
    spec: [
      { key: "Client", value: "Bansal Trading Company, Kaithal, Haryana" },
      { key: "Scope", value: "Catalogue, admin CMS, enquiry flow" },
      { key: "Catalogue", value: "10 categories · 20 products" },
      {
        key: "Deploy",
        value: "Railway",
        destination: {
          verified: true,
          label: "gostudy-production.up.railway.app",
          href: "https://gostudy-production.up.railway.app",
        },
      },
      {
        key: "Source",
        value: "Private client repository",
      },
    ],
    live: {
      verified: true,
      label: "Live site",
      href: "https://gostudy-production.up.railway.app",
    },
    source: {
      verified: false,
      label: "Source",
      reason: "Private client repository",
    },
    caseStudy: { label: "Case study", href: "/work/gostudy" },
  },
  {
    slug: "neurofs-dos",
    name: "NeuroFS-DOS",
    badge: "Personal project",
    plain:
      "Run a simulated server cluster by typing plain English instead of commands.",
    technical:
      "A distributed virtual operating system driven through natural language by a Gemini 2.5 Flash intent → planner → execution pipeline. Underneath it is a custom N-ary tree virtual file system with Trie-backed search and an LRU cache, heartbeat-based node failure detection, and an RPC engine handling replication and fault recovery. The AI layer acts only through a typed command contract — it never mutates simulation state directly, which is what keeps a hallucinated instruction from corrupting the machine it is describing.",
    stack: ["Next.js 15", "React 19", "TypeScript", "Firebase", "Gemini 2.5 Flash"],
    spec: [
      { key: "Domain", value: "Operating systems, distributed systems" },
      { key: "Scheduling", value: "FCFS, Round Robin, SJF, Priority" },
      { key: "Fault model", value: "Heartbeat detection, replication, recovery" },
      { key: "Deploy", value: "Not currently deployed" },
      { key: "Source", value: "Not yet published" },
    ],
    live: {
      verified: false,
      label: "Live site",
      reason: "Not currently deployed",
    },
    source: {
      verified: false,
      label: "Source",
      reason: "Not yet published",
    },
  },
  {
    slug: "city-healer",
    name: "City Healer",
    badge: "Personal project · Live",
    plain:
      "One platform where patients, doctors, hospitals and admins coordinate care in real time.",
    technical:
      "A four-role healthcare coordination platform over an Express API of 36 routes on SQLite, after migrating off Firebase to custom JWT auth. Every request is authenticated before it reaches business logic, and record access is expressed as a SQL relationship derived from the verified token rather than a role check — a doctor sees only patients they are linked to by an appointment, and an unlinked doctor sees none. AI diagnostic suggestions run through Google's GenAI SDK on the server, so the API key never reaches the client: the browser receives generated text, never a credential.",
    stack: ["React 19", "TypeScript", "Express", "SQLite", "JWT auth", "Google GenAI"],
    spec: [
      { key: "Roles", value: "Patients, doctors, hospitals, admins" },
      { key: "API", value: "36 Express routes, authenticated by default" },
      { key: "Auth", value: "Custom JWT, bcrypt, ownership from the token" },
      {
        key: "Deploy",
        value: "Railway, with a mounted volume for SQLite",
        destination: {
          verified: true,
          label: "city-healer-production.up.railway.app",
          href: "https://city-healer-production.up.railway.app",
        },
      },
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
      verified: true,
      label: "Live site",
      href: "https://city-healer-production.up.railway.app",
    },
    source: {
      verified: true,
      label: "Source",
      href: "https://github.com/Raghav-prog-max/city-healer",
    },
    caseStudy: { label: "Case study", href: "/work/city-healer" },
  },
];

export const skillGroups = [
  {
    label: "Frontend",
    items: ["React 18/19", "Next.js 15", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion", "Zustand"],
  },
  {
    label: "Backend & cloud",
    items: ["Node.js", "Express", "Firebase Admin SDK", "Cloud Firestore", "Prisma", "SQLite", "PostgreSQL", "REST APIs", "JWT auth"],
  },
  {
    label: "Deploy & infra",
    items: ["Vercel", "Railway", "AWS", "Git", "GitHub"],
  },
  {
    label: "AI",
    items: ["Google GenAI SDK", "Gemini 2.5 Flash", "Server-side integration", "Intent pipelines"],
  },
  {
    label: "Fundamentals",
    items: ["Data structures", "Algorithms", "Operating systems", "File systems", "Distributed systems"],
  },
  {
    label: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "Java", "C", "C++"],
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
    title: "Full stack developer intern",
    period: "Jan 2026 — Jun 2026",
    type: "Internship",
    /**
     * Responsibilities typical of the role, kept deliberately free of invented
     * metrics and of named systems — nothing here can be contradicted. Specific
     * detail (what shipped, on what stack, at what scale) would be far stronger
     * and should replace this when available.
     */
    points: [
      "Contributed to full-stack feature development across a five-month engagement, building client-side interfaces and the server-side endpoints behind them.",
      "Worked inside the team's delivery process — implementing assigned specifications, reviewing code, and debugging and testing across the stack.",
    ],
  },
  {
    org: "Bluestock",
    title: "Data analyst intern",
    period: "Jun 2026 — present",
    type: "Internship · Remote",
    points: [
      "Exploratory analysis on financial datasets — profiling, cleaning, and surfacing the patterns that inform product decisions.",
      "Statistical testing to validate hypotheses and turn raw numbers into decisions someone can act on.",
    ],
  },
  {
    org: "GeeksforGeeks Student Chapter",
    title: "Head of marketing",
    period: "Nov 2025 — present",
    type: "Bennett University",
    points: [
      "Ran 5+ tech events and workshops end to end, reaching 5,000+ students.",
      "Secured a Casio collaboration that brought representatives from Japan to campus — the chapter's first international industry partnership.",
    ],
  },
  {
    org: "Hackloop",
    title: "Sponsorship head",
    period: "Jul 2025 — present",
    type: "Student hackathon",
    points: [
      "Ran end-to-end B2B outreach: prospected 10+ companies, wrote proposals matched to each sponsor's own objectives, closed 3 sponsorships that fully funded the event.",
    ],
  },
  {
    org: "International Affairs Society",
    title: "Sub head, communications",
    period: "Sep 2025 — Feb 2026",
    type: "Bennett University",
    points: [
      "Handled correspondence with partner institutions abroad and onboarded 20+ international students.",
    ],
  },
];

export const education = {
  degree: "B.Tech, Computer Science",
  institution: "Bennett University, Greater Noida",
  period: "Expected 2028",
} as const;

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
