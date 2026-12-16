import { describe, expect, it } from "vitest";

import type { TableFilter } from "@/types/datatable.types";
import { getFilterFields, matchesFilters } from "./table-filter.utils";

const filters: TableFilter[] = [
  { key: "role", label: "Role", type: "select", options: [{ label: "Admin", value: "admin" }] },
  { key: "join_date", label: "Joined", type: "dateRange" },
];

describe("getFilterFields", () => {
  it("splits a date range into the two parameters sent to the API", () => {
    expect(getFilterFields(filters).map((field) => field.key)).toEqual([
      "role",
      "join_date_from",
      "join_date_to",
    ]);
  });
});

describe("matchesFilters", () => {
  const row = { role: "admin", join_date: "2026-05-15T08:30:00Z" };

  it("compares select values", () => {
    expect(matchesFilters(row, filters, { role: "admin" })).toBe(true);
    expect(matchesFilters(row, filters, { role: "viewer" })).toBe(false);
  });

  it("includes both ends of a date range", () => {
    expect(matchesFilters(row, filters, { join_date_from: "2026-05-15", join_date_to: "2026-05-15" })).toBe(true);
    expect(matchesFilters(row, filters, { join_date_from: "2026-05-16" })).toBe(false);
    expect(matchesFilters(row, filters, { join_date_to: "2026-05-14" })).toBe(false);
  });

  it("matches everything without active filters", () => {
    expect(matchesFilters(row, filters, {})).toBe(true);
  });
});
