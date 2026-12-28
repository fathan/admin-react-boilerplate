import { beforeEach, describe, expect, it } from "vitest";

import { useAppStore } from "./appStore";

const STORAGE_KEY = "app-storage";
const readStorage = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");

/** Meniru halaman yang dibuka ulang dengan isi localStorage ini. */
const reloadWith = (state: object) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version: 0 }));
  return useAppStore.persist.rehydrate();
};

describe("theme color", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState(), true);
    localStorage.clear();
  });

  it("starts with the default", () => {
    expect(useAppStore.getState().themeColor).toBe("default");
  });

  it("saves the chosen color and restores it after a reload", async () => {
    useAppStore.getState().setThemeColor("teal");
    const saved = readStorage().state;
    expect(saved.themeColor).toBe("teal");

    useAppStore.setState({ themeColor: "default" });
    await reloadWith(saved);

    expect(useAppStore.getState().themeColor).toBe("teal");
  });

  it("resets to the default without touching the sidebar", () => {
    useAppStore.getState().toggleSidebar();
    useAppStore.getState().setThemeColor("cocoa");

    useAppStore.getState().resetThemeColor();

    expect(readStorage().state).toEqual({ isSidebarCollapsed: true, themeColor: "default" });
  });

  it("falls back to the default when the saved color is unknown", async () => {
    await reloadWith({ isSidebarCollapsed: true, themeColor: "neon" });

    expect(useAppStore.getState()).toMatchObject({ isSidebarCollapsed: true, themeColor: "default" });
  });

  it("keeps settings saved before theme colors existed", async () => {
    await reloadWith({ isSidebarCollapsed: true });

    expect(useAppStore.getState()).toMatchObject({ isSidebarCollapsed: true, themeColor: "default" });
  });
});
