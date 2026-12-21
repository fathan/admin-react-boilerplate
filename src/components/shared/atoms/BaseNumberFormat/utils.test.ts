import { describe, expect, it } from "vitest";

import { formatFileSize, formatFullNumber, formatNumber, parseNumberInput, toTerbilang } from "./utils";

describe("parseNumberInput", () => {
  it("accepts numbers and numeric strings", () => {
    expect(parseNumberInput(1500)).toBe(1500);
    expect(parseNumberInput("1500000.50")).toBe(1500000.5);
    expect(parseNumberInput(0)).toBe(0);
  });

  it("returns null for empty or broken values", () => {
    expect(parseNumberInput(null)).toBeNull();
    expect(parseNumberInput(undefined)).toBeNull();
    expect(parseNumberInput("")).toBeNull();
    expect(parseNumberInput("1.500.000")).toBeNull();
    expect(parseNumberInput(Number.NaN)).toBeNull();
    expect(parseNumberInput(Number.POSITIVE_INFINITY)).toBeNull();
  });
});

describe("formatNumber", () => {
  it("formats plain numbers in Indonesian by default", () => {
    expect(formatNumber(1234567.891)).toBe("1.234.567,89");
    expect(formatNumber(1234567.891, { locale: "en" })).toBe("1,234,567.89");
    expect(formatNumber(5, { minimumFractionDigits: 2 })).toBe("5,00");
    expect(formatNumber(1.23456, { maximumFractionDigits: 4 })).toBe("1,2346");
  });

  it("formats currency", () => {
    expect(formatNumber(1500000, { type: "currency" })).toBe("Rp 1.500.000");
    expect(formatNumber(1500000.75, { type: "currency" })).toBe("Rp 1.500.001");
    expect(formatNumber(-250000, { type: "currency" })).toBe("-Rp 250.000");
    expect(formatNumber(1234.5, { type: "currency", currency: "USD", locale: "en" })).toBe("$1,234.50");
  });

  it("writes large numbers compactly", () => {
    expect(formatNumber(1500000, { type: "currency", compact: true })).toBe("Rp 1,5 jt");
    expect(formatNumber(1250000000, { compact: true })).toBe("1,3 M");
    expect(formatNumber(12500, { compact: true })).toBe("12,5 rb");
    expect(formatNumber(1250000, { compact: true, locale: "en" })).toBe("1.3M");
    expect(formatNumber(950, { compact: true })).toBe("950");
  });

  it("formats percentages from whole numbers or fractions", () => {
    expect(formatNumber(12.5, { type: "percent" })).toBe("12,5%");
    expect(formatNumber(0.125, { type: "percent", fromFraction: true })).toBe("12,5%");
    expect(formatNumber(-3.4, { type: "percent" })).toBe("-3,4%");
  });

  it("shows a plus sign on request", () => {
    expect(formatNumber(12.5, { type: "percent", showSign: true })).toBe("+12,5%");
    expect(formatNumber(-12.5, { type: "percent", showSign: true })).toBe("-12,5%");
    expect(formatNumber(0, { type: "percent", showSign: true })).toBe("0%");
    expect(formatNumber(150000, { type: "currency", showSign: true })).toBe("+Rp 150.000");
    expect(formatNumber(2048, { type: "fileSize", showSign: true })).toBe("+2 KB");
  });

  it("formats file sizes", () => {
    expect(formatNumber(2516582, { type: "fileSize" })).toBe("2,4 MB");
  });

  it("writes numbers in words", () => {
    expect(formatNumber(1500000, { type: "terbilang", terbilangUnit: "rupiah", terbilangCase: "title" })).toBe(
      "Satu Juta Lima Ratus Ribu Rupiah",
    );
  });

  it("accepts numeric strings from an API", () => {
    expect(formatNumber("1500000.00", { type: "currency" })).toBe("Rp 1.500.000");
  });

  it("returns the fallback for empty or broken values", () => {
    expect(formatNumber(null)).toBe("-");
    expect(formatNumber("abc", { fallback: "Tidak ada" })).toBe("Tidak ada");
    expect(formatNumber(1e20, { type: "terbilang" })).toBe("-");
  });

  it("falls back to Indonesian for unknown locales", () => {
    expect(formatNumber(1500, { locale: "not a locale!" })).toBe("1.500");
  });
});

describe("formatFileSize", () => {
  it("picks a suitable unit", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(800)).toBe("800 B");
    expect(formatFileSize(1024)).toBe("1 KB");
    expect(formatFileSize(1536)).toBe("1,5 KB");
    expect(formatFileSize(2516582)).toBe("2,4 MB");
    expect(formatFileSize(5 * 1024 ** 3)).toBe("5 GB");
    expect(formatFileSize(3 * 1024 ** 4, { locale: "en" })).toBe("3 TB");
  });

  it("supports decimal units and more digits", () => {
    expect(formatFileSize(1500, { base: 1000 })).toBe("1,5 KB");
    expect(formatFileSize(2516582, { maximumFractionDigits: 3 })).toBe("2,4 MB");
    expect(formatFileSize(2600000, { maximumFractionDigits: 3 })).toBe("2,48 MB");
  });
});

describe("toTerbilang", () => {
  it.each([
    [0, "nol"],
    [1, "satu"],
    [10, "sepuluh"],
    [11, "sebelas"],
    [12, "dua belas"],
    [19, "sembilan belas"],
    [20, "dua puluh"],
    [21, "dua puluh satu"],
    [100, "seratus"],
    [101, "seratus satu"],
    [115, "seratus lima belas"],
    [250, "dua ratus lima puluh"],
    [1000, "seribu"],
    [1001, "seribu satu"],
    [1100, "seribu seratus"],
    [2000, "dua ribu"],
    [11000, "sebelas ribu"],
    [100000, "seratus ribu"],
    [1000000, "satu juta"],
    [1000001, "satu juta satu"],
    [1500000, "satu juta lima ratus ribu"],
    [2345678901, "dua miliar tiga ratus empat puluh lima juta enam ratus tujuh puluh delapan ribu sembilan ratus satu"],
    [1e12, "satu triliun"],
    [-5, "minus lima"],
    [12.05, "dua belas koma nol lima"],
    [0.5, "nol koma lima"],
  ])("%s → %s", (value, words) => {
    expect(toTerbilang(value)).toBe(words);
  });

  it("adds a unit and changes letter case", () => {
    expect(toTerbilang(1500000, { unit: "rupiah" })).toBe("satu juta lima ratus ribu rupiah");
    expect(toTerbilang(25000, { unit: "rupiah", textCase: "sentence" })).toBe("Dua puluh lima ribu rupiah");
    expect(toTerbilang(25000, { textCase: "upper" })).toBe("DUA PULUH LIMA RIBU");
  });

  it("returns an empty string beyond the precise range", () => {
    expect(toTerbilang(1e20)).toBe("");
    expect(toTerbilang(Number.NaN)).toBe("");
  });
});

describe("formatFullNumber", () => {
  it("gives the full value behind a compact or file size display", () => {
    expect(formatFullNumber(1500000, { type: "currency", compact: true })).toBe("Rp 1.500.000");
    expect(formatFullNumber(2516582, { type: "fileSize" })).toBe("2.516.582 byte");
  });

  it("returns null when nothing is hidden", () => {
    expect(formatFullNumber(1500000, { type: "currency" })).toBeNull();
    expect(formatFullNumber(null, { compact: true })).toBeNull();
  });
});
