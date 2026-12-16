import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import AppErrorBoundary from "./AppErrorBoundary";

const Broken = (): never => {
  throw new Error("Provider rusak");
};

describe("AppErrorBoundary", () => {
  it("replaces a blank page with a message and a reload button, without any provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    render(
      <AppErrorBoundary>
        <Broken />
      </AppErrorBoundary>
    );

    expect(screen.getByRole("heading", { name: "Terjadi kesalahan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Muat ulang" })).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
