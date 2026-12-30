import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_APPEARANCE } from "@/config/appearance";
import { useAppStore } from "./appStore";

const STORAGE_KEY = "app-storage";
const readStorage = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");

/** Meniru halaman yang dibuka ulang dengan isi localStorage ini. */
const reloadWith = (state: object, version = 1) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version }));
  return useAppStore.persist.rehydrate();
};

const CUSTOM = {
  themeColor: "teal",
  menuLayout: "topbar",
  sidebarStyle: "dark",
  isSidebarCollapsed: true,
  contentWidth: "boxed",
  direction: "rtl",
} as const;

describe("appearance", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState(), true);
    localStorage.clear();
  });

  it("saves every choice and restores it after a reload", async () => {
    useAppStore.getState().setAppearance(CUSTOM);
    const saved = readStorage().state;
    expect(saved).toEqual(CUSTOM);

    useAppStore.setState(DEFAULT_APPEARANCE);
    await reloadWith(saved);

    expect(useAppStore.getState()).toMatchObject(CUSTOM);
  });

  it("resets everything to the default", () => {
    useAppStore.getState().setAppearance(CUSTOM);

    useAppStore.getState().resetAppearance();

    expect(readStorage().state).toEqual(DEFAULT_APPEARANCE);
  });

  it("falls back to the default for unknown values only", async () => {
    await reloadWith({ ...CUSTOM, themeColor: "neon", direction: "up" });

    expect(useAppStore.getState()).toMatchObject({ ...CUSTOM, themeColor: "blue", direction: "ltr" });
  });

  // Sebelum versi 1, warna selain `default` sekaligus mewarnai sidebar.
  it.each([
    [{ isSidebarCollapsed: true }, { themeColor: "blue", sidebarStyle: "light" }],
    [{ isSidebarCollapsed: true, themeColor: "default" }, { themeColor: "blue", sidebarStyle: "light" }],
    [{ isSidebarCollapsed: true, themeColor: "blue" }, { themeColor: "blue", sidebarStyle: "brand" }],
    [{ isSidebarCollapsed: true, themeColor: "purple" }, { themeColor: "purple", sidebarStyle: "brand" }],
  ])("keeps the look saved by the older version: %o", async (saved, expected) => {
    await reloadWith(saved, 0);

    expect(useAppStore.getState()).toMatchObject({ isSidebarCollapsed: true, ...expected });
  });
});
