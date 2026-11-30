/**
 * Every lesson file, keyed by its path under src/content/lessons/ without
 * the extension ("<section>/<slug>"). Add new lessons here; a unit test
 * fails if a file in this folder is missing from the list.
 */
import caching from "./scaling/caching";

export const lessonFiles: Record<string, unknown> = {
  "scaling/caching": caching,
};
