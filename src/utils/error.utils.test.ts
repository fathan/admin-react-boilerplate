import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";

import { getErrorMessage } from "./error.utils";

describe("getErrorMessage", () => {
  it("reads the plain object rejected by the API interceptor", () => {
    expect(getErrorMessage({ message: "Email atau password salah", status: 401 })).toBe(
      "Email atau password salah"
    );
  });

  it("reads Error and AxiosError", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("boom");
    expect(getErrorMessage(new AxiosError("timeout"))).toBe("timeout");
  });

  it("falls back to a generic message", () => {
    expect(getErrorMessage(undefined)).toBe("Terjadi kesalahan yang tidak diketahui");
    expect(getErrorMessage({ message: "" })).toBe("Terjadi kesalahan yang tidak diketahui");
  });
});
