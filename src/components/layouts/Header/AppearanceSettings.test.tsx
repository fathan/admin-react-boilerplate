import "@/i18n/config";

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "i18next";
import { ThemeProvider } from "next-themes";
import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_APPEARANCE } from "@/config/appearance";
import { useApplyAppearance } from "@/hooks/shared/useApplyAppearance";
import { useAppStore } from "@/stores/appStore";
import { renderWithProviders } from "@/test/test-utils";
import { AppearanceButton, AppearanceDrawer } from "./AppearanceSettings";

const root = document.documentElement;

const App = () => {
  useApplyAppearance();
  return (
    <ThemeProvider attribute="class">
      <AppearanceButton />
      <AppearanceDrawer />
    </ThemeProvider>
  );
};

const openDrawer = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Appearance settings" }));
  return screen.findByRole("dialog", { name: "Customize" });
};

const choose = (group: string, option: string) =>
  userEvent.click(
    [...screen.getByRole("radiogroup", { name: group }).querySelectorAll("input")].find(
      (input) => (input.getAttribute("aria-label") ?? input.parentElement?.textContent) === option
    )!
  );

describe("AppearanceSettings", () => {
  beforeEach(async () => {
    localStorage.clear();
    useAppStore.getState().resetAppearance();
    useAppStore.getState().setAppearanceOpen(false);
    await i18n.changeLanguage("en");
  });

  it("starts with the defaults", async () => {
    renderWithProviders(<App />);
    expect(await openDrawer()).toHaveAccessibleDescription("Changes are saved in your browser");

    const checked = screen.getAllByRole("radio", { checked: true }).map((radio) => (radio as HTMLInputElement).value);
    expect(checked).toEqual(["system", "blue", "sidebar", "light", "fluid", "ltr"]);
    expect(screen.getByRole("checkbox", { name: "Collapsed (icon rail)" })).not.toBeChecked();
  });

  it("applies every choice to the whole page and resets them", async () => {
    renderWithProviders(<App />);
    await openDrawer();

    await choose("Color mode", "Dark");
    await choose("Accent color", "Pink");
    await choose("Sidebar", "Brand");
    await choose("Content width", "Boxed");
    await choose("Direction", "RTL");
    await userEvent.click(screen.getByRole("checkbox", { name: "Collapsed (icon rail)" }));

    expect(root).toHaveClass("dark");
    expect(root).toHaveAttribute("data-theme-color", "pink");
    expect(root).toHaveAttribute("data-sidebar", "brand");
    expect(root).toHaveAttribute("dir", "rtl");
    expect(useAppStore.getState()).toMatchObject({ contentWidth: "boxed", isSidebarCollapsed: true });

    await userEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));

    expect(root).not.toHaveClass("dark");
    expect(root).toHaveAttribute("data-theme-color", "blue");
    expect(root).toHaveAttribute("data-sidebar", "light");
    expect(root).toHaveAttribute("dir", "ltr");
    expect(useAppStore.getState()).toMatchObject(DEFAULT_APPEARANCE);
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("moves the menu to the top bar, where it cannot be collapsed", async () => {
    renderWithProviders(<App />);
    await openDrawer();

    await choose("Menu position", "Top bar");

    expect(useAppStore.getState().menuLayout).toBe("topbar");
    expect(screen.getByRole("radiogroup", { name: "Menu style" })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: "Collapsed (icon rail)" })).not.toBeInTheDocument();
  });

  it("applies a preset and marks it as chosen", async () => {
    renderWithProviders(<App />);
    await openDrawer();
    await choose("Direction", "RTL");

    await choose("Preset", "Midnight");

    expect(root).toHaveClass("dark");
    expect(root).toHaveAttribute("data-theme-color", "purple");
    expect(root).toHaveAttribute("data-sidebar", "dark");
    expect(root).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("radio", { name: "Midnight" })).toBeChecked();

    await choose("Accent color", "Green");
    expect(screen.getByRole("radio", { name: "Midnight" })).not.toBeChecked();
  });

  it("keeps the page behind it visible, and closes when that page is clicked", async () => {
    renderWithProviders(<App />);
    await openDrawer();

    const backdrop = document.querySelector('[data-scope="dialog"][data-part="backdrop"]')!;
    expect(backdrop).toHaveClass("bg-transparent");

    // Selama drawer terbuka `body` tidak menerima klik, jadi kliknya jatuh ke `<html>`.
    await userEvent.click(root);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("follows the app language", async () => {
    await i18n.changeLanguage("id");
    renderWithProviders(<App />);

    await userEvent.click(screen.getByRole("button", { name: "Pengaturan tampilan" }));

    expect(await screen.findByRole("dialog", { name: "Sesuaikan tampilan" })).toBeInTheDocument();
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
