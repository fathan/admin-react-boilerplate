import { describe, expect, it } from "vitest";

import { paginate } from "./helpers";

const ITEMS = [
  { id: 1, name: "Satu", is_active: true, starts_at: "2026-01-10", created_at: "2026-03-01T10:00:00.000Z" },
  { id: 2, name: "Dua", is_active: false, starts_at: null, created_at: "2026-03-02T10:00:00.000Z" },
  { id: 10, name: "Sepuluh", is_active: true, starts_at: "2026-05-10", created_at: "2026-03-03T10:00:00.000Z" },
];

const getIds = (query: string) =>
  paginate(new Request(`http://mock.test/items?${query}`), ITEMS, ["name"]).data.map(({ id }) => id);

describe("paginate", () => {
  it("filters booleans written as 1 and 0", () => {
    expect(getIds("is_active=1")).toEqual([1, 10]);
    expect(getIds("is_active=0")).toEqual([2]);
  });

  it("includes the whole last day, and leaves out empty dates", () => {
    expect(getIds("created_at_from=2026-03-02&created_at_to=2026-03-02")).toEqual([2]);
    expect(getIds("starts_at_to=2026-12-31")).toEqual([1, 10]);
  });

  it("sorts numbers by size and does not search other fields", () => {
    expect(getIds("sort_by=id&sort_dir=desc")).toEqual([10, 2, 1]);
    expect(getIds("search=2026")).toEqual([]);
  });

  it("describes an empty page", () => {
    const { meta } = paginate(new Request("http://mock.test/items?search=tidak-ada"), ITEMS, ["name"]);
    expect(meta).toMatchObject({ from: 0, to: 0, total: 0, last_page: 1 });
  });
});
