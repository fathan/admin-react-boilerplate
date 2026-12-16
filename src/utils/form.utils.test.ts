import { describe, expect, it, vi } from "vitest";

import { setServerErrors } from "./form.utils";

describe("setServerErrors", () => {
  it("puts Laravel validation messages on their fields and focuses the first one", () => {
    const setError = vi.fn();

    setServerErrors(
      {
        status: 422,
        message: "The given data was invalid.",
        errors: { email: ["The email has already been taken."], name: ["Too short.", "Second message"] },
      },
      setError
    );

    expect(setError).toHaveBeenNthCalledWith(
      1,
      "email",
      { type: "server", message: "The email has already been taken." },
      { shouldFocus: true }
    );
    expect(setError).toHaveBeenNthCalledWith(
      2,
      "name",
      { type: "server", message: "Too short." },
      { shouldFocus: false }
    );
  });

  it("ignores errors without field messages", () => {
    const setError = vi.fn();

    setServerErrors({ status: 500, message: "Server error", errors: null }, setError);
    setServerErrors(new Error("boom"), setError);

    expect(setError).not.toHaveBeenCalled();
  });
});
