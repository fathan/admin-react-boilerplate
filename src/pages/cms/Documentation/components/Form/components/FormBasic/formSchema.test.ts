import { describe, it, expect } from "vitest";

import { COUNTRY_OPTIONS, formSchema } from "./formSchema";

const validData = {
  name: "Budi Santoso",
  email: "budi@contoh.com",
  password: "rahasia123",
  age: 25,
  description: "",
  gender: "male",
  country: { ...COUNTRY_OPTIONS[0] },
  isActive: true,
  agree: true,
};

describe("FormBasic formSchema", () => {
  it("accepts valid data", () => {
    expect(formSchema.safeParse(validData).success).toBe(true);
  });

  it("rejects an age below 17 and reports the message", () => {
    const result = formSchema.safeParse({ ...validData, age: 16 });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Minimal 17 tahun");
  });

  it("requires a country and agreement to terms", () => {
    const result = formSchema.safeParse({ ...validData, country: null, agree: false });

    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((issue) => issue.message) ?? [];
    expect(messages).toContain("Pilih negara");
    expect(messages).toContain("Anda harus menyetujui syarat dan ketentuan");
  });

  it("rejects a password shorter than 8 characters", () => {
    expect(formSchema.safeParse({ ...validData, password: "123" }).success).toBe(false);
  });
});
