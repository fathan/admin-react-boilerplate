import { screen } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIThemeSwitch from ".";

describe("UIThemeSwitch", () => {
  afterEach(() => vi.restoreAllMocks());

  it("is on when dark mode comes from the system setting", () => {
    const original = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      ...original(query),
      matches: query.includes("prefers-color-scheme: dark"),
    }));

    renderWithProviders(
      <ThemeProvider attribute="class" defaultTheme="system">
        <UIThemeSwitch />
      </ThemeProvider>
    );

    expect(screen.getByRole("checkbox", { name: "Dark mode" })).toBeChecked();
  });
});
