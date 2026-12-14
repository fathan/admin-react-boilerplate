import { describe, it, expect } from "vitest";

import { emptyValue, fromDateValues, toJsDate, toDateValue, toDateValues } from "./utils";

describe("AppDatePicker utils", () => {
  it("toDateValue: converts a Date and an ISO string to the same calendar day", () => {
    const fromDate = toDateValue(new Date(2026, 0, 10));
    const fromString = toDateValue("2026-01-10");

    expect(fromDate).toMatchObject({ year: 2026, month: 1, day: 10 });
    expect(fromString).toMatchObject({ year: 2026, month: 1, day: 10 });
  });

  it("toDate: round-trips a local date without shifting the day", () => {
    const original = new Date(2026, 11, 31);

    expect(toJsDate(toDateValue(original))).toEqual(original);
  });

  it("toDateValues: handles null, a single value, and arrays", () => {
    expect(toDateValues(null)).toEqual([]);
    expect(toDateValues(undefined)).toEqual([]);
    expect(toDateValues(new Date(2026, 0, 1))).toHaveLength(1);
    expect(toDateValues(["2026-01-01", "2026-01-02"])).toHaveLength(2);
  });

  it("fromDateValues: single mode returns one Date or null", () => {
    expect(fromDateValues([], "single")).toBeNull();

    const result = fromDateValues([toDateValue("2026-03-05")], "single");
    expect(result).toEqual(new Date(2026, 2, 5));
  });

  it("fromDateValues: multiple and range modes return an array", () => {
    const values = [toDateValue("2026-03-05"), toDateValue("2026-03-09")];

    expect(fromDateValues(values, "range")).toEqual([new Date(2026, 2, 5), new Date(2026, 2, 9)]);
    expect(fromDateValues([], "multiple")).toEqual([]);
  });

  it("emptyValue: null for single, empty array otherwise", () => {
    expect(emptyValue("single")).toBeNull();
    expect(emptyValue("multiple")).toEqual([]);
    expect(emptyValue("range")).toEqual([]);
  });
});
