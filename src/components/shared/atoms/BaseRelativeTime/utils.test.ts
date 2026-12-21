import { describe, expect, it } from "vitest";

import {
  formatAbsoluteDate,
  formatRelativeTime,
  getNextUpdateDelay,
  getRelativeTime,
  parseDateInput,
  type RelativeTimeOptions,
} from "./utils";

const NOW = new Date(2026, 11, 21, 10, 0, 0, 0);
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Tanggal `ms` dari NOW. Negatif = lampau. */
const at = (ms: number) => new Date(NOW.getTime() + ms);
const rel = (ms: number, options: RelativeTimeOptions = {}) => formatRelativeTime(at(ms), { now: NOW, ...options });

describe("parseDateInput", () => {
  it("accepts Date, ISO string, timestamp and other date strings", () => {
    expect(parseDateInput(NOW)).toEqual(NOW);
    expect(parseDateInput("2026-12-21T03:00:00Z")?.toISOString()).toBe("2026-12-21T03:00:00.000Z");
    expect(parseDateInput(NOW.getTime())).toEqual(NOW);
    expect(parseDateInput("Mon, 21 Dec 2026 03:00:00 GMT")?.toISOString()).toBe("2026-12-21T03:00:00.000Z");
  });

  it("returns null for empty or broken values", () => {
    expect(parseDateInput(null)).toBeNull();
    expect(parseDateInput(undefined)).toBeNull();
    expect(parseDateInput("")).toBeNull();
    expect(parseDateInput("bukan tanggal")).toBeNull();
    expect(parseDateInput(new Date("x"))).toBeNull();
    expect(parseDateInput(Number.NaN)).toBeNull();
  });
});

describe("formatRelativeTime", () => {
  it("formats the past in Indonesian by default", () => {
    expect(rel(-30 * SECOND)).toBe("30 detik yang lalu");
    expect(rel(-5 * MINUTE)).toBe("5 menit yang lalu");
    expect(rel(-3 * HOUR)).toBe("3 jam yang lalu");
    expect(rel(-3 * DAY)).toBe("3 hari yang lalu");
    expect(rel(-14 * DAY)).toBe("2 minggu yang lalu");
    expect(rel(-90 * DAY)).toBe("2 bulan yang lalu");
    expect(rel(-800 * DAY)).toBe("2 tahun yang lalu");
  });

  it("formats the future", () => {
    expect(rel(5 * MINUTE)).toBe("dalam 5 menit");
    expect(rel(2 * HOUR)).toBe("dalam 2 jam");
    expect(rel(2 * DAY)).toBe("lusa");
  });

  it("uses words for numeric auto and numbers for numeric always", () => {
    expect(rel(-DAY)).toBe("kemarin");
    expect(rel(DAY)).toBe("besok");
    expect(rel(-7 * DAY)).toBe("minggu lalu");
    expect(rel(-DAY, { numeric: "always" })).toBe("1 hari yang lalu");
    expect(rel(DAY, { numeric: "always" })).toBe("dalam 1 hari");
  });

  it("shows just-now text below the threshold", () => {
    expect(rel(0)).toBe("baru saja");
    expect(rel(-9 * SECOND)).toBe("baru saja");
    expect(rel(5 * SECOND)).toBe("baru saja");
    expect(rel(-10 * SECOND)).toBe("10 detik yang lalu");
    expect(rel(-50 * SECOND, { nowThreshold: 60 })).toBe("baru saja");
    expect(rel(-3 * SECOND, { justNowText: "Barusan" })).toBe("Barusan");
    expect(rel(-3 * SECOND, { nowThreshold: 0 })).toBe("3 detik yang lalu");
  });

  it("follows the locale", () => {
    expect(rel(-5 * MINUTE, { locale: "en" })).toBe("5 minutes ago");
    expect(rel(-DAY, { locale: "en" })).toBe("yesterday");
    expect(rel(0, { locale: "en" })).toBe("just now");
    expect(rel(0, { locale: "ja" })).toBe("今");
    expect(rel(-5 * MINUTE, { locale: "en-US" })).toBe("5 minutes ago");
  });

  it("falls back to Indonesian for unknown or invalid locales", () => {
    expect(rel(-5 * MINUTE, { locale: "zz" })).toBe("5 menit yang lalu");
    expect(rel(-5 * MINUTE, { locale: "not a locale!" })).toBe("5 menit yang lalu");
  });

  it("supports short and narrow styles", () => {
    expect(rel(-5 * MINUTE, { formatStyle: "short" })).toBe("5 mnt lalu");
    expect(rel(-5 * MINUTE, { formatStyle: "narrow", locale: "en" })).toBe("5m ago");
  });

  it("floors by default and rounds on request", () => {
    expect(rel(-(HOUR + 50 * MINUTE))).toBe("1 jam yang lalu");
    expect(rel(-(HOUR + 50 * MINUTE), { rounding: "round" })).toBe("2 jam yang lalu");
  });

  it("moves to the next unit when rounding reaches it", () => {
    expect(rel(-(59 * MINUTE + 40 * SECOND), { rounding: "round" })).toBe("1 jam yang lalu");
    expect(rel(-(23 * HOUR + 40 * MINUTE), { rounding: "round" })).toBe("kemarin");
    expect(rel(-(59 * MINUTE + 59 * SECOND))).toBe("59 menit yang lalu");
  });

  it("limits the units that may be used", () => {
    expect(rel(-14 * DAY, { units: ["second", "minute", "hour", "day", "month", "year"] })).toBe("14 hari yang lalu");
    expect(rel(-3 * HOUR, { units: ["day"] })).toBe("hari ini");
    expect(rel(-30 * HOUR, { units: ["day"] })).toBe("kemarin");
    expect(rel(-3 * DAY, { units: ["minute", "hour"] })).toBe("72 jam yang lalu");
    expect(rel(-3 * DAY, { units: [] })).toBe("3 hari yang lalu");
  });

  it("treats the future as now when allowFuture is false", () => {
    expect(rel(5 * MINUTE, { allowFuture: false })).toBe("baru saja");
    expect(rel(-5 * MINUTE, { allowFuture: false })).toBe("5 menit yang lalu");
  });

  it("switches to an absolute date after absoluteAfter", () => {
    const week = 7 * 24 * 60 * 60;
    expect(rel(-3 * DAY, { absoluteAfter: week })).toBe("3 hari yang lalu");
    expect(rel(-8 * DAY, { absoluteAfter: week })).toBe("13 Des 2026, 10:00");
    expect(rel(-8 * DAY, { absoluteAfter: week, locale: "en" })).toBe("13 Dec 2026, 10:00");
    expect(rel(-8 * DAY, { absoluteAfter: week, absoluteFormat: "dd/MM/yyyy" })).toBe("13/12/2026");
    expect(rel(-8 * DAY, { absoluteAfter: week, absoluteFormat: (d) => `tgl ${d.getDate()}` })).toBe("tgl 13");
  });

  it("returns the fallback for empty or broken dates", () => {
    expect(formatRelativeTime(null)).toBe("-");
    expect(formatRelativeTime("rusak", { fallback: "Tidak diketahui" })).toBe("Tidak diketahui");
  });

  it("uses the current time when now is not given", () => {
    expect(formatRelativeTime(new Date(Date.now() - 5 * MINUTE))).toBe("5 menit yang lalu");
  });
});

