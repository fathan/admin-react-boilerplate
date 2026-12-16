import { describe, expect, it } from "vitest";

import { objectToFormData } from "./global.utils";

const photo = new File(["a"], "foto.png", { type: "image/png" });
const contract = new File(["b"], "kontrak.pdf", { type: "application/pdf" });

describe("objectToFormData", () => {
  it("keeps files as files, including inside arrays", () => {
    const formData = objectToFormData({ avatar: photo, documents: [photo, contract] });

    expect(formData.get("avatar")).toBeInstanceOf(File);
    expect(formData.getAll("documents[]").map((item) => (item as File).name)).toEqual([
      "foto.png",
      "kontrak.pdf",
    ]);
  });

  it("uses the key[] format for arrays, because PHP keeps only the last repeated key", () => {
    const formData = objectToFormData({ interests: ["a", "b"] });

    expect(formData.getAll("interests[]")).toEqual(["a", "b"]);
    expect(formData.has("interests")).toBe(false);
  });

  it("sends booleans as 1 and 0, as required by the Laravel boolean rule", () => {
    const formData = objectToFormData({ active: true, newsletter: false });

    expect(formData.get("active")).toBe("1");
    expect(formData.get("newsletter")).toBe("0");
  });

  it("skips empty values but keeps false, zero, and empty strings", () => {
    const formData = objectToFormData({ a: undefined, b: null, c: false, d: 0, e: "" });

    expect([...formData.entries()]).toEqual([
      ["c", "0"],
      ["d", "0"],
      ["e", ""],
    ]);
  });
});
