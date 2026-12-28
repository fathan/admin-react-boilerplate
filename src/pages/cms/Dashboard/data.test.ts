import { describe, expect, it } from "vitest";

import { DASHBOARD_RANGES, getDashboardSummary } from "./data";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe.each(DASHBOARD_RANGES)("dashboard summary for %i days", (range) => {
  const summary = getDashboardSummary(range, new Date(2026, 2, 3, 15));

  it("covers the range up to today", () => {
    expect(summary.dates).toHaveLength(range);
    expect(summary.dates[range - 1]).toEqual(new Date(2026, 2, 3));
    expect(summary.previousVisitors).toHaveLength(range);
  });

  it("keeps the cards, the chart, and the sources in agreement", () => {
    const { visitors } = summary.metrics;

    expect(sum(visitors.daily)).toBe(visitors.total);
    expect(sum(summary.sources.map((source) => source.visitors))).toBe(visitors.total);
    expect(visitors.change).toBe(Math.round((visitors.total / sum(summary.previousVisitors) - 1) * 100));
  });
});
