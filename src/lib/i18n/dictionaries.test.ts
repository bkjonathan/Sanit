import { describe, expect, it } from "vitest";
import { locales } from "./config";
import { en } from "./dictionaries/en";
import { my } from "./dictionaries/my";

/**
 * The type system already rejects missing keys in `my`. These checks catch
 * what types can't: empty strings and placeholders that differ between
 * languages (a `{n}` dropped in translation renders as a missing number).
 */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      leaves(child, path ? `${path}.${key}` : key),
    );
  }
  throw new Error(`${path}: dictionary values must be strings or objects`);
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const enLeaves = new Map(leaves(en));
const myLeaves = new Map(leaves(my));

describe("dictionaries", () => {
  it("have exactly the same keys", () => {
    expect([...myLeaves.keys()].sort()).toEqual([...enLeaves.keys()].sort());
  });

  it.each([
    ["en", enLeaves],
    ["my", myLeaves],
  ] as const)("%s has no empty strings", (_, entries) => {
    const empty = [...entries].filter(([, text]) => text.trim() === "");
    expect(empty.map(([key]) => key)).toEqual([]);
  });

  it("use the same placeholders in every language", () => {
    const mismatched = [...enLeaves]
      .filter(
        ([key, text]) =>
          placeholders(text).join() !==
          placeholders(myLeaves.get(key) ?? "").join(),
      )
      .map(([key]) => key);
    expect(mismatched).toEqual([]);
  });

  it("name every locale in each language", () => {
    for (const dict of [en, my]) {
      expect(Object.keys(dict.locale.names).sort()).toEqual(
        [...locales].sort(),
      );
    }
  });
});
