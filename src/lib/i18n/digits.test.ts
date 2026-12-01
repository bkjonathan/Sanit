import { describe, expect, it } from "vitest";
import {
  formatMetric,
  formatNumber,
  localizeDigits,
  toMyanmarDigits,
} from "./digits";

describe("toMyanmarDigits", () => {
  it("maps every ASCII digit to its Myanmar numeral", () => {
    expect(toMyanmarDigits("0123456789")).toBe("၀၁၂၃၄၅၆၇၈၉");
  });

  it("accepts numbers", () => {
    expect(toMyanmarDigits(450)).toBe("၄၅၀");
    expect(toMyanmarDigits(0)).toBe("၀");
  });

  it("keeps letters, units, punctuation and Burmese text", () => {
    expect(toMyanmarDigits("p95 450 ms")).toBe("p၉၅ ၄၅၀ ms");
    expect(toMyanmarDigits("1,200.5")).toBe("၁,၂၀၀.၅");
    expect(toMyanmarDigits("အဆင့် 3")).toBe("အဆင့် ၃");
  });

  it("leaves Myanmar digits and empty strings alone", () => {
    expect(toMyanmarDigits("၁၂၃")).toBe("၁၂၃");
    expect(toMyanmarDigits("")).toBe("");
  });
});

describe("localizeDigits", () => {
  it("only converts in my", () => {
    expect(localizeDigits("13", "en")).toBe("13");
    expect(localizeDigits(13, "en")).toBe("13");
    expect(localizeDigits("13", "my")).toBe("၁၃");
  });
});

describe("formatNumber", () => {
  it("groups thousands and localises digits", () => {
    expect(formatNumber(12000, "en")).toBe("12,000");
    expect(formatNumber(12000, "my")).toBe("၁၂,၀၀၀");
  });

  it("keeps at most two decimals", () => {
    expect(formatNumber(0.125, "en")).toBe("0.13");
    expect(formatNumber(99.5, "my")).toBe("၉၉.၅");
  });

  it("handles negatives and zero", () => {
    expect(formatNumber(-40, "my")).toBe("-၄၀");
    expect(formatNumber(0, "my")).toBe("၀");
  });

  it("passes strings through with localised digits", () => {
    expect(formatNumber("1e3", "my")).toBe("၁e၃");
  });
});

describe("formatMetric", () => {
  it("keeps the unit Latin in my", () => {
    expect(formatMetric(450, "ms", "my")).toBe("၄၅၀ ms");
    expect(formatMetric(92, "%", "my")).toBe("၉၂ %");
    expect(formatMetric(2500, "req/s", "my")).toBe("၂,၅၀၀ req/s");
  });

  it("formats in en without changing digits", () => {
    expect(formatMetric(450, "ms", "en")).toBe("450 ms");
  });

  it("omits the unit when there is none", () => {
    expect(formatMetric(3, undefined, "my")).toBe("၃");
    expect(formatMetric(3, "", "en")).toBe("3");
  });
});
