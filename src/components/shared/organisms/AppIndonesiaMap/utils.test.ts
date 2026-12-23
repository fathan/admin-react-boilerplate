import { describe, expect, it } from "vitest";

import { ISLANDS, MAP_HEIGHT, MAP_WIDTH, PROVINCES } from "./provinces";
import { getBreaks, getClassIndex, getLegendItems, pickColors } from "./utils";

describe("province shapes", () => {
  it("has 38 provinces with unique codes and names", () => {
    expect(PROVINCES).toHaveLength(38);
    expect(new Set(PROVINCES.map(({ code }) => code)).size).toBe(38);
    expect(new Set(PROVINCES.map(({ name }) => name)).size).toBe(38);
  });

  it("keeps every province inside the map and in a known island", () => {
    const islands = ISLANDS.map(({ value }) => value);
    PROVINCES.forEach(({ center: [x, y], island, path }) => {
      expect(x > 0 && x < MAP_WIDTH && y > 0 && y < MAP_HEIGHT).toBe(true);
      expect(islands).toContain(island);
      expect(path).toMatch(/^M[\d.]+ [\d.]+l.+z$/);
    });
  });
});

describe("getBreaks", () => {
  it("puts about the same number of values in each class, even with an outlier", () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 1000];
    const breaks = getBreaks(values, 4);
    const counts = [0, 0, 0, 0];
    values.forEach((value) => counts[getClassIndex(value, breaks)]!++);
    expect(counts).toEqual([2, 2, 2, 2]);
  });

  it("merges classes when values repeat, and copes with no data", () => {
    expect(getBreaks([5, 5, 5], 5)).toEqual([]);
    expect(getBreaks([], 5)).toEqual([]);
  });

  it("handles negative values", () => {
    expect(getBreaks([-10, -5, 0, 5], 2)).toEqual([0]);
  });
});

it("spreads colors so the highest class uses the last one", () => {
  expect(pickColors(["a", "b", "c", "d", "e"], 3)).toEqual(["a", "c", "e"]);
  expect(pickColors(["a", "b"], 1)).toEqual(["b"]);
});

it("describes each class in the legend", () => {
  expect(getLegendItems([10, 20], ["a", "b", "c"], String).map(({ label }) => label)).toEqual(["< 10", "10 – 20", "≥ 20"]);
  expect(getLegendItems([], ["a"], String)).toEqual([{ color: "a", label: "Ada data" }]);
});
