import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { beforeEach, describe, expect, it } from "vitest";

import { useApplyThemeColor } from "@/hooks/shared/useApplyThemeColor";
import { useAppStore } from "@/stores/appStore";
import { renderWithProviders } from "@/test/test-utils";
import AppearanceSettings from "./AppearanceSettings";

const App = () => {
  useApplyThemeColor();
  return (
    <ThemeProvider attribute="class">
      <AppearanceSettings />
    </ThemeProvider>
  );
};

const openDrawer = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Appearance settings" }));
  return screen.findByRole("dialog", { name: "Appearance" });
};

describe("AppearanceSettings", () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.getState().resetThemeColor();
  });

  it("applies the chosen color to the whole page", async () => {
    renderWithProviders(<App />);
    expect(document.documentElement).toHaveAttribute("data-theme-color", "default");

    await openDrawer();
    expect(screen.getAllByRole("radio")).toHaveLength(7);
    expect(screen.getByRole("radio", { name: "Default" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Purple" }));

    expect(document.documentElement).toHaveAttribute("data-theme-color", "purple");
    expect(screen.getByRole("radio", { name: "Purple" })).toBeChecked();
  });

  it("resets the color and the dark mode", async () => {
    renderWithProviders(<App />);
    await openDrawer();
    await userEvent.click(screen.getByRole("radio", { name: "Green" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Dark mode" }));
    expect(document.documentElement).toHaveClass("dark");

    await userEvent.click(screen.getByRole("button", { name: "Reset to default" }));

    expect(document.documentElement).toHaveAttribute("data-theme-color", "default");
    expect(document.documentElement).not.toHaveClass("dark");
    expect(screen.getByRole("radio", { name: "Default" })).toBeChecked();
  });

  it("closes with the close button and the Escape key", async () => {
    renderWithProviders(<App />);

    await openDrawer();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await openDrawer();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
