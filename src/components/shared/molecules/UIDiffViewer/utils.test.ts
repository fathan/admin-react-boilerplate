import { describe, expect, it } from "vitest";

import { diffRecords, diffWords, formatDiffValue } from "./utils";

describe("diffRecords", () => {
  it("classifies every field and flattens nested objects", () => {
    const diff = diffRecords(
      { name: "A", old: "x", address: { city: "Bandung", zip: 1 } },
      { name: "A", fresh: "y", address: { city: "Bogor", zip: 1 } }
    );

    expect(Object.fromEntries(diff.map(({ key, type }) => [key, type]))).toEqual({
      name: "unchanged",
      old: "removed",
      "address.city": "changed",
      "address.zip": "unchanged",
      fresh: "added",
    });
  });

  it("treats all empty values as equal, but not 0 and false", () => {
    const types = diffRecords({ a: null, b: "", c: 0, d: false }, { a: undefined, b: [], c: null, d: "" }).map(
      ({ type }) => type
    );
    expect(types).toEqual(["unchanged", "unchanged", "removed", "removed"]);
  });

  it("handles created and deleted records", () => {
    expect(diffRecords(null, { a: 1 })[0]?.type).toBe("added");
    expect(diffRecords({ a: 1 }, null)[0]?.type).toBe("removed");
  });
});

describe("diffWords", () => {
  const side = (parts: ReturnType<typeof diffWords>, hidden: string) =>
    parts.filter(({ type }) => type !== hidden).map(({ text }) => text).join("");

  it("marks only the words that changed", () => {
    expect(diffWords("harga lama sekali", "harga baru sekali")).toEqual([
      { text: "harga ", type: "same" },
      { text: "lama", type: "removed" },
      { text: "baru", type: "added" },
      { text: " sekali", type: "same" },
    ]);
  });

  it("keeps existing list items unmarked when one is appended", () => {
    expect(diffWords("bulanan", "bulanan, populer")).toEqual([
      { text: "bulanan", type: "same" },
      { text: ", populer", type: "added" },
    ]);
  });

  it("can always rebuild both texts", () => {
    const before = "satu dua\ntiga  empat lima";
    const after = "nol satu tiga  lima\nenam";
    const parts = diffWords(before, after);

    expect(side(parts, "added")).toBe(before);
    expect(side(parts, "removed")).toBe(after);
  });

  it("falls back to a full replacement for very long texts", () => {
    const parts = diffWords("a ".repeat(2000), "b ".repeat(2000));
    expect(parts.map(({ type }) => type)).toEqual(["removed", "added"]);
  });
});

describe("formatDiffValue", () => {
  it("formats values for people", () => {
    expect(formatDiffValue(true)).toBe("Ya");
    expect(formatDiffValue(["a", "b"])).toBe("a, b");
    expect(formatDiffValue(0)).toBe("0");
  });
});
