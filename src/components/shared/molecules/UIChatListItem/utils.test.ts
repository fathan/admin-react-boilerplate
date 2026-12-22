import { describe, expect, it } from "vitest";

import { formatListTime, getSnippet, getTypingText } from "./utils";

const now = new Date("2026-03-10T12:00:00");

describe("formatListTime", () => {
  it.each([
    ["2026-03-10T09:05:00", "09:05"],
    ["2026-03-10T12:03:00", "12:03"],
    ["2026-03-09T23:59:00", "Kemarin"],
    ["2026-03-05T08:00:00", "Kamis"],
    ["2026-03-03T08:00:00", "03/03/26"],
    ["rusak", ""],
  ])("shows %s as %s", (value, expected) => {
    expect(formatListTime(value, now)).toBe(expected);
  });
});

it("keeps the searched word near the start of the snippet", () => {
  const text = `${"kata ".repeat(20)}undangan sudah dikirim`;

  expect(getSnippet(text, "Undangan").indexOf("undangan")).toBeLessThan(25);
  expect(getSnippet("undangan dikirim", "undangan")).toBe("undangan dikirim");
  expect(getSnippet(text)).toBe(text);
});

it("names who is typing in a group only", () => {
  expect(getTypingText({ id: "1", name: "Tika", typingNames: ["Tika"] })).toBe("Sedang mengetik");
  expect(getTypingText({ id: "2", name: "Tim", isGroup: true, typingNames: ["Tika", "Dimas"] })).toBe(
    "Tika dan Dimas sedang mengetik"
  );
  expect(getTypingText({ id: "2", name: "Tim", isGroup: true, typingNames: ["A", "B", "C"] })).toBe(
    "3 orang sedang mengetik"
  );
});
