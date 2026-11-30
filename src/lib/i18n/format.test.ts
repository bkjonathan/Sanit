import { describe, expect, it } from "vitest";
import { interpolate } from "./format";

describe("interpolate", () => {
  it("fills placeholders and localises number values", () => {
    expect(interpolate("Step {n} of {total}", { n: 3, total: 13 }, "en")).toBe(
      "Step 3 of 13",
    );
    expect(interpolate("{total} ဆင့်ထဲက အဆင့် {n}", { n: 3, total: 13 }, "my")).toBe(
      "၁၃ ဆင့်ထဲက အဆင့် ၃",
    );
  });

  it("inserts string values unchanged", () => {
    expect(interpolate("Next: {title}", { title: "TTL 60s" }, "my")).toBe(
      "Next: TTL 60s",
    );
  });

  it("leaves unknown placeholders visible", () => {
    expect(interpolate("{n} of {total}", { n: 1 }, "en")).toBe("1 of {total}");
  });

  it("ignores inherited object keys", () => {
    expect(interpolate("{toString}", {}, "en")).toBe("{toString}");
  });
});
