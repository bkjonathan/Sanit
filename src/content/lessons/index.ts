/**
 * Every lesson file, keyed by its path under src/content/lessons/ without
 * the extension ("<section>/<slug>"). Add new lessons here; a unit test
 * fails if a file in this folder is missing from the list.
 */
import latencyThroughput from "./foundations/latency-throughput";
import requestJourney from "./foundations/request-journey";
import caching from "./scaling/caching";

export const lessonFiles: Record<string, unknown> = {
  "foundations/request-journey": requestJourney,
  "foundations/latency-throughput": latencyThroughput,
  "scaling/caching": caching,
};
