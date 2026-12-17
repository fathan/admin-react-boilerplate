import { describe, expect, it } from "vitest";

import { createPasswordRules, getPasswordStrength, type PasswordRule } from "./utils";

const ruleIds = (rules: PasswordRule[]) => rules.map((rule) => rule.id);

describe("createPasswordRules", () => {
  it("checks length, uppercase, lowercase, number, and symbol by default", () => {
    expect(ruleIds(createPasswordRules())).toEqual(["minLength", "uppercase", "lowercase", "number", "symbol"]);
  });

  it("leaves out the rules that are turned off", () => {
    expect(ruleIds(createPasswordRules({ minLength: 0, symbol: false }))).toEqual(["uppercase", "lowercase", "number"]);
  });

  it("uses the given minimum length in the check and in the label", () => {
    const [minLength] = createPasswordRules({ minLength: 12 });

    expect(minLength?.label).toBe("Minimal 12 karakter");
    expect(minLength?.test("a".repeat(11))).toBe(false);
    expect(minLength?.test("a".repeat(12))).toBe(true);
  });
});

describe("getPasswordStrength", () => {
  it("is level 0 when the password is empty", () => {
    expect(getPasswordStrength("")).toMatchObject({ level: 0, isValid: false });
  });

  it.each([
    ["abcdefgh", 1],
    ["abcdefg1", 2],
    ["Abcdefg1", 3],
    ["Abcdefg1!", 4],
  ])("rates %s as level %i of 4", (password, level) => {
    expect(getPasswordStrength(password).level).toBe(level);
  });

  it("stays at level 1 while a required rule fails, however many others pass", () => {
    expect(getPasswordStrength("Aa1!")).toMatchObject({ level: 1, isValid: false });
  });

  it("is valid only when every rule passes", () => {
    expect(getPasswordStrength("Abcdefg1").isValid).toBe(false);
    expect(getPasswordStrength("Abcdefg1!").isValid).toBe(true);
  });

  it("reports which rules pass", () => {
    const { rules } = getPasswordStrength("abcdefgh");

    expect(rules.filter((rule) => rule.isPassed).map((rule) => rule.id)).toEqual(["minLength", "lowercase"]);
  });

  it("does not count a space as a symbol", () => {
    expect(getPasswordStrength("Abcdefg 1").isValid).toBe(false);
  });

  it("accepts letters outside a-z", () => {
    expect(getPasswordStrength("Élégant1!").isValid).toBe(true);
  });

  it("supports custom rules and a custom number of levels", () => {
    const rules: PasswordRule[] = [
      ...createPasswordRules({ symbol: false }),
      { id: "noName", label: "Tidak memuat nama", test: (value) => !value.toLowerCase().includes("budi") },
    ];

    expect(getPasswordStrength("Budi12345", { rules, maxLevel: 3 })).toMatchObject({ level: 2, isValid: false });
    expect(getPasswordStrength("Rahasia123", { rules, maxLevel: 3 })).toMatchObject({ level: 3, isValid: true });
  });
});
