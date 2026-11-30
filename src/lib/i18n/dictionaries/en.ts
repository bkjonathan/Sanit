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
    previewLink: "Preview the lesson player",
  },
  lesson: {
    step: "Step",
    placeholder: "The lesson player is coming soon.",
  },
  notFound: {
    title: "Page not found",
    body: "This page doesn't exist or has moved.",
  },
};

export type Dictionary = typeof en;