describe("getRelativeTime", () => {
  it("returns details about the result", () => {
    expect(getRelativeTime(at(-5 * MINUTE), { now: NOW })).toEqual({
      text: "5 menit yang lalu",
      date: at(-5 * MINUTE),
      diffMs: -5 * MINUTE,
      unit: "minute",
      value: -5,
      locale: "id",
      isFuture: false,
      isJustNow: false,
      isAbsolute: false,
    });
  });

  it("flags just now, future and absolute results", () => {
    expect(getRelativeTime(at(0), { now: NOW })?.isJustNow).toBe(true);
    expect(getRelativeTime(at(HOUR), { now: NOW })?.isFuture).toBe(true);
    expect(getRelativeTime(at(-2 * DAY), { now: NOW, absoluteAfter: 60 })?.isAbsolute).toBe(true);
  });

  it("returns null for broken dates", () => {
    expect(getRelativeTime("rusak")).toBeNull();
  });
});

describe("formatAbsoluteDate", () => {
  it("formats with date-fns in Indonesian or English", () => {
    expect(formatAbsoluteDate(NOW)).toBe("21 Des 2026, 10:00");
    expect(formatAbsoluteDate(NOW, "EEEE, d MMMM yyyy")).toBe("Senin, 21 Desember 2026");
    expect(formatAbsoluteDate(NOW, "EEEE, d MMMM yyyy", "en")).toBe("Monday, 21 December 2026");
  });

  it("returns an empty string for broken dates", () => {
    expect(formatAbsoluteDate("rusak")).toBe("");
  });
});

describe("getNextUpdateDelay", () => {
  const delay = (ms: number, options: RelativeTimeOptions = {}) => {
    const result = getRelativeTime(at(ms), { now: NOW, ...options });
    if (!result) throw new Error("tanggal tidak valid");
    return getNextUpdateDelay(result, options);
  };

  it("waits until the shown value changes", () => {
    expect(delay(-30 * SECOND)).toBe(SECOND);
    expect(delay(-(5 * MINUTE + 20 * SECOND))).toBe(40 * SECOND);
    expect(delay(-(3 * HOUR + 15 * MINUTE))).toBe(45 * MINUTE);
  });

  it("accounts for rounding", () => {
    expect(delay(-(5 * MINUTE + 20 * SECOND), { rounding: "round" })).toBe(10 * SECOND);
  });

  it("counts down for future dates", () => {
    expect(delay(5 * MINUTE + 20 * SECOND)).toBe(20 * SECOND + 1);
  });

  it("wakes up when the just-now threshold is crossed", () => {
    expect(delay(-3 * SECOND)).toBe(SECOND);
    expect(delay(-3 * SECOND, { nowThreshold: 30, units: ["minute"] })).toBe(27 * SECOND);
  });

  it("wakes up when the absolute threshold is crossed", () => {
    expect(delay(-(6 * DAY + 23 * HOUR + 30 * MINUTE), { absoluteAfter: 7 * 24 * 60 * 60 })).toBe(30 * MINUTE);
  });

  it("never wakes up again for a past absolute date", () => {
    expect(delay(-8 * DAY, { absoluteAfter: 60 })).toBeNull();
  });

  it("waits for a held future date to pass", () => {
    expect(delay(2 * MINUTE, { allowFuture: false })).toBe(2 * MINUTE);
  });

  it("caps long waits at one hour", () => {
    expect(delay(-400 * DAY)).toBe(HOUR);
  });
});
