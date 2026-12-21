import { describe, expect, it } from "vitest";

import {
  formatNpwp,
  getNpwpError,
  getNpwpKind,
  isLuhnValid,
  isValidNpwp,
  normalizeNpwp,
  toNpwp16,
} from "./utils";

// Digit ke-9 (4) cocok dengan Luhn untuk "01234567".
const NPWP15 = "012345674901000";
const NPWP15_BAD_CHECK = "012345678901000";
const NPWP16_LEGACY = `0${NPWP15}`;
const NPWP16_NIK = "3201123456780001";
const NITKU = `${NPWP16_LEGACY}000001`;

describe("normalizeNpwp", () => {
  it("keeps only digits", () => {
    expect(normalizeNpwp("01.234.567.4-901.000")).toBe(NPWP15);
    expect(normalizeNpwp(null)).toBe("");
  });
});

describe("formatNpwp", () => {
  it("uses the legacy pattern for 15 digits", () => {
    expect(formatNpwp(NPWP15, "npwp15")).toBe("01.234.567.4-901.000");
    expect(formatNpwp(NPWP15)).toBe("01.234.567.4-901.000");
  });

  it("groups 16 digits by four", () => {
    expect(formatNpwp(NPWP16_NIK, "npwp16")).toBe("3201 1234 5678 0001");
    expect(formatNpwp(NPWP16_LEGACY)).toBe("0012 3456 7490 1000");
  });

  it("formats NITKU with the branch sequence at the end", () => {
    expect(formatNpwp(NITKU, "nitku")).toBe("0012 3456 7490 1000 000001");
  });

  it("formats incomplete numbers while typing", () => {
    expect(formatNpwp("0123", "npwp15")).toBe("01.23");
    expect(formatNpwp("012345674", "npwp15")).toBe("01.234.567.4");
    expect(formatNpwp("0123456749", "npwp15")).toBe("01.234.567.4-9");
    expect(formatNpwp("320112", "npwp16")).toBe("3201 12");
  });

  it("cuts extra digits", () => {
    expect(formatNpwp(`${NPWP16_NIK}99`, "npwp16")).toBe("3201 1234 5678 0001");
  });
});

describe("isLuhnValid", () => {
  it("checks the Luhn sum", () => {
    expect(isLuhnValid("012345674")).toBe(true);
    expect(isLuhnValid("012345678")).toBe(false);
    expect(isLuhnValid("")).toBe(false);
  });
});

describe("getNpwpKind", () => {
  it("reads the kind from the length and first digit", () => {
    expect(getNpwpKind(NPWP15)).toBe("npwp15");
    expect(getNpwpKind(NPWP16_LEGACY)).toBe("npwp16-legacy");
    expect(getNpwpKind(NPWP16_NIK)).toBe("npwp16-nik");
    expect(getNpwpKind(NITKU)).toBe("nitku");
    expect(getNpwpKind("123")).toBeNull();
  });
});

describe("toNpwp16", () => {
  it("adds a leading zero to a 15-digit NPWP", () => {
    expect(toNpwp16("01.234.567.4-901.000")).toBe(NPWP16_LEGACY);
    expect(toNpwp16(NPWP16_NIK)).toBe(NPWP16_NIK);
    expect(toNpwp16("123")).toBeNull();
  });
});

describe("getNpwpError", () => {
  it("accepts complete numbers for each format", () => {
    expect(getNpwpError(NPWP16_NIK)).toBeUndefined();
    expect(getNpwpError(NPWP15, { format: "npwp15" })).toBeUndefined();
    expect(getNpwpError(NPWP15, { format: "auto" })).toBeUndefined();
    expect(getNpwpError(NPWP16_LEGACY, { format: "auto" })).toBeUndefined();
    expect(getNpwpError(NITKU, { format: "nitku" })).toBeUndefined();
  });

  it("explains the length", () => {
    expect(getNpwpError("12345")).toBe("NPWP harus 16 digit (saat ini 5 digit)");
    expect(getNpwpError("12345", { format: "auto" })).toBe("NPWP harus 15 atau 16 digit (saat ini 5 digit)");
    expect(getNpwpError("12345", { format: "nitku" })).toBe("NITKU harus 22 digit (saat ini 5 digit)");
  });

  it("explains how to replace a 15-digit NPWP", () => {
    expect(getNpwpError(NPWP15)).toMatch(/^NPWP 15 digit sudah tidak berlaku/);
  });

  it("is quiet when empty unless required", () => {
    expect(getNpwpError("")).toBeUndefined();
    expect(getNpwpError("", { required: true })).toBe("NPWP wajib diisi");
    expect(getNpwpError("", { required: true, label: "NPWP Perusahaan" })).toBe("NPWP Perusahaan wajib diisi");
  });

  it("checks the check digit only on request", () => {
    expect(getNpwpError(NPWP15_BAD_CHECK, { format: "npwp15" })).toBeUndefined();
    expect(getNpwpError(NPWP15_BAD_CHECK, { format: "npwp15", checksum: true })).toBe(
      "NPWP tidak valid, digit pemeriksa tidak cocok",
    );
    expect(getNpwpError(NPWP15, { format: "npwp15", checksum: true })).toBeUndefined();
    expect(getNpwpError(`0${NPWP15_BAD_CHECK}`, { checksum: true })).toBe("NPWP tidak valid, digit pemeriksa tidak cocok");
    // NPWP dari NIK tidak punya digit pemeriksa.
    expect(getNpwpError(NPWP16_NIK, { checksum: true })).toBeUndefined();
  });
});

describe("isValidNpwp", () => {
  it("is true only for complete valid numbers", () => {
    expect(isValidNpwp(NPWP16_NIK)).toBe(true);
    expect(isValidNpwp("3201 1234 5678 0001")).toBe(true);
    expect(isValidNpwp("")).toBe(false);
    expect(isValidNpwp(NPWP15)).toBe(false);
    expect(isValidNpwp(NPWP15, { format: "npwp15" })).toBe(true);
  });
});
