import type { SectionId } from "@/content/course";
import type { Level } from "@/lib/content/schema";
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
  home: {
    tagline: "System design, one step at a time.",
    placeholder: "The course is being built. Lessons will appear here soon.",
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
    placeholder: "The lesson player is coming soon.",
  },
  scene: {
    /** Accessible name of the diagram. `{nodes}` is a list of node names. */
    diagram: "System diagram: {nodes}",
    nodes: {
      users: "Users",
      client: "Client",
      app: "App Server",
      cache: "Cache",
      db: "Database",
      lb: "Load balancer",
      cdn: "CDN",
      queue: "Queue",
      worker: "Worker",
      replica: "Replica",
      shard: "Shard",
      crawler: "crawler",
      admin: "Admin",
    } satisfies Record<NodeId, string>,
    cacheDetail: "in memory",
    /** Caption under the users platform. */
    usersCount: "{n} users",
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
    },
    controls: {
      replay: "Replay",
      pause: "Pause",
    },
    metrics: {
      p95: "P95 latency",
      hitRate: "Cache hit rate",
      dbCpu: "Database CPU",
      data: "Data shown",
    } satisfies Record<MetricId, string>,
    metricWords: {
      fresh: "fresh",
      stale: "stale",
    } satisfies Record<MetricWord, string>,
  },
  notFound: {
    title: "Page not found",
    body: "This page doesn't exist or has moved.",
  },
};

export type Dictionary = typeof en;
