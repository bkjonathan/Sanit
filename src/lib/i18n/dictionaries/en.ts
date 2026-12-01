import type { SectionId } from "@/content/course";
import type { Level, StepKind } from "@/lib/content/schema";
import type { PacketType } from "@/lib/scene/flows";
import type { NodeId } from "@/lib/scene/geometry";
import type { MetricId, MetricWord } from "@/lib/scene/metrics";

/**
 * English dictionary. This file is the source of truth for the dictionary
 * shape: `my.ts` must satisfy `Dictionary`, so a missing key is a type error.
 */
export const en = {
  meta: {
    siteName: "Scale Notes",
    description:
      "An interactive system design course in English and Myanmar, told one animated step at a time.",
  },
  common: {
    skipToContent: "Skip to content",
    backHome: "Back to home",
  },
  locale: {
    label: "Language",
    /** This language's own name, shown in the switcher. */
    self: "English",
    names: { en: "English", my: "Myanmar" },
  },
  theme: {
    label: "Theme",
    names: {
      system: "System",
      paper: "Paper",
      night: "Night",
      blueprint: "Blueprint",
      terminal: "Terminal",
      contrast: "High contrast",
    },
  },
  nav: {
    /** Menu button and drawer title. */
    menu: "Course menu",
    close: "Close menu",
    /** Overall progress at the bottom of the drawer. */
    overall: "{done} of {total} lessons done",
    /** Per-section progress, e.g. "1/5". */
    sectionProgress: "{done}/{total}",
    sectionProgressLabel: "{done} of {total} lessons done",
    done: "Done",
  },
  search: {
    label: "Search",
    placeholder: "Search lessons, steps and callouts",
    /** Results list label and the count announced to screen readers. */
    results: "Search results",
    count: { one: "1 result", other: "{n} results" },
    none: "No results for “{query}”",
    loading: "Loading…",
    failed: "Search couldn't load. Check your connection and try again.",
    /** Heading over the lesson list shown before typing. */
    browse: "Lessons",
    kinds: {
      lesson: "Lesson",
      summary: "Lesson",
      step: "Step {n}",
      callout: "Step {n} · note",
    },
    hint: { move: "move", open: "open", close: "close" },
    close: "Close",
  },
  home: {
    tagline: "System design, one step at a time.",
    intro:
      "Each lesson is a short story told with a live diagram: a real problem, the idea that fixes it, and the new problem that fix creates. Step through at your own pace, in English or Myanmar.",
    /** Course size under the intro. */
    stats: "{lessons} lessons · {sections} sections",
    continue: "Continue where you left off",
    start: "Start here",
    /** Position in a lesson, on the continue card and lesson cards. */
    stepOf: "Step {n} of {total}",
  },
  cheatsheet: {
    /** The index page and the link to it. */
    title: "Cheatsheets",
    intro:
      "One page per section with the key points of every lesson, taken from the lesson recaps. Print them or keep them open while you design.",
    /** A section's cheatsheet; `{section}` is its title. */
    sectionTitle: "{section} cheatsheet",
    /** Link from a section on the home page. */
    link: "Cheatsheet",
    /** Number of lessons on a sheet. */
    lessons: "{n} lessons",
    print: "Print",
    /** Link from a lesson's points to the lesson. */
    open: "Open lesson",
    /** Back from a sheet to the index. */
    all: "All cheatsheets",
  },
  lab: {
    title: "Design Lab",
    intro:
      "Build a system and put load on it. Add parts, drag them into place, turn up the traffic and watch where it breaks.",
    /** Link from the home page. */
    link: "Design Lab",
    traffic: "Traffic",
    /** The traffic slider's value. */
    rps: "{n} req/s",
    parts: "Parts",
    servers: "App servers",
    toggles: {
      cdn: "CDN",
      lb: "Load balancer",
      cache: "Cache",
      replica: "Read replica",
      queue: "Queue + worker",
    },
    /** Legend names for the lab's packets. */
    legend: {
      fill: "write / cache fill",
      handshake: "slow side work",
    },
    reset: "Reset layout",
    /** Drag handle on a node; `{node}` is its name. */
    move: "Move {node}",
    hint: "Drag the boxes to arrange them, or focus one and use the arrow keys.",
    /** The verdict under the stage. `{part}` is a part's name. */
    healthy: "Healthy: every part is under 70% busy.",
    busy: "{part} is the busiest part, at {n}%.",
    failing: "{part} is overloaded at {n}%, and {e}% of requests fail.",
    /** What to try next, by bottleneck. */
    tips: {
      app: "Add app servers behind a load balancer, answer reads at a CDN, or move slow work to a queue.",
      idle: "The extra servers sit idle: without a load balancer, all traffic goes to the first one.",
      db: "Answer repeated reads from a cache, or spread reads over a read replica.",
      replica: "Reads are still heavy: put a cache in front of the database.",
    },
    model: "How the model works",
    modelLines: {
      reads:
        "{read}% of requests are reads. A CDN answers {edge}% of reads at the edge.",
      cache: "The cache answers {hit}% of the reads that reach it.",
      app: "An app server handles {app} req/s at 100% busy. Without a queue, a write's slow side work costs {w}× a read.",
      db: "The database and the replica each handle {db} queries/s. Writes always go to the database.",
      wait: "Waits grow as 1 ÷ (1 − busy). Past 100%, the excess requests fail.",
      note: "Round, illustrative numbers: the shape is real, the exact values are not a benchmark.",
    },
  },
  course: {
    /** Section titles, keyed by section id (the folder under src/content/lessons/). */
    sections: {
      foundations: "Foundations",
      scaling: "Scaling",
      "data-storage": "Data & Storage",
      communication: "Communication",
      reliability: "Reliability",
      architecture: "Architecture",
      security: "Security",
      shipping: "Shipping",
      "whole-systems": "Whole Systems",
    } satisfies Record<SectionId, string>,
    levels: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
    } satisfies Record<Level, string>,
    /** Shown on lessons that have no content yet. */
    comingSoon: "Coming soon",
    /** Course overview heading on the home page. */
    overview: "The course",
  },
  lesson: {
    /** Heading for a step. `{n}` gets locale digits. */
    stepTitle: "Step {n}",
    /** Step counter, e.g. under the stepper. */
    stepOf: "Step {n} of {total}",
    /** Lesson duration chip. */
    minutes: "{n} min",
    /** Step count chip. */
    steps: "{n} steps",
    /** Breadcrumb: position of the lesson in its section. */
    lessonOf: "Lesson {n} of {total}",
    breadcrumb: "Breadcrumb",
    /** Stepper heading and its navigation label. */
    inLesson: "In this lesson",
    stepsNav: "Lesson steps",
    kinds: {
      problem: "Problem",
      insight: "Insight",
      solution: "Solution",
      technique: "Technique",
      tradeoff: "Trade-off",
      recap: "Recap",
    } satisfies Record<StepKind, string>,
    callouts: {
      watch: "Watch out",
      key: "Key idea",
      good: "Good to know",
      next: "Coming up",
    },
    changed: "What changed",
    changeSigns: { "+": "added", "-": "removed", "~": "changed" },
    learn: "You'll learn",
    back: "Back",
    /** Next button; `{step}` is the next step's short name. */
    next: "Next: {step}",
    nextLesson: "Next lesson: {title}",
    complete: "Lesson complete",
    /** Keyboard hint, shown with the keys. */
    hint: { step: "step", replay: "replay", pause: "pause", space: "Space" },
  },
  practice: {
    title: "Check yourself",
    /** Under the title. `{n}` is the number of questions. */
    intro: "{n} quick questions on this lesson. Pick an answer to see why.",
    /** Before each question, for screen readers and the number badge. */
    question: "Question {n}",
    correct: "Correct",
    wrong: "Not quite",
    /** After the last answer. */
    score: "You got {n} of {total}",
    /** The best saved score on this device. */
    best: "Best: {n} of {total}",
    retry: "Try again",
  },
  scene: {
    /** Accessible name of the diagram. `{nodes}` is a list of node names. */
    diagram: "System diagram: {nodes}",
    nodes: {
      ring: "Hash ring",
      users: "Users",
      client: "Browser",
      dns: "DNS",
      blob: "Object storage",
      app: "App Server",
      app2: "App Server 2",
      app3: "App Server 3",
      cache: "Cache",
      db: "Database",
      lb: "Load balancer",
      cdn: "CDN",
      queue: "Queue",
      worker: "Worker",
      worker2: "Worker 2",
      svc: "Service",
      svc2: "Service 2",
      svc3: "Service 3",
      monitor: "Monitoring",
      store: "Document DB",
      replica: "Replica",
      replica2: "Replica 2",
      shard: "Shard 1",
      shard2: "Shard 2",
      shard3: "Shard 3",
      crawler: "crawler",
      admin: "Admin",
    } satisfies Record<NodeId, string>,
    cacheDetail: "in memory",
    /** Caption under the users platform. */
    usersCount: "{n} users",
    /** On the app server when it stands for several. */
    serversCount: "× {n}",
    dbCaption: "database",
    tagsLabel: "Notes on the diagram",
    legend: {
      label: "Packet colours",
      request: "request",
      response: "response",
      miss: "cache miss",
      fill: "cache fill / write",
      invalidate: "invalidate",
      notfound: "not found",
      lookup: "DNS lookup",
      handshake: "handshake",
      error: "error / timeout",
    } satisfies Record<PacketType, string> & { label: string },
    controls: {
      replay: "Replay",
      pause: "Pause",
    },
    metrics: {
      p95: "P95 latency",
      hitRate: "Cache hit rate",
      dbCpu: "Database CPU",
      data: "Data shown",
      ttfb: "First byte",
      pageLoad: "Page ready",
      longTrips: "Long round trips",
      rtt: "Round-trip time",
      p50: "P50 latency",
      p99: "P99 latency",
      throughput: "Throughput",
      busy: "Server busy",
      peakRps: "Peak requests",
      servers: "App servers",
      storageYear: "Photos per year",
      bandwidth: "Peak bandwidth",
      busy1: "Server 1 busy",
      errors: "Errors",
      origin: "Origin traffic",
      queries: "Queries per page",
      migration: "Schema change",
      rowsRead: "Rows read",
      indexes: "Indexes on table",
      writes: "Writes per second",
      filesRead: "Files per read",
      lostWrites: "Writes lost in a crash",
      lag: "Replication lag",
      s1: "Shard 1 load",
      s2: "Shard 2 load",
      s3: "Shard 3 load",
      keysMoved: "Keys moved",
      maxShare: "Busiest server share",
      idWait: "Wait for an ID",
      idBytes: "ID size",
      duplicates: "Duplicate IDs",
      conflicts: "Conflicting writes",
      term: "Term",
      acks: "Copies of the write",
      oversold: "Tickets oversold",
      lockWait: "Lock wait",
      retries: "Retried transactions",
      uploadTime: "Upload time",
      payload: "Data per screen",
      depth: "Messages waiting",
      age: "Oldest message",
      deps: "Services Orders calls",
      lostEvents: "Events lost",
      delay: "Update delay",
      conns: "Open connections",
      downtime: "Downtime per year",
      rejected: "Requests refused",
      calls: "Calls per request",
      diagnose: "Time to find the cause",
      deploys: "Deploys per day",
      blast: "Hit by one bad deploy",
      instances: "Live instances",
      stuck: "Orders stuck half-done",
      freshness: "Results age",
      takeovers: "Accounts taken over / month",
      exposed: "Records exposed",
      plainHops: "Unencrypted hops",
      suiteTime: "Test suite time",
      escaped: "Bugs reaching users / month",
      leadTime: "Change to production",
      fanout: "Writes per post",
      busy2: "Server 2 busy",
      busy3: "Server 3 busy",
      capacity: "Capacity",
      cost: "Monthly cost",
      uptime: "Availability",
    } satisfies Record<MetricId, string>,
    metricWords: {
      fresh: "fresh",
      stale: "stale",
      unknown: "?",
    } satisfies Record<MetricWord, string>,
  },
  notFound: {
    title: "Page not found",
    body: "This page doesn't exist or has moved.",
  },
};

export type Dictionary = typeof en;
