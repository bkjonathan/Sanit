import { describe, expect, it } from "vitest";
import {
  easeValues,
  formatMetricNumber,
  type NumericValues,
  numericValues,
} from "./metrics";

describe("metrics", () => {
  it("keeps numeric values only", () => {
    const values = numericValues([
      { id: "p95", value: 450, unit: "ms" },
      { id: "data", value: "fresh" },
    ]);
    expect([...values]).toEqual([["p95", 450]]);
  });

  it("eases toward the target and settles exactly on it", () => {
    const target: NumericValues = new Map([["dbCpu", 25]]);
    let values: NumericValues = new Map([["dbCpu", 92]]);
    values = easeValues(values, target, 16);
    const first = values.get("dbCpu") ?? 0;
    expect(first).toBeLessThan(92);
    expect(first).toBeGreaterThan(25);
    for (let i = 0; i < 400; i++) values = easeValues(values, target, 16);
    expect(values.get("dbCpu")).toBe(25);
  });

  it("starts values without a previous one at their target", () => {
    const next = easeValues(new Map(), new Map([["p95", 60]]), 16);
    expect(next.get("p95")).toBe(60);
  });

  it("formats with locale digits and a Latin unit", () => {
    expect(formatMetricNumber(449.6, 450, "ms", "en")).toBe("450 ms");
    expect(formatMetricNumber(449.6, 450, "ms", "my")).toBe("၄၅၀ ms");
    expect(formatMetricNumber(91.7, 92, "%", "my")).toBe("၉၂ %");
  });

  it("switches long durations to seconds", () => {
    expect(formatMetricNumber(1300, 1300, "ms", "en")).toBe("1.3 s");
    expect(formatMetricNumber(1300, 1300, "ms", "my")).toBe("၁.၃ s");
  });

  it("shows as many decimals as the target uses", () => {
    expect(formatMetricNumber(0.8123, 0.8, "s", "en")).toBe("0.8 s");
  });
});
