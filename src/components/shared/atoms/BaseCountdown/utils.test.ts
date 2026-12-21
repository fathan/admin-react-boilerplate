import { describe, expect, it } from "vitest";

import {
  formatCountdown,
  getCountdownParts,
  getNextTickDelay,
  getSegmentLabel,
  resolveCountdownLocale,
  toIsoDuration,
} from "./utils";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const LONG = 2 * DAY + 3 * HOUR + 15 * MINUTE + 20 * SECOND;

describe("getCountdownParts", () => {
  it("splits the remaining time and rounds seconds up", () => {
    expect(getCountdownParts(LONG)).toEqual({ days: 2, hours: 3, minutes: 15, seconds: 20, totalSeconds: 184_520 });
    expect(getCountdownParts(400).seconds).toBe(1);
    expect(getCountdownParts(4500).seconds).toBe(5);
  });

  it("never goes below zero", () => {
    expect(getCountdownParts(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
  });

  it("puts the rest into the largest segment shown", () => {
    expect(getCountdownParts(LONG, ["hours", "minutes", "seconds"])).toMatchObject({ days: 0, hours: 51, minutes: 15 });
    expect(getCountdownParts(LONG, ["minutes"])).toMatchObject({ minutes: 3075, seconds: 0 });
  });
});

describe("formatCountdown", () => {
  it("picks a clock layout automatically", () => {
    expect(formatCountdown(59 * SECOND)).toBe("0:59");
    expect(formatCountdown(4 * MINUTE + 59 * SECOND)).toBe("4:59");
    expect(formatCountdown(HOUR + 4 * MINUTE + 5 * SECOND)).toBe("1:04:05");
    expect(formatCountdown(LONG)).toBe("2 hari 03:15:20");
    expect(formatCountdown(LONG, { locale: "en" })).toBe("2 days 03:15:20");
    expect(formatCountdown(0)).toBe("0:00");
  });

  it("supports fixed clock formats", () => {
    expect(formatCountdown(4 * MINUTE + 59 * SECOND, { format: "mm:ss" })).toBe("04:59");
    expect(formatCountdown(2 * HOUR + 5 * SECOND, { format: "mm:ss" })).toBe("120:05");
    expect(formatCountdown(LONG, { format: "hh:mm:ss" })).toBe("51:15:20");
  });

  it("writes the time in words", () => {
    expect(formatCountdown(LONG, { format: "long" })).toBe("2 hari 3 jam 15 menit 20 detik");
    expect(formatCountdown(HOUR + 5 * SECOND, { format: "long" })).toBe("1 jam 5 detik");
    expect(formatCountdown(0, { format: "long" })).toBe("0 detik");
    expect(formatCountdown(LONG, { format: "long", locale: "en" })).toBe("2 days 3 hours 15 minutes 20 seconds");
    expect(formatCountdown(LONG, { format: "short" })).toBe("2 hr 3 j 15 mnt 20 dtk");
    expect(formatCountdown(LONG, { format: "short", locale: "en" })).toBe("2d 3h 15m 20s");
  });

  it("accepts a custom formatter", () => {
    expect(formatCountdown(LONG, { format: ({ days, hours }) => `${days}h ${hours}j` })).toBe("2h 3j");
  });

  it("falls back to Indonesian for unknown locales", () => {
    expect(formatCountdown(LONG, { locale: "not a locale!" })).toBe("2 hari 03:15:20");
    expect(resolveCountdownLocale("zz")).toBe("id");
    expect(resolveCountdownLocale(undefined)).toBe("id");
  });
});

describe("getSegmentLabel", () => {
  it("names units in the chosen language", () => {
    expect(getSegmentLabel("days")).toBe("hari");
    expect(getSegmentLabel("seconds", "en")).toBe("second");
  });
});

describe("toIsoDuration", () => {
  it("builds an ISO 8601 duration", () => {
    expect(toIsoDuration(4 * MINUTE + 59 * SECOND)).toBe("PT4M59S");
    expect(toIsoDuration(LONG)).toBe("P2DT3H15M20S");
    expect(toIsoDuration(2 * DAY)).toBe("P2D");
    expect(toIsoDuration(HOUR + 5 * SECOND)).toBe("PT1H5S");
    expect(toIsoDuration(0)).toBe("PT0S");
  });
});

describe("getNextTickDelay", () => {
  it("waits until the shown second changes", () => {
    expect(getNextTickDelay(4500)).toBe(500);
    expect(getNextTickDelay(4000)).toBe(1000);
    expect(getNextTickDelay(300)).toBe(300);
    expect(getNextTickDelay(0)).toBe(0);
  });
});
