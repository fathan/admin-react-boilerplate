import { describe, expect, it } from "vitest";

import { formatDateTime, fromDateTimeInput, toDateTimeInput } from "./date.utils";

describe("date and time", () => {
  // Dibuat dari waktu setempat, supaya tes ini lulus di zona waktu mana pun
  const iso = new Date(2026, 0, 15, 10, 30).toISOString();

  it("shows the time of the user", () => {
    expect(formatDateTime(iso)).toBe("15 Jan 2026, 10:30");
    expect(toDateTimeInput(iso)).toBe("2026-01-15T10:30");
  });

  it("sends the same moment back", () => {
    expect(fromDateTimeInput(toDateTimeInput(iso))).toBe(iso);
  });

  it.each([null, undefined, "", "bukan tanggal"])("accepts %j", (value) => {
    expect(formatDateTime(value)).toBe("-");
    expect(toDateTimeInput(value)).toBe("");
  });
});
